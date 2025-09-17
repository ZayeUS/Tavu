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
    
    const { uid } = auth;
    const client = await pool.connect();
    
    try {
        // First, get the current user's organization_id
        const userQuery = await client.query('SELECT organization_id FROM users WHERE id = $1', [uid]);
        if (userQuery.rows.length === 0) {
            return NextResponse.json({ message: 'User not found' }, { status: 404 });
        }
        const { organization_id } = userQuery.rows[0];

        // Then, fetch all members of that organization
        const membersQuery = 'SELECT full_name, email, role FROM users WHERE organization_id = $1';
        const { rows } = await client.query(membersQuery, [organization_id]);

        return NextResponse.json(rows);
    } catch (error) {
        console.error('API Error:', error);
        return NextResponse.json({ message: 'Failed to fetch organization members' }, { status: 500 });
    } finally {
        client.release();
    }
}
