import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const uid = searchParams.get('uid');

  if (!uid) {
    return NextResponse.json({ message: 'Missing user ID' }, { status: 400 });
  }

  try {
    const client = await pool.connect();
    const result = await client.query(
      `SELECT u.id, u.email, u.full_name, u.onboarding_completed, u.profile_url, u.is_discoverable, u.username, u.preferred_language,
              json_agg(json_build_object(
                'id', o.id,
                'name', o.name,
                'plan', o.plan,
                'type', o.type,
                'role', om.role
              )) as organizations
       FROM users u
       LEFT JOIN organization_members om ON u.id = om.user_id
       LEFT JOIN organizations o ON om.organization_id = o.id
       WHERE u.id = $1
       GROUP BY u.id, u.email, u.full_name, u.onboarding_completed, u.profile_url, u.is_discoverable, u.username, u.preferred_language`,
      [uid]
    );
    client.release();

    if (result.rows.length === 0) {
      return NextResponse.json({ message: 'User not found' }, { status: 404 });
    }

    return NextResponse.json(result.rows[0]);
  } catch (error) {
    console.error('API Error:', error);
    if (error.code) {
        // Handle PostgreSQL error codes
        return NextResponse.json({ message: `Database error: ${error.message}` }, { status: 500 });
    }
    return NextResponse.json({ message: 'Failed to fetch user profile' }, { status: 500 });
  }
}
