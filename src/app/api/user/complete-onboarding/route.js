import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { authAdmin as auth } from '@/lib/firebase-admin';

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
  const uid = await verifyToken(req);
  if (!uid) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const { fullName, profileUrl } = await req.json();

  if (!fullName) {
    return NextResponse.json({ message: 'Full name is required' }, { status: 400 });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    
    // Update name
    await client.query('UPDATE users SET full_name = $1 WHERE id = $2', [fullName, uid]);
    
    // Update photo if provided
    if (profileUrl) {
      await client.query('UPDATE users SET profile_url = $1 WHERE id = $2', [profileUrl, uid]);
    }
    
    // Mark onboarding as complete
    await client.query('UPDATE users SET onboarding_completed = TRUE WHERE id = $1', [uid]);

    await client.query('COMMIT');
    
    return NextResponse.json({ message: 'Onboarding completed successfully' });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('API Error:', error);
    return NextResponse.json({ message: 'Failed to complete onboarding' }, { status: 500 });
  } finally {
    client.release();
  }
}
