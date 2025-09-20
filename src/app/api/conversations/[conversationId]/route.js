import { NextResponse } from 'next/server';
import { authAdmin } from '@/lib/firebase-admin';
import { pool } from '@/lib/db';

export async function GET(request, { params }) {
  try {
    const { conversationId } = await params;
    
    if (!conversationId) {
      return NextResponse.json(
        { message: 'Conversation ID is required' },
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
      // Get conversation details
      const conversationResult = await client.query(
        'SELECT * FROM conversations WHERE id = $1 AND (user_id_a = $2 OR user_id_b = $2) AND is_active = true',
        [conversationId, currentUserId]
      );

      if (conversationResult.rows.length === 0) {
        return NextResponse.json(
          { message: 'Conversation not found or access denied' },
          { status: 404 }
        );
      }

      const conversation = conversationResult.rows[0];
      
      // Determine the other user
      const otherUserId = conversation.user_id_a === currentUserId 
        ? conversation.user_id_b 
        : conversation.user_id_a;

      // Get other user details
      const otherUserResult = await client.query(
        'SELECT id, full_name, username, profile_url, preferred_language FROM users WHERE id = $1',
        [otherUserId]
      );

      if (otherUserResult.rows.length === 0) {
        return NextResponse.json(
          { message: 'Other user not found' },
          { status: 404 }
        );
      }

      const otherUser = otherUserResult.rows[0];

      return NextResponse.json({
        success: true,
        conversation: {
          id: conversation.id,
          createdAt: conversation.created_at,
          isActive: conversation.is_active
        },
        otherUser: {
          id: otherUser.id,
          full_name: otherUser.full_name,
          username: otherUser.username,
          profile_url: otherUser.profile_url,
          preferred_language: otherUser.preferred_language
        }
      });

    } finally {
      client.release();
    }

  } catch (error) {
    console.error('Error fetching conversation:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}
