import { NextResponse } from 'next/server';
import { authAdmin } from '@/lib/firebase-admin';
import { pool } from '@/lib/db';

export async function POST(request) {
  try {
    const { username } = await request.json();
    
    if (!username || !username.trim()) {
      return NextResponse.json(
        { available: false, message: 'Username is required' },
        { status: 400 }
      );
    }

    const trimmedUsername = username.trim();

    // Validate username format
    if (!/^[a-zA-Z0-9_]+$/.test(trimmedUsername)) {
      return NextResponse.json(
        { available: false, message: 'Username can only contain letters, numbers, and underscores' },
        { status: 400 }
      );
    }

    if (trimmedUsername.length < 3 || trimmedUsername.length > 20) {
      return NextResponse.json(
        { available: false, message: 'Username must be between 3 and 20 characters' },
        { status: 400 }
      );
    }

    const token = request.headers.get('authorization')?.replace('Bearer ', '');
    if (!token) {
      return NextResponse.json(
        { available: false, message: 'No token provided' },
        { status: 401 }
      );
    }

    const decodedToken = await authAdmin.verifyIdToken(token);
    const userId = decodedToken.uid;

    // Check if username is already taken by another user
    const client = await pool.connect();
    try {
      const usernameCheck = await client.query(
        'SELECT id FROM users WHERE username = $1 AND id != $2',
        [trimmedUsername, userId]
      );

      const isAvailable = usernameCheck.rows.length === 0;

      return NextResponse.json({
        available: isAvailable,
        message: isAvailable ? 'Username is available' : 'Username is already taken'
      });
    } finally {
      client.release();
    }

  } catch (error) {
    console.error('Error checking username:', error);
    return NextResponse.json(
      { available: false, message: 'Internal server error' },
      { status: 500 }
    );
  }
}
