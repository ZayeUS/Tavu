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
    return null;
  }
}

export async function POST(req) {
  const requestingUid = await verifyToken(req);
  if (!requestingUid) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const { userId, newRole } = await req.json();

  if (!userId || !newRole || !['admin', 'member'].includes(newRole)) {
    return NextResponse.json({ message: 'Missing or invalid parameters' }, { status: 400 });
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
    const userResult = await client.query('SELECT organization_id FROM users WHERE id = $1', [userId]);
    if (userResult.rows.length === 0 || userResult.rows[0].organization_id !== organization_id) {
        client.release();
        return NextResponse.json({ message: 'User not found in this organization' }, { status: 404 });
    }

    // First, get the email of the user being updated for logging
    const userToUpdateResult = await client.query('SELECT email FROM users WHERE id = $1 AND organization_id = $2', [userId, organization_id]);
    if (userToUpdateResult.rows.length === 0) {
      client.release();
      return NextResponse.json({ message: 'User not found in this organization' }, { status: 404 });
    }
    const targetUserEmail = userToUpdateResult.rows[0].email;

    // Update the user's role
    await client.query('UPDATE users SET role = $1 WHERE id = $2', [newRole, userId]);

    await createAuditLog({
      actorId: requestingUid,
      actorEmail: adminResult.rows[0].email, // Assuming adminResult.rows[0] contains the admin user's email
      organizationId: organization_id,
      action: 'user.role.updated',
      details: { targetUserEmail: targetUserEmail, newRole: newRole }
    });

    client.release();

    return NextResponse.json({ message: 'Role updated successfully' });
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ message: 'Failed to update user role' }, { status: 500 });
  }
}
