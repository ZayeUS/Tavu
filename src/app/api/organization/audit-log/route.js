import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import admin from '@/lib/firebase-admin';

export async function GET(req) {
  try {
    const idToken = req.headers.get('authorization')?.split('Bearer ')[1];

    if (!idToken) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const decodedToken = await admin.auth().verifyIdToken(idToken);
    const userId = decodedToken.uid;

    const client = await pool.connect();
    try {
      const userResult = await client.query('SELECT role, organization_id FROM users WHERE id = $1', [userId]);
      
      if (userResult.rows.length === 0) {
        return NextResponse.json({ message: 'User not found' }, { status: 404 });
      }

      const user = userResult.rows[0];
      if (user.role !== 'admin') {
        return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
      }

      const auditLogResult = await client.query(
        'SELECT * FROM audit_logs WHERE organization_id = $1 ORDER BY created_at DESC',
        [user.organization_id]
      );

      return NextResponse.json(auditLogResult.rows);
    } catch (error) {
      console.error('Database Error:', error);
      return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('API Error:', error);
    if (error.code === 'auth/id-token-expired') {
        return NextResponse.json({ message: 'Token expired' }, { status: 401 });
    }
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
