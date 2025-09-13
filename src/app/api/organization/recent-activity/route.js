import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { authAdmin as auth } from '@/lib/firebase-admin';

async function verifyTokenAndGetUser(req) {
  const authHeader = req.headers.get('authorization');
  if (!authHeader?.startsWith('Bearer ')) {
    throw new Error('Missing or invalid Authorization header');
  }
  const token = authHeader.substring(7);
  
  const decodedToken = await auth.verifyIdToken(token);
  const uid = decodedToken.uid;

  const client = await pool.connect();
  try {
    const userQuery = 'SELECT organization_id FROM users WHERE id = $1';
    const userResult = await client.query(userQuery, [uid]);
    if (userResult.rows.length === 0) {
      throw new Error('User not found in database');
    }
    return userResult.rows[0].organization_id;
  } finally {
    client.release();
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
    if (error.message.includes('token')) {
        return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json({ message: 'Failed to fetch recent activity' }, { status: 500 });
  }
}
