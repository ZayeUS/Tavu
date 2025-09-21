import { NextResponse } from 'next/server';
import { authAdmin } from '@/lib/firebase-admin';
import { pool } from '@/lib/db';

export async function POST(request) {
  try {
    // Verify authentication
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.split('Bearer ')[1];
    const decodedToken = await authAdmin.verifyIdToken(token);
    const userId = decodedToken.uid;

    // Parse request body
    const { name, memberIds } = await request.json();

    // Validate input
    if (!name || !Array.isArray(memberIds)) {
      return NextResponse.json(
        { error: 'Group name and member IDs are required' },
        { status: 400 }
      );
    }

    if (name.length > 100) {
      return NextResponse.json(
        { error: 'Group name must be 100 characters or less' },
        { status: 400 }
      );
    }

    // Ensure the creator is included in memberIds
    const allMemberIds = [...new Set([userId, ...memberIds])];

    // Start database transaction
    const client = await pool.connect();
    
    try {
      await client.query('BEGIN');

      // Create the group
      const groupResult = await client.query(
        'INSERT INTO groups (name, created_by) VALUES ($1, $2) RETURNING *',
        [name, userId]
      );
      const group = groupResult.rows[0];

      // Add all members to the group
      const memberValues = allMemberIds.map((memberId, index) => 
        `($${index * 2 + 1}, $${index * 2 + 2})`
      ).join(', ');
      
      const memberParams = allMemberIds.flatMap(memberId => [group.id, memberId]);
      
      await client.query(
        `INSERT INTO group_members (group_id, user_id) VALUES ${memberValues}`,
        memberParams
      );

      // Fetch the complete group with member details
      const groupWithMembers = await client.query(`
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
        WHERE g.id = $1
        GROUP BY g.id
      `, [group.id]);

      await client.query('COMMIT');

      return NextResponse.json({
        success: true,
        group: groupWithMembers.rows[0]
      });

    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }

  } catch (error) {
    console.error('Error creating group:', error);
    return NextResponse.json(
      { error: 'Failed to create group' },
      { status: 500 }
    );
  }
}
