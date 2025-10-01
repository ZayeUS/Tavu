import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { authAdmin } from '@/lib/firebase-admin';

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

export async function DELETE(req) {
    const auth = await verifyAuth(req);
    if (auth.error) {
        return NextResponse.json({ message: auth.error }, { status: auth.status });
    }

    const { organizationId } = await req.json();

    if (!organizationId) {
        return NextResponse.json({ message: 'Organization ID is required' }, { status: 400 });
    }

    const { uid } = auth;
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        // Verify the user is an admin of this organization
        const membershipQuery = await client.query(
            'SELECT role FROM organization_members WHERE user_id = $1 AND organization_id = $2',
            [uid, organizationId]
        );

        if (membershipQuery.rows.length === 0) {
            return NextResponse.json({ message: 'You are not a member of this workspace' }, { status: 403 });
        }

        if (membershipQuery.rows[0].role !== 'admin') {
            return NextResponse.json({ message: 'Only admins can delete workspaces' }, { status: 403 });
        }

        // Get organization name for response
        const orgQuery = await client.query(
            'SELECT name FROM organizations WHERE id = $1',
            [organizationId]
        );

        if (orgQuery.rows.length === 0) {
            return NextResponse.json({ message: 'Workspace not found' }, { status: 404 });
        }

        const orgName = orgQuery.rows[0].name;

        // Delete the organization (this will cascade delete all related data due to foreign key constraints)
        // This includes: organization_members, users, groups, group_members, guest_chat_rooms, invitations, audit_logs
        await client.query('DELETE FROM organizations WHERE id = $1', [organizationId]);

        await client.query('COMMIT');

        return NextResponse.json({
            message: 'Workspace deleted successfully',
            workspace: {
                id: organizationId,
                name: orgName
            }
        });

    } catch (error) {
        await client.query('ROLLBACK');
        console.error('API Error:', error);
        return NextResponse.json({ message: 'Failed to delete workspace' }, { status: 500 });
    } finally {
        client.release();
    }
}
