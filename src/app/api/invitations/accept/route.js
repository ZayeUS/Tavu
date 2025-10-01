import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { authAdmin } from '@/lib/firebase-admin';
import { render } from '@react-email/render';
import WelcomeEmail from '@/emails/WelcomeEmail';
import { transporter } from '@/lib/email';

// Helper function to manage transactions
async function withTransaction(dbClient, callback) {
  try {
    await dbClient.query('BEGIN');
    const result = await callback(dbClient);
    await dbClient.query('COMMIT');
    return result;
  } catch (error) {
    await dbClient.query('ROLLBACK');
    throw error;
  } finally {
    dbClient.release();
  }
}

export async function POST(req) {
  const { token, fullName, password } = await req.json();

  if (!token || !fullName || !password) {
    return NextResponse.json({ message: 'Missing required fields' }, { status: 400 });
  }

  const client = await pool.connect();
  let firebaseUid = null;

  try {
    const result = await withTransaction(client, async (txClient) => {
      // 1. Verify invitation and get details
      const inviteResult = await txClient.query(
        'SELECT email, organization_id, role, expires_at FROM invitations WHERE token = $1 FOR UPDATE',
        [token]
      );

      if (inviteResult.rows.length === 0) {
        const error = new Error('Invalid or expired invitation token.');
        error.statusCode = 404;
        throw error;
      }

      const { email, organization_id, role, expires_at } = inviteResult.rows[0];

      if (new Date(expires_at) < new Date()) {
        await txClient.query('DELETE FROM invitations WHERE token = $1', [token]);
        const error = new Error('Invitation has expired.');
        error.statusCode = 410; // Gone
        throw error;
      }

      // 2. Create Firebase user
      try {
        const userRecord = await authAdmin.createUser({
          email,
          password,
          displayName: fullName,
        });
        firebaseUid = userRecord.uid;
      } catch (authError) {
        if (authError.code === 'auth/email-already-exists') {
          const error = new Error('A user with this email address already exists.');
          error.statusCode = 409;
          throw error;
        }
        throw authError; // For other auth errors
      }

      // 3. Create user in your database (without organization_id)
      await txClient.query(
        'INSERT INTO users (id, email, full_name, onboarding_completed) VALUES ($1, $2, $3, TRUE)',
        [firebaseUid, email, fullName]
      );

      // 4. Add user to organization_members table
      await txClient.query(
        'INSERT INTO organization_members (user_id, organization_id, role) VALUES ($1, $2, $3)',
        [firebaseUid, organization_id, role]
      );

      // 5. Add user to general chat if it's a business workspace
      const orgTypeResult = await txClient.query(
        'SELECT type FROM organizations WHERE id = $1',
        [organization_id]
      );
      
      if (orgTypeResult.rows.length > 0 && orgTypeResult.rows[0].type === 'business') {
        // Find the general chat for this organization (look for workspace name pattern)
        const generalChatResult = await txClient.query(
          'SELECT id FROM groups WHERE created_by IN (SELECT user_id FROM organization_members WHERE organization_id = $1) AND name LIKE $2',
          [organization_id, '%-%']
        );
        
        if (generalChatResult.rows.length > 0) {
          const generalChatId = generalChatResult.rows[0].id;
          // Add the new member to the general chat
          await txClient.query(
            'INSERT INTO group_members (group_id, user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
            [generalChatId, firebaseUid]
          );
        }
      }

      // 6. Delete invitation
      await txClient.query('DELETE FROM invitations WHERE token = $1', [token]);

      return { message: 'Invitation accepted successfully', email, fullName };
    });

    // Send welcome email (outside the transaction)
    try {
      const userEmailHtml = await render(<WelcomeEmail fullName={result.fullName} />);
      await transporter.sendMail({
        from: `"Tavu AI" <${process.env.SMTP2GO_EMAIL}>`,
        to: result.email,
        subject: 'Welcome to Tavu AI!',
        html: userEmailHtml,
      });
    } catch (emailError) {
      console.error('Welcome Email Sending Error:', emailError);
      // Non-critical error, so we just log it.
    }

    return NextResponse.json({ message: 'Invitation accepted successfully' }, { status: 200 });

  } catch (error) {
    console.error('Accept Invitation Error:', error);

    if (firebaseUid) {
      try {
        await authAdmin.deleteUser(firebaseUid);
      } catch (cleanupError) {
        console.error(`Failed to clean up Firebase user ${firebaseUid}:`, cleanupError);
      }
    }
    
    const statusCode = error.statusCode || 500;
    const message = error.statusCode ? error.message : 'Failed to accept invitation.';
    return NextResponse.json({ message }, { status: statusCode });
  }
}
