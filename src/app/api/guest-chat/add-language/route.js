import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';

// Add a user's language to a guest chat room
export async function POST(request) {
  try {
    const { roomId, language } = await request.json();

    if (!roomId || !language) {
      return NextResponse.json(
        { error: 'Room ID and language are required' },
        { status: 400 }
      );
    }

    // Get current languages for the room
    const roomResult = await pool.query(
      'SELECT languages FROM guest_chat_rooms WHERE id = $1 AND is_active = true',
      [roomId]
    );

    if (roomResult.rows.length === 0) {
      return NextResponse.json(
        { error: 'Room not found or inactive' },
        { status: 404 }
      );
    }

    const currentLanguages = roomResult.rows[0].languages || [];
    
    // Add the language if it's not already present
    if (!currentLanguages.includes(language)) {
      const updatedLanguages = [...currentLanguages, language];
      
      await pool.query(
        'UPDATE guest_chat_rooms SET languages = $1, updated_at = NOW() WHERE id = $2',
        [JSON.stringify(updatedLanguages), roomId]
      );

      return NextResponse.json({
        success: true,
        languages: updatedLanguages
      });
    } else {
      return NextResponse.json({
        success: true,
        languages: currentLanguages,
        message: 'Language already exists in room'
      });
    }

  } catch (error) {
    console.error('Error adding language to guest chat room:', error);
    return NextResponse.json(
      { error: 'Failed to add language to room' },
      { status: 500 }
    );
  }
}
