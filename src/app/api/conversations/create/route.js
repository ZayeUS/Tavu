import { NextResponse } from 'next/server';
import { authAdmin, createChatDocumentAdmin } from '@/lib/firebase-admin';
import { pool } from '@/lib/db';

export async function POST(request) {
  try {
    const { recipientId } = await request.json();
    
    if (!recipientId) {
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

    // Prevent self-conversation
    if (currentUserId === recipientId) {
      return NextResponse.json(
        { message: 'Cannot start conversation with yourself' },
        { status: 400 }
      );
    }

    const client = await pool.connect();
    try {
      // Check if users are connected
      const connectionCheck = await client.query(
        'SELECT status FROM connections WHERE (user_id_a = $1 AND user_id_b = $2) OR (user_id_a = $2 AND user_id_b = $1)',
        [currentUserId, recipientId]
      );

      if (connectionCheck.rows.length === 0 || connectionCheck.rows[0].status !== 'accepted') {
        return NextResponse.json(
          { message: 'Users must be connected to start a conversation' },
          { status: 403 }
        );
      }

      // Check if conversation already exists
      const existingConversation = await client.query(
        'SELECT id FROM conversations WHERE (user_id_a = $1 AND user_id_b = $2) OR (user_id_a = $2 AND user_id_b = $1)',
        [currentUserId, recipientId]
      );

      if (existingConversation.rows.length > 0) {
        // Return existing conversation
        const conversationId = existingConversation.rows[0].id;
        return NextResponse.json({
          success: true,
          conversation: {
            id: conversationId,
            url: `/chat/${conversationId}`
          }
        });
      }

      // Get user details for conversation name
      const usersResult = await client.query(
        'SELECT id, full_name, preferred_language FROM users WHERE id = ANY($1)',
        [[currentUserId, recipientId]]
      );

      const users = usersResult.rows.reduce((acc, user) => {
        acc[user.id] = user;
        return acc;
      }, {});

      const currentUser = users[currentUserId];
      const recipientUser = users[recipientId];

      if (!currentUser || !recipientUser) {
        return NextResponse.json(
          { message: 'User not found' },
          { status: 404 }
        );
      }

      // Create conversation ID (using a simple format for direct conversations)
      const conversationId = `direct_${[currentUserId, recipientId].sort().join('_')}`;

      // Create conversation in database
      await client.query(
        'INSERT INTO conversations (id, user_id_a, user_id_b, created_at, is_active) VALUES ($1, $2, $3, $4, $5)',
        [conversationId, currentUserId, recipientId, new Date(), true]
      );

      // Create Firestore chat document
      try {
        await createChatDocumentAdmin(conversationId, currentUserId, `${currentUser.full_name} & ${recipientUser.full_name}`);
      } catch (firestoreError) {
        console.error('Error creating Firestore document:', firestoreError);
        // Continue anyway - the conversation was created in PostgreSQL
      }

      return NextResponse.json({
        success: true,
        conversation: {
          id: conversationId,
          url: `/chat/${conversationId}`,
          participants: {
            currentUser: {
              id: currentUserId,
              name: currentUser.full_name,
              preferredLanguage: currentUser.preferred_language
            },
            recipientUser: {
              id: recipientId,
              name: recipientUser.full_name,
              preferredLanguage: recipientUser.preferred_language
            }
          }
        }
      });

    } finally {
      client.release();
    }

  } catch (error) {
    console.error('Error creating conversation:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}
