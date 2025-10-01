import { NextResponse } from 'next/server';
import { authAdmin } from '@/lib/firebase-admin';
import { pool } from '@/lib/db';

export async function GET(request) {
  try {
    const token = request.headers.get('authorization')?.replace('Bearer ', '');
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const decodedToken = await authAdmin.verifyIdToken(token);
    const userId = decodedToken.uid;

    // Get workspace ID from query parameters
    const { searchParams } = new URL(request.url);
    const workspaceId = searchParams.get('workspaceId');

    if (!workspaceId) {
      return NextResponse.json({ error: 'Workspace ID is required' }, { status: 400 });
    }

    const client = await pool.connect();
    try {
      // Verify user is a member of the requested workspace
      const userOrgResult = await client.query(
        'SELECT om.organization_id, o.type FROM organization_members om JOIN organizations o ON om.organization_id = o.id WHERE om.user_id = $1 AND om.organization_id = $2',
        [userId, workspaceId]
      );

      if (userOrgResult.rows.length === 0) {
        return NextResponse.json({ error: 'User not found in this workspace' }, { status: 404 });
      }

      const { organization_id, type } = userOrgResult.rows[0];

      // Only business workspaces have general chats
      if (type !== 'business') {
        return NextResponse.json({ error: 'General chat only available for business workspaces' }, { status: 400 });
      }

      // Get the general chat for this specific organization (look for workspace name pattern)
      const generalChatResult = await client.query(
        'SELECT g.*, gm.user_id FROM groups g LEFT JOIN group_members gm ON g.id = gm.group_id WHERE g.organization_id = $1 AND g.name LIKE $2',
        [organization_id, '%-%']
      );

      if (generalChatResult.rows.length === 0) {
        return NextResponse.json({ error: 'General chat not found' }, { status: 404 });
      }

      // Return existing general chat
      const members = generalChatResult.rows.map(row => ({ user_id: row.user_id }));
      const group = generalChatResult.rows[0];

      return NextResponse.json({
        success: true,
        group: {
          id: group.id,
          name: group.name,
          members: members,
          created_at: group.created_at
        }
      });

    } finally {
      client.release();
    }

  } catch (error) {
    console.error('Error getting general chat:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
