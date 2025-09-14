import { NextResponse } from 'next/server';
import { authAdmin } from '@/lib/firebase-admin';
import { pool } from '@/lib/db';

export async function POST(req) {
  try {
    const token = req.headers.get('authorization')?.split('Bearer ')[1];
    if (!token) {
      return NextResponse.json({ message: 'Authentication required' }, { status: 401 });
    }

    let decodedToken;
    try {
      decodedToken = await authAdmin.verifyIdToken(token);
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
      return NextResponse.json({ message: 'Invalid token' }, { status: 403 });
    }

    const { key } = await req.json();
    if (!key) {
      return NextResponse.json({ message: 'key is required' }, { status: 400 });
    }

    const userId = decodedToken.uid;

    const client = await pool.connect();
    try {
      const query = 'UPDATE users SET profile_url = $1 WHERE id = $2';
      await client.query(query, [key, userId]);
      return NextResponse.json({ message: 'Profile photo updated successfully' }, { status: 200 });
    } catch (error) {
      console.error('Database Error:', error);
      return NextResponse.json({ message: 'Failed to update profile photo' }, { status: 500 });
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Error updating profile photo:', error);
    return NextResponse.json({ message: 'Failed to update profile photo' }, { status: 500 });
  }
}
