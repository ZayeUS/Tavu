import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { authAdmin } from '@/lib/firebase-admin';

// Helper function to manage transactions, assuming you'll create a shared utility for this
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
  const { uid, token, fullName, profileUrl, organizationId } = await req.json();

  if (!uid || !token || !fullName || !organizationId) {
    return NextResponse.json({ message: 'Missing required fields' }, { status: 400 });
  }

  const client = await pool.connect();

  try {
    const { email } = await authAdmin.getUser(uid);
    
    await withTransaction(client, async (txClient) => {
      // 1. Update the user's details
      const userQuery = `
        UPDATE users 
        SET full_name = $1, profile_url = $2, onboarding_completed = TRUE 
        WHERE id = $3 AND organization_id = $4
      `;
      await txClient.query(userQuery, [fullName, profileUrl, uid, organizationId]);
      
      // 2. Delete the invitation
      await txClient.query('DELETE FROM invitations WHERE token = $1', [token]);
    });

    return NextResponse.json({ message: 'Invitation accepted successfully' });
  } catch (error) {
    console.error('Accept Invitation Error:', error);
    return NextResponse.json({ message: 'Failed to accept invitation' }, { status: 500 });
  }
}
