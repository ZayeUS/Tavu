import { NextResponse } from 'next/server';
import { authAdmin } from '@/lib/firebase-admin';
import { pool } from '@/lib/db';

export async function GET(request) {
  try {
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
      // Get all connections for the current user
      const connectionsQuery = `
        SELECT 
          c.user_id_a,
          c.user_id_b,
          c.status,
          c.created_at,
          c.updated_at,
          CASE 
            WHEN c.user_id_a = $1 THEN u_b.id
            ELSE u_a.id
          END as other_user_id,
          CASE 
            WHEN c.user_id_a = $1 THEN u_b.full_name
            ELSE u_a.full_name
          END as other_user_name,
          CASE 
            WHEN c.user_id_a = $1 THEN u_b.username
            ELSE u_a.username
          END as other_user_username,
          CASE 
            WHEN c.user_id_a = $1 THEN u_b.profile_url
            ELSE u_a.profile_url
          END as other_user_profile_url
        FROM connections c
        LEFT JOIN users u_a ON c.user_id_a = u_a.id
        LEFT JOIN users u_b ON c.user_id_b = u_b.id
        WHERE c.user_id_a = $1 OR c.user_id_b = $1
        ORDER BY c.updated_at DESC
      `;

      const result = await client.query(connectionsQuery, [currentUserId]);

      // Categorize connections
      const pending_sent = [];
      const pending_received = [];
      const accepted = [];

      result.rows.forEach(connection => {
        const connectionData = {
          id: connection.other_user_id,
          full_name: connection.other_user_name,
          username: connection.other_user_username,
          profile_url: connection.other_user_profile_url,
          status: connection.status,
          created_at: connection.created_at,
          updated_at: connection.updated_at
        };

        if (connection.status === 'pending') {
          if (connection.user_id_a === currentUserId) {
            // Current user sent the request
            pending_sent.push(connectionData);
          } else {
            // Current user received the request
            pending_received.push(connectionData);
          }
        } else if (connection.status === 'accepted') {
          accepted.push(connectionData);
        }
      });

      return NextResponse.json({
        pending_sent,
        pending_received,
        accepted,
        total: result.rows.length
      });
    } finally {
      client.release();
    }

  } catch (error) {
    console.error('Error fetching connections:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}
