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

export async function POST(req) {
    const auth = await verifyAuth(req);
    if (auth.error) {
        return NextResponse.json({ message: auth.error }, { status: auth.status });
    }

    const { organizationId, name } = await req.json();

    if (!organizationId || !name || name.trim().length === 0) {
        return NextResponse.json({ message: 'Organization ID and name are required' }, { status: 400 });
    }

    if (name.trim().length > 255) {
        return NextResponse.json({ message: 'Workspace name is too long (maximum 255 characters)' }, { status: 400 });
    }

    const { uid } = auth;
    const client = await pool.connect();

    try {
        // Verify the user is an admin of this organization
        const membershipQuery = await client.query(
            'SELECT role FROM organization_members WHERE user_id = $1 AND organization_id = $2',
            [uid, organizationId]
        );

        if (membershipQuery.rows.length === 0) {
            return NextResponse.json({ message: 'You are not a member of this workspace' }, { status: 403 });
        }

        if (membershipQuery.rows[0].role !== 'admin') {
            return NextResponse.json({ message: 'Only admins can update workspace settings' }, { status: 403 });
        }

        // Update the organization name
        const updateQuery = 'UPDATE organizations SET name = $1 WHERE id = $2';
        await client.query(updateQuery, [name.trim(), organizationId]);

        return NextResponse.json({
            message: 'Workspace updated successfully',
            workspace: {
                id: organizationId,
                name: name.trim()
            }
        });

    } catch (error) {
        console.error('API Error:', error);
        return NextResponse.json({ message: 'Failed to update workspace' }, { status: 500 });
    } finally {
        client.release();
    }
}
