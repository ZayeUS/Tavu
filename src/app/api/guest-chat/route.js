import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { dbAdmin } from '@/lib/firebase-admin';

// Generate a secure room ID
function generateRoomId() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < 12; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

// Get message count and last message timestamp from Firestore
async function getMessageStats(roomId) {
  try {
    const messagesRef = dbAdmin.collection('chats').doc(roomId).collection('messages');
    const snapshot = await messagesRef.orderBy('createdAt', 'desc').limit(1).get();
    
    if (snapshot.empty) {
      return { messageCount: 0, lastMessageAt: null };
    }
    
    // Get total count
    const countSnapshot = await messagesRef.get();
    const messageCount = countSnapshot.size;
    
    // Get last message timestamp
    const lastMessage = snapshot.docs[0];
    const lastMessageAt = lastMessage.data().createdAt?.toDate() || null;
    
    return { messageCount, lastMessageAt };
  } catch (error) {
    console.error('Error getting message stats:', error);
    return { messageCount: 0, lastMessageAt: null };
  }
}

// Create a new guest chat room
export async function POST(request) {
  try {
    const { name, hostUserId } = await request.json();

    if (!name || !hostUserId) {
      return NextResponse.json(
        { error: 'Room name and host user ID are required' },
        { status: 400 }
      );
    }

    const chatId = generateRoomId();
    const now = new Date();

    // Get host user's preferred language
    const hostUserResult = await pool.query(
      'SELECT preferred_language FROM users WHERE id = $1',
      [hostUserId]
    );

    if (hostUserResult.rows.length === 0) {
      return NextResponse.json(
        { error: 'Host user not found' },
        { status: 404 }
      );
    }

    const hostLanguage = hostUserResult.rows[0].preferred_language || 'en';
    const initialLanguages = [hostLanguage];

    // Create the guest chat room in PostgreSQL for metadata
    const result = await pool.query(
      `INSERT INTO guest_chat_rooms (id, name, host_user_id, languages, created_at, is_active)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [chatId, name, hostUserId, JSON.stringify(initialLanguages), now, true]
    );
    const room = result.rows[0];

    return NextResponse.json({
      success: true,
      room: {
        id: room.id,
        name: room.name,
        url: `${process.env.NEXT_PUBLIC_APP_URL}/guest-chat/${room.id}`,
        createdAt: room.created_at,
        isActive: room.is_active
      }
    });

  } catch (error) {
    console.error('Error creating guest chat room:', error);
    return NextResponse.json(
      { error: 'Failed to create guest chat room' },
      { status: 500 }
    );
  }
}

// Get guest chat room details or list user's guest chats
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const roomId = searchParams.get('roomId');
    const userId = searchParams.get('userId');

    // If roomId is provided, get specific room details
    if (roomId) {
      // Get the room details
      const result = await pool.query(
        `SELECT gc.*, u.full_name as host_name, u.email as host_email
         FROM guest_chat_rooms gc
         JOIN users u ON gc.host_user_id = u.id
         WHERE gc.id = $1 AND gc.is_active = true`,
        [roomId]
      );

      if (result.rows.length === 0) {
        return NextResponse.json(
          { error: 'Room not found or inactive' },
          { status: 404 }
        );
      }

      const room = result.rows[0];

      return NextResponse.json({
        success: true,
        room: {
          id: room.id,
          name: room.name,
          hostName: room.host_name,
          hostEmail: room.host_email,
          languages: room.languages || [],
          createdAt: room.created_at,
          isActive: room.is_active
        }
      });
    }

    // If userId is provided, get user's guest chat rooms
    if (userId) {
      const result = await pool.query(
        `SELECT gc.*
         FROM guest_chat_rooms gc
         WHERE gc.host_user_id = $1 AND gc.is_active = true
         ORDER BY gc.created_at DESC`,
        [userId]
      );

      // Get message stats for each room
      const roomsWithStats = await Promise.all(
        result.rows.map(async (room) => {
          const { messageCount, lastMessageAt } = await getMessageStats(room.id);
          return {
            id: room.id,
            name: room.name,
            messageCount,
            lastMessageAt,
            createdAt: room.created_at,
            isActive: room.is_active,
            url: `${process.env.NEXT_PUBLIC_APP_URL}/guest-chat/${room.id}`
          };
        })
      );

      return NextResponse.json({
        success: true,
        rooms: roomsWithStats
      });
    }

    return NextResponse.json(
      { error: 'Room ID or User ID is required' },
      { status: 400 }
    );

  } catch (error) {
    console.error('Error fetching guest chat data:', error);
    return NextResponse.json(
      { error: 'Failed to fetch guest chat data' },
      { status: 500 }
    );
  }
}

// Update guest chat room (e.g., deactivate)
export async function PUT(request) {
  try {
    const { roomId, updates } = await request.json();

    if (!roomId) {
      return NextResponse.json(
        { error: 'Room ID is required' },
        { status: 400 }
      );
    }

    // Build dynamic update query
    const updateFields = [];
    const values = [];
    let paramCount = 1;

    if (updates.name !== undefined) {
      updateFields.push(`name = $${paramCount++}`);
      values.push(updates.name);
    }

    if (updates.isActive !== undefined) {
      updateFields.push(`is_active = $${paramCount++}`);
      values.push(updates.isActive);
    }

    if (updates.languages !== undefined) {
      updateFields.push(`languages = $${paramCount++}`);
      values.push(JSON.stringify(updates.languages));
    }

    if (updateFields.length === 0) {
      return NextResponse.json(
        { error: 'No valid updates provided' },
        { status: 400 }
      );
    }

    values.push(roomId);

    const query = `
      UPDATE guest_chat_rooms 
      SET ${updateFields.join(', ')}, updated_at = NOW()
      WHERE id = $${paramCount}
      RETURNING *
    `;

    const result = await pool.query(query, values);

    if (result.rows.length === 0) {
      return NextResponse.json(
        { error: 'Room not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      room: result.rows[0]
    });

  } catch (error) {
    console.error('Error updating guest chat room:', error);
    return NextResponse.json(
      { error: 'Failed to update guest chat room' },
      { status: 500 }
    );
  }
}
