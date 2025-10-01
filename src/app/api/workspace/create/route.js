import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { authAdmin } from '@/lib/firebase-admin';
import { createAuditLog } from '@/lib/audit-log';

async function verifyAuth(request) {
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return { error: 'Unauthorized', status: 401 };
    }
    const idToken = authHeader.split('Bearer ')[1];
    try {
        const decodedToken = await authAdmin.verifyIdToken(idToken);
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

    const { name, type = 'business' } = await req.json();

    if (!name || name.trim().length === 0) {
        return NextResponse.json({ message: 'Workspace name is required' }, { status: 400 });
    }

    if (name.trim().length > 255) {
        return NextResponse.json({ message: 'Workspace name is too long (maximum 255 characters)' }, { status: 400 });
    }

    if (!['business', 'personal'].includes(type)) {
        return NextResponse.json({ message: 'Invalid workspace type. Must be either "business" or "personal"' }, { status: 400 });
    }

    const { uid } = auth;
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        // Insert new organization
        const orgQuery = 'INSERT INTO organizations (name, type) VALUES ($1, $2) RETURNING id';
        const orgResult = await client.query(orgQuery, [name.trim(), type]);
        const organizationId = orgResult.rows[0].id;

        // Add user as admin of the new organization
        const memberQuery = 'INSERT INTO organization_members (user_id, organization_id, role) VALUES ($1, $2, $3)';
        await client.query(memberQuery, [uid, organizationId, 'admin']);

        // Create a default general chat for business workspaces
        if (type === 'business') {
            // Generate a random 6-digit number for the chat name
            const randomNumber = Math.floor(100000 + Math.random() * 900000);
            const generalChatName = `${name.trim()}-${randomNumber}`;
            
            const groupQuery = 'INSERT INTO groups (name, created_by, organization_id) VALUES ($1, $2, $3) RETURNING id';
            const groupResult = await client.query(groupQuery, [generalChatName, uid, organizationId]);
            const groupId = groupResult.rows[0].id;

            // Add the creator to the general chat
            const groupMemberQuery = 'INSERT INTO group_members (group_id, user_id) VALUES ($1, $2)';
            await client.query(groupMemberQuery, [groupId, uid]);
        }

        await client.query('COMMIT');

        // Create audit log
        try {
            await createAuditLog({
                actorId: uid,
                actorEmail: 'user@example.com', // Placeholder - you might want to fetch the actual email
                organizationId: organizationId,
                action: 'organization.created',
                details: { name: name.trim(), type }
            });
        } catch (auditError) {
            console.error('Audit log error:', auditError);
            // Don't fail the request if audit logging fails
        }

        return NextResponse.json({
            message: 'Workspace created successfully',
            workspace: {
                id: organizationId,
                name: name.trim(),
                type,
                plan: 'free'
            }
        }, { status: 201 });

    } catch (error) {
        await client.query('ROLLBACK');
        console.error('API Error:', error);

        if (error.code === '23505' && error.constraint === 'organizations_name_unique') {
            return NextResponse.json({ message: 'A workspace with this name already exists.' }, { status: 409 });
        }

        return NextResponse.json({ message: 'Failed to create workspace' }, { status: 500 });
    } finally {
        client.release();
    }
}
