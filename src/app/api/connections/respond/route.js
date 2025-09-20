import { NextResponse } from 'next/server';
import { authAdmin } from '@/lib/firebase-admin';
import { pool } from '@/lib/db';

export async function PUT(request) {
  try {
    const { sender_id, response } = await request.json();
    
    if (!sender_id || !response) {
      return NextResponse.json(
        { message: 'Sender ID and response are required' },
        { status: 400 }
      );
    }

    if (!['accept', 'decline'].includes(response)) {
      return NextResponse.json(
        { message: 'Response must be either "accept" or "decline"' },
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
      // Find the pending connection request
      const connectionQuery = await client.query(
        'SELECT * FROM connections WHERE user_id_a = $1 AND user_id_b = $2 AND status = $3',
        [sender_id, currentUserId, 'pending']
      );

      if (connectionQuery.rows.length === 0) {
        return NextResponse.json(
          { message: 'No pending connection request found' },
          { status: 404 }
        );
      }

      if (response === 'accept') {
        // Update status to accepted
        await client.query(
          'UPDATE connections SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE user_id_a = $2 AND user_id_b = $3',
          ['accepted', sender_id, currentUserId]
        );

        return NextResponse.json({
          message: 'Connection request accepted successfully'
        });
      } else {
        // Delete the connection request
        await client.query(
          'DELETE FROM connections WHERE user_id_a = $1 AND user_id_b = $2',
          [sender_id, currentUserId]
        );

        return NextResponse.json({
          message: 'Connection request declined successfully'
        });
      }
    } finally {
      client.release();
    }

  } catch (error) {
    console.error('Error responding to connection request:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}
