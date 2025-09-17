import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { authAdmin as auth } from '@/lib/firebase-admin';
import { createAuditLog } from '@/lib/audit-log';

async function verifyToken(req) {
  const authHeader = req.headers.get('authorization');
  if (!authHeader?.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.substring(7);
  try {
    const decodedToken = await auth.verifyIdToken(token);
    return decodedToken.uid;
  } catch (error) {
    console.error('Error verifying token:', error);
    const customError = new Error('Authentication failed');
    if (error.code && error.code.startsWith('auth/')) {
        switch (error.code) {
            case 'auth/id-token-expired':
                customError.message = 'Token expired. Please sign in again.';
                break;
            case 'auth/id-token-revoked':
                customError.message = 'Token has been revoked. Please sign in again.';
                break;
            case 'auth/invalid-id-token':
                customError.message = 'Invalid token.';
                break;
        }
    }
    throw customError;
  }
}

export async function DELETE(req) {
  let requestingUid;
  try {
    requestingUid = await verifyToken(req);
  } catch(error) {
    return NextResponse.json({ message: error.message || 'Unauthorized' }, { status: 401 });
  }

  if (!requestingUid) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const { userId } = await req.json();

  if (!userId) {
    return NextResponse.json({ message: 'Missing user ID' }, { status: 400 });
  }

  if (requestingUid === userId) {
    return NextResponse.json({ message: 'You cannot remove yourself' }, { status: 400 });
  }

  try {
    const client = await pool.connect();

    // Verify requesting user is an admin
    const adminResult = await client.query('SELECT role, organization_id FROM users WHERE id = $1', [requestingUid]);
    if (adminResult.rows.length === 0 || adminResult.rows[0].role !== 'admin') {
      client.release();
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
    }
    const { organization_id } = adminResult.rows[0];

    // Verify target user is in the same organization
    const userResult = await client.query('SELECT role FROM users WHERE id = $1 AND organization_id = $2', [userId, organization_id]);
    if (userResult.rows.length === 0) {
        client.release();
        return NextResponse.json({ message: 'User not found in this organization' }, { status: 404 });
    }

    // Prevent removing the last admin
    if (userResult.rows[0].role === 'admin') {
      const adminCountResult = await client.query('SELECT COUNT(*) FROM users WHERE organization_id = $1 AND role = \'admin\'', [organization_id]);
      if (parseInt(adminCountResult.rows[0].count, 10) <= 1) {
        client.release();
        return NextResponse.json({ message: 'Cannot remove the last admin' }, { status: 400 });
      }
    }

    // First, get the email of the user being removed for logging
    const userToRemoveResult = await client.query('SELECT email FROM users WHERE id = $1 AND organization_id = $2', [userId, organization_id]);
    if (userToRemoveResult.rows.length === 0) {
      client.release();
      return NextResponse.json({ message: 'User not found in this organization' }, { status: 404 });
    }
    const removedUserEmail = userToRemoveResult.rows[0].email;

    // Now, delete the user
    await client.query('DELETE FROM users WHERE id = $1', [userId]);

    await createAuditLog({
      actorId: requestingUid,
      actorEmail: adminResult.rows[0].email, // Assuming adminResult.rows[0] contains the admin user's email
      organizationId: organization_id,
      action: 'user.removed',
      details: { removedUserEmail: removedUserEmail }
    });

    client.release();

    return NextResponse.json({ message: 'Member removed successfully' });
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ message: 'Failed to remove user' }, { status: 500 });
  }
}
