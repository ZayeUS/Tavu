import { NextResponse } from 'next/server';
import { authAdmin } from '@/lib/firebase-admin';
import { pool } from '@/lib/db';

export async function POST(request) {
  try {
    const { recipient_id } = await request.json();
    
    if (!recipient_id) {
      return NextResponse.json(
        { message: 'Recipient ID is required' },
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

    // Prevent self-connection
    if (currentUserId === recipient_id) {
      return NextResponse.json(
        { message: 'Cannot send connection request to yourself' },
        { status: 400 }
      );
    }

    const client = await pool.connect();
    try {
      // Check if recipient exists and is discoverable
      const recipientCheck = await client.query(
        'SELECT id, is_discoverable FROM users WHERE id = $1',
        [recipient_id]
      );

      if (recipientCheck.rows.length === 0) {
        return NextResponse.json(
          { message: 'User not found' },
          { status: 404 }
        );
      }

      if (!recipientCheck.rows[0].is_discoverable) {
        return NextResponse.json(
          { message: 'This user is not discoverable' },
          { status: 403 }
        );
      }

      // Check if connection already exists
      const existingConnection = await client.query(
        'SELECT status FROM connections WHERE (user_id_a = $1 AND user_id_b = $2) OR (user_id_a = $2 AND user_id_b = $1)',
        [currentUserId, recipient_id]
      );

      if (existingConnection.rows.length > 0) {
        const status = existingConnection.rows[0].status;
        if (status === 'pending') {
          return NextResponse.json(
            { message: 'Connection request already pending' },
            { status: 409 }
          );
        } else if (status === 'accepted') {
          return NextResponse.json(
            { message: 'Already connected' },
            { status: 409 }
          );
        } else if (status === 'blocked') {
          return NextResponse.json(
            { message: 'Connection blocked' },
            { status: 403 }
          );
        }
      }

      // Create connection request
      await client.query(
        'INSERT INTO connections (user_id_a, user_id_b, status) VALUES ($1, $2, $3)',
        [currentUserId, recipient_id, 'pending']
      );

      return NextResponse.json({
        message: 'Connection request sent successfully'
      });
    } finally {
      client.release();
    }

  } catch (error) {
    console.error('Error sending connection request:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}
