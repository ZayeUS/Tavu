import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { authAdmin } from '@/lib/firebase-admin';

export async function POST(req) {
  const { token, fullName, password } = await req.json();

  if (!token || !fullName || !password) {
    return NextResponse.json({ message: 'Missing required fields' }, { status: 400 });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Step 1: Re-verify the token and get invitation details
    const inviteQuery = 'SELECT email, organization_id, role, expires_at FROM invitations WHERE token = $1';
    const inviteResult = await client.query(inviteQuery, [token]);

    if (inviteResult.rows.length === 0) {
      throw new Error('Invalid or expired invitation token.');
    }

    const { email, organization_id, role, expires_at } = inviteResult.rows[0];

    if (new Date(expires_at) < new Date()) {
      throw new Error('Invitation has expired.');
    }

    // Step 2: Create the user in Firebase Auth
    const userRecord = await authAdmin.createUser({
      email,
      password,
      displayName: fullName,
    });

    // Step 3: Create the user record in the database
    const userQuery = 'INSERT INTO users (id, email, full_name, organization_id, role) VALUES ($1, $2, $3, $4, $5)';
    await client.query(userQuery, [userRecord.uid, email, fullName, organization_id, role || 'member']);

    // Step 4: Delete the invitation
    await client.query('DELETE FROM invitations WHERE token = $1', [token]);

    await client.query('COMMIT');

    return NextResponse.json({ message: 'Account created successfully' }, { status: 201 });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Accept Invite Error:', error);
    
    // Check if the error is from Firebase (e.g., email already exists)
    if (error.code === 'auth/email-already-exists') {
        return NextResponse.json({ message: 'An account with this email already exists.' }, { status: 409 });
    }
    
    return NextResponse.json({ message: error.message || 'Failed to accept invitation' }, { status: 500 });
  } finally {
    client.release();
  }
}
