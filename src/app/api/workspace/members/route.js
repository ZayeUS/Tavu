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

export async function GET(req) {
    const auth = await verifyAuth(req);
    if (auth.error) {
        return NextResponse.json({ message: auth.error }, { status: auth.status });
    }

    // You'll need a way for the user to specify which workspace's members they want to see.
    // This could come from a query param, or a header.
    const { searchParams } = new URL(req.url);
    const organizationId = searchParams.get('organizationId');

    if (!organizationId) {
        return NextResponse.json({ message: 'Organization ID is required' }, { status: 400 });
    }

    const { uid } = auth;
    const client = await pool.connect();

    try {
        // First, verify the current user is actually a member of this organization.
        const membershipQuery = await client.query(
            'SELECT 1 FROM organization_members WHERE user_id = $1 AND organization_id = $2',
            [uid, organizationId]
        );
        if (membershipQuery.rows.length === 0) {
            return NextResponse.json({ message: 'You are not a member of this workspace' }, { status: 403 });
        }

        // Then, fetch all members of that organization
        const membersQuery = `
            SELECT u.id, u.full_name, u.email, u.username, u.profile_url, om.role
            FROM users u
            JOIN organization_members om ON u.id = om.user_id
            WHERE om.organization_id = $1
        `;
        const { rows } = await client.query(membersQuery, [organizationId]);

        return NextResponse.json(rows);
    } catch (error) {
        console.error('API Error:', error);
        return NextResponse.json({ message: 'Failed to fetch organization members' }, { status: 500 });
    } finally {
        client.release();
    }
}
