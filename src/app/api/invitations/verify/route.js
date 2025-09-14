import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const token = searchParams.get('token');

  if (!token) {
    return NextResponse.json({ message: 'Invitation token is required' }, { status: 400 });
  }

  const client = await pool.connect();
  try {
    const query = `
        SELECT i.email, i.expires_at, o.name as organization_name
        FROM invitations i
        JOIN organizations o ON i.organization_id = o.id
        WHERE i.token = $1
    `;
    const { rows } = await client.query(query, [token]);

    if (rows.length === 0) {
      return NextResponse.json({ message: 'Invalid or expired invitation token' }, { status: 404 });
    }

    const invitation = rows[0];
    if (new Date(invitation.expires_at) < new Date()) {
      await client.query('DELETE FROM invitations WHERE token = $1', [token]);
      return NextResponse.json({ message: 'Invitation has expired' }, { status: 410 });
    }

    return NextResponse.json({ 
      email: invitation.email,
      organizationName: invitation.organization_name 
    });
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ message: 'Failed to verify invitation' }, { status: 500 });
  } finally {
    client.release();
  }
}
