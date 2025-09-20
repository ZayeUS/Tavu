import { NextResponse } from 'next/server';
import { authAdmin } from '@/lib/firebase-admin';
import { pool } from '@/lib/db';

export async function POST(request) {
  try {
    const { username } = await request.json();
    
    if (!username || !username.trim()) {
      return NextResponse.json(
        { message: 'Username is required' },
        { status: 400 }
      );
    }

    const trimmedUsername = username.trim();

    // Validate username format
    if (!/^[a-zA-Z0-9_]+$/.test(trimmedUsername)) {
      return NextResponse.json(
        { message: 'Username can only contain letters, numbers, and underscores' },
        { status: 400 }
      );
    }

    if (trimmedUsername.length < 3 || trimmedUsername.length > 20) {
      return NextResponse.json(
        { message: 'Username must be between 3 and 20 characters' },
        { status: 400 }
      );
    }

    const token = request.headers.get('authorization')?.replace('Bearer ', '');
    if (!token) {
      return NextResponse.json(
        { message: 'No token provided' },
        { status: 401 }
      );
    }

    const decodedToken = await authAdmin.verifyIdToken(token);
    const userId = decodedToken.uid;

    const client = await pool.connect();
    try {
      // Check if username is already taken by another user
      const usernameCheck = await client.query(
        'SELECT id FROM users WHERE username = $1 AND id != $2',
        [trimmedUsername, userId]
      );

      if (usernameCheck.rows.length > 0) {
        return NextResponse.json(
          { message: 'Username is already taken' },
          { status: 409 }
        );
      }

      // Update the username
      const result = await client.query(
        'UPDATE users SET username = $1 WHERE id = $2 RETURNING *',
        [trimmedUsername, userId]
      );

      if (result.rows.length === 0) {
        return NextResponse.json(
          { message: 'User not found' },
          { status: 404 }
        );
      }

      const updatedUser = result.rows[0];

      return NextResponse.json({
        message: 'Username updated successfully',
        user: {
          id: updatedUser.id,
          full_name: updatedUser.full_name,
          email: updatedUser.email,
          username: updatedUser.username,
          is_discoverable: updatedUser.is_discoverable,
          profile_url: updatedUser.profile_url,
          preferred_language: updatedUser.preferred_language,
          onboarding_completed: updatedUser.onboarding_completed,
          organization_id: updatedUser.organization_id,
          role: updatedUser.role,
          created_at: updatedUser.created_at
        }
      });
    } finally {
      client.release();
    }

  } catch (error) {
    console.error('Error updating username:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}
