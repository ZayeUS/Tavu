import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { authAdmin } from '@/lib/firebase-admin';
import { transporter } from '@/lib/email';
import crypto from 'crypto';
import { admin } from '@/lib/firebase-admin';
import { createAuditLog } from '@/lib/audit-log';
import { render } from '@react-email/render';
import InvitationEmail from '@/emails/InvitationEmail';

async function verifyAdmin(request) {
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return { error: 'Unauthorized', status: 401 };
    }
    const idToken = authHeader.split('Bearer ')[1];
    try {
        const decodedToken = await authAdmin.verifyIdToken(idToken);
        const uid = decodedToken.uid;
        
        const client = await pool.connect();
        const userQuery = await client.query('SELECT role, organization_id FROM users WHERE id = $1', [uid]);
        client.release();

        if (userQuery.rows.length === 0) {
            return { error: 'User not found', status: 404 };
        }
        
        const { role, organization_id } = userQuery.rows[0];
        if (role !== 'admin') {
            return { error: 'Forbidden', status: 403 };
        }
        
        return { uid, organization_id };
    } catch (error) {
        console.error('API Error:', error);
        if (error.code && error.code.startsWith('auth/')) {
            switch (error.code) {
                case 'auth/id-token-expired':
                    return { error: 'Token expired. Please sign in again.', status: 401 };
                case 'auth/id-token-revoked':
                    return { error: 'Token has been revoked. Please sign in again.', status: 401 };
                case 'auth/invalid-id-token':
                    return { error: 'Invalid token.', status: 401 };
                default:
                    return { error: 'Authentication error.', status: 401 };
            }
        }
        return { error: 'Invalid token', status: 403 };
    }
}

export async function POST(req) {
    const admin = await verifyAdmin(req);
    if (admin.error) {
        return NextResponse.json({ message: admin.error }, { status: admin.status });
    }

    const { email: inviteeEmail } = await req.json();
    if (!inviteeEmail) {
        return NextResponse.json({ message: 'Email is required' }, { status: 400 });
    }

    const { organization_id } = admin;
    const token = crypto.randomBytes(32).toString('hex');
    const expires_at = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

    const client = await pool.connect();
    try {
        const orgResult = await client.query('SELECT name FROM organizations WHERE id = $1', [organization_id]);
        if (orgResult.rows.length === 0) {
            return NextResponse.json({ message: 'Organization not found' }, { status: 404 });
        }
        const organizationName = orgResult.rows[0].name;

        await client.query(
            'INSERT INTO invitations (email, organization_id, token, expires_at, invited_by_user_id) VALUES ($1, $2, $3, $4, $5)',
            [inviteeEmail, organization_id, token, expires_at, admin.uid]
        );
        
        const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
        const inviteLink = `${appUrl}/accept-invite?token=${token}`;
        
        const emailHtml = await render(<InvitationEmail organizationName={organizationName} inviteLink={inviteLink} />);
        
        await transporter.sendMail({
            from: `"Template" <${process.env.SMTP2GO_EMAIL}>`,
            to: inviteeEmail,
            subject: `You have been invited to join ${organizationName} on Template`,
            html: emailHtml,
        });

        await createAuditLog({
            actorId: admin.uid,
            actorEmail: 'admin@example.com', // Placeholder, replace with actual admin email
            organizationId: organization_id,
            action: 'user.invited',
            details: { invitedEmail: inviteeEmail }
        });

        return NextResponse.json({ message: 'Invitation sent successfully' }, { status: 200 });
    } catch (error) {
        console.error('API Error:', error);
        if (error.code === '23505') { // Unique constraint violation for email
            return NextResponse.json({ message: 'An invitation has already been sent to this email address.' }, { status: 409 });
        }
        return NextResponse.json({ message: 'Failed to send invitation' }, { status: 500 });
    } finally {
        client.release();
    }
}
