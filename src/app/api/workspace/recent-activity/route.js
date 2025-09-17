import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { authAdmin as auth } from '@/lib/firebase-admin';

async function verifyTokenAndGetUser(req) {
  const authHeader = req.headers.get('authorization');
  if (!authHeader?.startsWith('Bearer ')) {
    throw new Error('Missing or invalid Authorization header');
  }
  const token = authHeader.substring(7);
  
  try {
    const decodedToken = await auth.verifyIdToken(token);
    const uid = decodedToken.uid;

    const client = await pool.connect();
    try {
      const userQuery = 'SELECT organization_id FROM users WHERE id = $1';
      const userResult = await client.query(userQuery, [uid]);
      if (userResult.rows.length === 0) {
        const err = new Error('User not found in database');
        err.statusCode = 404;
        throw err;
      }
      return userResult.rows[0].organization_id;
    } finally {
      client.release();
    }
  } catch (error) {
    if (error.code && error.code.startsWith('auth/')) {
        const err = new Error();
        err.statusCode = 401;
        switch (error.code) {
            case 'auth/id-token-expired':
                err.message = 'Token expired. Please sign in again.';
                break;
            case 'auth/id-token-revoked':
                err.message = 'Token has been revoked. Please sign in again.';
                break;
            case 'auth/invalid-id-token':
                err.message = 'Invalid token.';
                break;
            default:
                err.message = 'Authentication error.';
        }
        throw err;
    }
    throw error; // re-throw other errors
  }
}

export async function GET(req) {
  try {
    const organizationId = await verifyTokenAndGetUser(req);

    const client = await pool.connect();
    try {
      const auditLogQuery = `
        SELECT id, actor_email, action, details, created_at
        FROM audit_logs
        WHERE organization_id = $1
        ORDER BY created_at DESC
        LIMIT 5
      `;
      const auditLogResult = await client.query(auditLogQuery, [organizationId]);
      return NextResponse.json(auditLogResult.rows);
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Recent Activity API Error:', error);
    return NextResponse.json({ message: error.message || 'Failed to fetch recent activity' }, { status: error.statusCode || 500 });
  }
}
