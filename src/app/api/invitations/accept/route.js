import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { authAdmin } from '@/lib/firebase-admin';

// Helper function to manage transactions
async function withTransaction(dbClient, callback) {
  try {
    await dbClient.query('BEGIN');
    const result = await callback(dbClient);
    await dbClient.query('COMMIT');
    return result;
  } catch (error) {
    await dbClient.query('ROLLBACK');
    throw error;
  } finally {
    dbClient.release();
  }
}

export async function POST(req) {
  const { token, fullName, password } = await req.json();

  if (!token || !fullName || !password) {
    return NextResponse.json({ message: 'Missing required fields' }, { status: 400 });
  }

  const client = await pool.connect();
  let firebaseUid = null;

  try {
    const result = await withTransaction(client, async (txClient) => {
      // 1. Verify invitation and get details
      const inviteResult = await txClient.query(
        'SELECT email, organization_id, role, expires_at FROM invitations WHERE token = $1 FOR UPDATE',
        [token]
      );

      if (inviteResult.rows.length === 0) {
        const error = new Error('Invalid or expired invitation token.');
        error.statusCode = 404;
        throw error;
      }

      const { email, organization_id, role, expires_at } = inviteResult.rows[0];

      if (new Date(expires_at) < new Date()) {
        await txClient.query('DELETE FROM invitations WHERE token = $1', [token]);
        const error = new Error('Invitation has expired.');
        error.statusCode = 410; // Gone
        throw error;
      }

      // 2. Create Firebase user
      try {
        const userRecord = await authAdmin.createUser({
          email,
          password,
          displayName: fullName,
        });
        firebaseUid = userRecord.uid;
      } catch (authError) {
        if (authError.code === 'auth/email-already-exists') {
          const error = new Error('A user with this email address already exists.');
          error.statusCode = 409;
          throw error;
        }
        throw authError; // For other auth errors
      }

      // 3. Create user in your database
      await txClient.query(
        'INSERT INTO users (id, email, full_name, organization_id, role, onboarding_completed) VALUES ($1, $2, $3, $4, $5, TRUE)',
        [firebaseUid, email, fullName, organization_id, role]
      );

      // 4. Delete invitation
      await txClient.query('DELETE FROM invitations WHERE token = $1', [token]);

      return { message: 'Invitation accepted successfully' };
    });

    return NextResponse.json(result, { status: 200 });

  } catch (error) {
    console.error('Accept Invitation Error:', error);

    if (firebaseUid) {
      try {
        await authAdmin.deleteUser(firebaseUid);
        console.log(`Cleaned up Firebase user ${firebaseUid} after transaction failure.`);
      } catch (cleanupError) {
        console.error(`Failed to clean up Firebase user ${firebaseUid}:`, cleanupError);
      }
    }
    
    const statusCode = error.statusCode || 500;
    const message = error.statusCode ? error.message : 'Failed to accept invitation.';
    return NextResponse.json({ message }, { status: statusCode });
  }
}
