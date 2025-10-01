import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { authAdmin as auth } from '@/lib/firebase-admin';

async function verifyAdmin(req) {
  const authHeader = req.headers.get('authorization');
  if (!authHeader?.startsWith('Bearer ')) {
    return { error: 'Unauthorized', status: 401 };
  }
  const token = authHeader.substring(7);
  try {
    const decodedToken = await auth.verifyIdToken(token);
    const uid = decodedToken.uid;
    const client = await pool.connect();
    // Get user's role in the active workspace
    const result = await client.query(`
      SELECT om.role, om.organization_id 
      FROM organization_members om 
      WHERE om.user_id = $1
    `, [uid]);
    client.release();
    
    if (result.rows.length === 0) {
      return { error: 'User not found in any workspace', status: 404 };
    }
    
    // For now, check if user is admin in any workspace
    // In the future, we might want to check specific workspace
    const adminWorkspace = result.rows.find(row => row.role === 'admin');
    if (!adminWorkspace) {
      return { error: 'Forbidden', status: 403 };
    }
    
    return { uid, organizationId: adminWorkspace.organization_id };
  } catch (error) {
    console.error('Error verifying token:', error);
    if (error.code && error.code.startsWith('auth/')) {
        switch (error.code) {
            case 'auth/id-token-expired':
                return { error: 'Token expired. Please sign in again.', status: 401 };
            case 'auth/id-token-revoked':
                return { error: 'Token has been revoked. Please sign in again.', status: 401 };
            case 'auth/invalid-id-token':
                return { error: 'Invalid token.', status: 401 };
            default:
                return { error: 'Authentication error.', status: 401 };
        }
    }
    return { error: 'Unauthorized', status: 401 };
  }
}

export async function GET(req) {
  const { error, status, organizationId } = await verifyAdmin(req);
  if (error) {
    return NextResponse.json({ message: error }, { status });
  }

  try {
    const client = await pool.connect();
    const result = await client.query('SELECT * FROM invitations WHERE organization_id = $1 AND expires_at > NOW()', [organizationId]);
    client.release();
    return NextResponse.json(result.rows);
  } catch (err) {
    console.error('API Error:', err);
    return NextResponse.json({ message: 'Failed to fetch invitations' }, { status: 500 });
  }
}

export async function POST(req) {
    const { error, status } = await verifyAdmin(req);
    if (error) {
      return NextResponse.json({ message: error }, { status });
    }
  
    const { invitationId } = await req.json();
  
    // This is a placeholder for the email sending logic
  
    return NextResponse.json({ message: 'Invitation resent successfully' });
  }
  
  export async function DELETE(req) {
    const { error, status, organizationId } = await verifyAdmin(req);
    if (error) {
      return NextResponse.json({ message: error }, { status });
    }
  
    const { invitationId } = await req.json();
  
    try {
      const client = await pool.connect();
      const result = await client.query('DELETE FROM invitations WHERE id = $1 AND organization_id = $2', [invitationId, organizationId]);
      client.release();
  
      if (result.rowCount === 0) {
        return NextResponse.json({ message: 'Invitation not found or you do not have permission to delete it.' }, { status: 404 });
      }
  
      return NextResponse.json({ message: 'Invitation canceled successfully' });
    } catch (err) {
      console.error('API Error:', err);
      return NextResponse.json({ message: 'Failed to cancel invitation' }, { status: 500 });
    }
  }
