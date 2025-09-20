import { NextResponse } from 'next/server';
import { authAdmin } from '@/lib/firebase-admin';
import { pool } from '@/lib/db';

export async function POST(request) {
  try {
    const { isDiscoverable } = await request.json();
    
    if (typeof isDiscoverable !== 'boolean') {
      return NextResponse.json(
        { message: 'Invalid discoverability value' },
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
      // Update the user's discoverability setting
      const result = await client.query(
        'UPDATE users SET is_discoverable = $1 WHERE id = $2 RETURNING *',
        [isDiscoverable, userId]
      );

      if (result.rows.length === 0) {
        return NextResponse.json(
          { message: 'User not found' },
          { status: 404 }
        );
      }

      const updatedUser = result.rows[0];

      return NextResponse.json({
        message: 'Discoverability setting updated successfully',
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
    console.error('Error updating discoverability:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}
