import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { authAdmin as auth } from '@/lib/firebase-admin';

async function verifyToken(req) {
  const authHeader = req.headers.get('authorization');
  if (!authHeader?.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.substring(7);
  try {
    const decodedToken = await auth.verifyIdToken(token);
    return decodedToken.uid;
  } catch (error) {
    console.error('Error verifying token:', error);
    const customError = new Error('Authentication failed');
    if (error.code && error.code.startsWith('auth/')) {
        switch (error.code) {
            case 'auth/id-token-expired':
                customError.message = 'Token expired. Please sign in again.';
                break;
            case 'auth/id-token-revoked':
                customError.message = 'Token has been revoked. Please sign in again.';
                break;
            case 'auth/invalid-id-token':
                customError.message = 'Invalid token.';
                break;
        }
    }
    throw customError;
  }
}

export async function POST(req) {
  let uid;
  try {
    uid = await verifyToken(req);
  } catch(error) {
    return NextResponse.json({ message: error.message || 'Unauthorized' }, { status: 401 });
  }
  
  if (!uid) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const { fullName, username, profileUrl, preferredLanguage } = await req.json();

  if (!fullName) {
    return NextResponse.json({ message: 'Full name is required' }, { status: 400 });
  }

  if (!username) {
    return NextResponse.json({ message: 'Username is required' }, { status: 400 });
  }

  // Validate username format
  if (!/^[a-zA-Z0-9_]+$/.test(username)) {
    return NextResponse.json({ message: 'Username can only contain letters, numbers, and underscores' }, { status: 400 });
  }

  if (username.length < 3 || username.length > 20) {
    return NextResponse.json({ message: 'Username must be between 3 and 20 characters' }, { status: 400 });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    
    // Check if username is already taken
    const usernameCheck = await client.query('SELECT id FROM users WHERE username = $1', [username]);
    if (usernameCheck.rows.length > 0) {
      return NextResponse.json({ message: 'Username is already taken' }, { status: 400 });
    }

    // Update name and username
    await client.query('UPDATE users SET full_name = $1, username = $2 WHERE id = $3', [fullName, username, uid]);
    
    // Update photo if provided
    if (profileUrl) {
      await client.query('UPDATE users SET profile_url = $1 WHERE id = $2', [profileUrl, uid]);
    }
    
    // Update preferred language if provided
    if (preferredLanguage) {
      await client.query('UPDATE users SET preferred_language = $1 WHERE id = $2', [preferredLanguage, uid]);
    }
    
    // Mark onboarding as complete
    await client.query('UPDATE users SET onboarding_completed = TRUE WHERE id = $1', [uid]);

    await client.query('COMMIT');
    
    // Fetch the updated user profile to return to the client
    const profileQuery = `
      SELECT u.id, u.email, u.full_name, u.username, u.is_discoverable, u.onboarding_completed, u.profile_url, u.preferred_language,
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
      GROUP BY u.id, u.email, u.full_name, u.username, u.is_discoverable, u.onboarding_completed, u.profile_url, u.preferred_language
    `;
    const profileResult = await client.query(profileQuery, [uid]);
    const userProfile = profileResult.rows[0];

    return NextResponse.json(userProfile);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('API Error:', error);
    return NextResponse.json({ message: 'Failed to complete onboarding' }, { status: 500 });
  } finally {
    client.release();
  }
}
