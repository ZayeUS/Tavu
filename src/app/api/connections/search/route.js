import { NextResponse } from 'next/server';
import { authAdmin } from '@/lib/firebase-admin';
import { pool } from '@/lib/db';

export async function POST(request) {
  try {
    const { query } = await request.json();
    
    if (!query || query.trim().length < 2) {
      return NextResponse.json(
        { message: 'Search query must be at least 2 characters long' },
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
    const currentUserId = decodedToken.uid;

    const client = await pool.connect();
    try {
      // Search for discoverable users by name or username, excluding the current user
      const searchQuery = `
        SELECT 
          u.id,
          u.full_name,
          u.username,
          u.profile_url
        FROM users u
        WHERE u.is_discoverable = true 
          AND u.id != $1
          AND (
            LOWER(u.full_name) LIKE LOWER($2) 
            OR LOWER(u.username) LIKE LOWER($2)
          )
        ORDER BY 
          CASE 
            WHEN LOWER(u.username) = LOWER($3) THEN 1
            WHEN LOWER(u.full_name) LIKE LOWER($4) THEN 2
            ELSE 3
          END,
          u.full_name
        LIMIT 20
      `;

      const searchTerm = `%${query.trim()}%`;
      const exactUsername = query.trim();
      const exactName = `%${query.trim()}%`;

      const result = await client.query(searchQuery, [
        currentUserId,
        searchTerm,
        exactUsername,
        exactName
      ]);

      const users = result.rows.map(user => ({
        id: user.id,
        full_name: user.full_name,
        username: user.username,
        profile_url: user.profile_url
      }));

      return NextResponse.json({
        users,
        total: users.length,
        query: query.trim()
      });
    } finally {
      client.release();
    }

  } catch (error) {
    console.error('Error searching users:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}
