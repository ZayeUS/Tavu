import { NextResponse } from 'next/server';
import admin from '@/lib/firebase-admin';
import { pool } from '@/lib/db';
import { createAuditLog } from '@/lib/audit-log';

async function verifyAuth(request) {
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return { error: 'Unauthorized', status: 401 };
    }
    const idToken = authHeader.split('Bearer ')[1];
    try {
        const decodedToken = await admin.auth().verifyIdToken(idToken);
        return { uid: decodedToken.uid };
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
    const auth = await verifyAuth(req);
    if (auth.error) {
        return NextResponse.json({ message: auth.error }, { status: auth.status });
    }

    const { fullName } = await req.json();
    if (!fullName) {
        return NextResponse.json({ message: 'Full name is required' }, { status: 400 });
    }

    const client = await pool.connect();
    try {
        await client.query('UPDATE users SET full_name = $1 WHERE id = $2', [fullName, auth.uid]);
        await admin.auth().updateUser(auth.uid, { displayName: fullName });
        
        const userResult = await client.query('SELECT email, organization_id FROM users WHERE id = $1', [auth.uid]);
        const user = userResult.rows[0];

        await createAuditLog({
            actorId: auth.uid,
            actorEmail: user.email,
            organizationId: user.organization_id,
            action: 'user.profile.updated',
            details: { changedField: 'Full Name' }
        });
        
        return NextResponse.json({ message: 'Profile updated successfully' });
    } catch (error) {
        console.error('API Error:', error);
        return NextResponse.json({ message: 'Failed to update profile' }, { status: 500 });
    } finally {
        client.release();
    }
}
