import { NextResponse } from 'next/server';
import { authAdmin } from '@/lib/firebase-admin';
import { pool } from '@/lib/db';

export async function GET(request) {
  try {
    // Verify authentication
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.split('Bearer ')[1];
    const decodedToken = await authAdmin.verifyIdToken(token);
    const userId = decodedToken.uid;

    // Fetch all groups the user is a member of with member details
    const result = await pool.query(`
      SELECT 
        g.*,
        json_agg(
          json_build_object(
            'id', u.id,
            'full_name', u.full_name,
            'username', u.username,
            'profile_url', u.profile_url,
            'preferred_language', u.preferred_language,
            'joined_at', gm.joined_at
          )
        ) as members
      FROM groups g
      JOIN group_members gm ON g.id = gm.group_id
      JOIN users u ON gm.user_id = u.id
      WHERE g.id IN (
        SELECT group_id 
        FROM group_members 
        WHERE user_id = $1
      )
      GROUP BY g.id
      ORDER BY g.created_at DESC
    `, [userId]);

    return NextResponse.json({
      success: true,
      groups: result.rows
    });

  } catch (error) {
    console.error('Error fetching groups:', error);
    return NextResponse.json(
      { error: 'Failed to fetch groups' },
      { status: 500 }
    );
  }
}
