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

    // Get workspace ID from query parameters
    const { searchParams } = new URL(request.url);
    const workspaceId = searchParams.get('workspaceId');
    const allWorkspaces = searchParams.get('allWorkspaces') === 'true';

    if (!workspaceId && !allWorkspaces) {
      return NextResponse.json({ error: 'Workspace ID is required' }, { status: 400 });
    }

    if (workspaceId) {
      // Verify user is a member of the workspace
      const membershipCheck = await pool.query(
        'SELECT 1 FROM organization_members WHERE user_id = $1 AND organization_id = $2',
        [userId, workspaceId]
      );

      if (membershipCheck.rows.length === 0) {
        return NextResponse.json({ error: 'You are not a member of this workspace' }, { status: 403 });
      }
    }

    // Fetch groups - either from specific workspace or all workspaces
    let query, params;
    
    if (allWorkspaces) {
      // Fetch all groups the user is a member of, from all workspaces
      query = `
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
        AND g.organization_id IS NOT NULL
        GROUP BY g.id
        ORDER BY g.created_at DESC
      `;
      params = [userId];
    } else {
      // Fetch groups from specific workspace
      query = `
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
        AND g.organization_id = $2
        GROUP BY g.id
        ORDER BY g.created_at DESC
      `;
      params = [userId, workspaceId];
    }
    
    const result = await pool.query(query, params);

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
