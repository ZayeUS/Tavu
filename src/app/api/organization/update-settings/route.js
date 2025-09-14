import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import admin from '@/lib/firebase-admin';
import { createAuditLog } from '@/lib/audit-log';

export async function POST(req) {
  try {
    const { newName } = await req.json();
    const idToken = req.headers.get('authorization')?.split('Bearer ')[1];

    if (!idToken) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const decodedToken = await admin.auth().verifyIdToken(idToken);
    const userId = decodedToken.uid;

    if (!newName) {
      return NextResponse.json({ message: 'Organization name cannot be empty' }, { status: 400 });
    }

    const client = await pool.connect();
    try {
      // First, verify the user is an admin of their organization
      const userResult = await client.query('SELECT role, organization_id, email FROM users WHERE id = $1', [userId]);
      
      if (userResult.rows.length === 0) {
        return NextResponse.json({ message: 'User not found' }, { status: 404 });
      }

      const user = userResult.rows[0];
      if (user.role !== 'admin') {
        return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
      }
      
      await client.query('BEGIN');
      
      // Fetch the old organization name for logging
      const orgResult = await client.query('SELECT name FROM organizations WHERE id = $1', [user.organization_id]);
      const oldName = orgResult.rows[0].name;

      // Update the organization name
      await client.query(
        'UPDATE organizations SET name = $1 WHERE id = $2',
        [newName, user.organization_id]
      );

      await createAuditLog({
        client,
        actorId: userId,
        actorEmail: user.email,
        organizationId: user.organization_id,
        action: 'organization.name.updated',
        details: { oldName: oldName, newName: newName }
      });
      
      await client.query('COMMIT');

      return NextResponse.json({ message: 'Organization name updated successfully' });
    } catch (error) {
      await client.query('ROLLBACK');
      if (error.code === '23505') { // Unique violation error code for PostgreSQL
        return NextResponse.json({ message: 'This organization name is already taken. Please choose another.' }, { status: 409 });
      }
      console.error('Database Error:', error);
      return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('API Error:', error);
    if (error.code && error.code.startsWith('auth/')) {
        switch (error.code) {
            case 'auth/id-token-expired':
                return NextResponse.json({ message: 'Token expired. Please sign in again.' }, { status: 401 });
            case 'auth/id-token-revoked':
                return NextResponse.json({ message: 'Token has been revoked. Please sign in again.' }, { status: 401 });
            case 'auth/invalid-id-token':
                return NextResponse.json({ message: 'Invalid token.' }, { status: 401 });
            default:
                return NextResponse.json({ message: 'Authentication error.' }, { status: 401 });
        }
    }
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
