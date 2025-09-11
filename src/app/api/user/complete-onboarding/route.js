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

  try {
    const client = await pool.connect();
    await client.query('UPDATE users SET onboarding_completed = TRUE WHERE id = $1', [uid]);
    client.release();
    return NextResponse.json({ message: 'Onboarding completed successfully' });
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ message: 'Failed to complete onboarding' }, { status: 500 });
  }
}
