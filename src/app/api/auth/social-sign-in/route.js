import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { render } from '@react-email/render';
import WelcomeEmail from '@/emails/WelcomeEmail';
import { transporter } from '@/lib/email';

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
  const { uid, email, fullName } = await req.json();

  if (!uid || !email) {
    return NextResponse.json({ message: 'Missing required fields' }, { status: 400 });
  }

  const client = await pool.connect();

  try {
    const userResult = await client.query('SELECT id FROM users WHERE id = $1', [uid]);

    if (userResult.rows.length > 0) {
      client.release();
      return NextResponse.json({ message: 'User already configured' }, { status: 200 });
    }

    await withTransaction(client, async (txClient) => {
      // All users get a personal workspace by default
      const orgName = fullName ? `${fullName}'s Personal` : `${email.split('@')[0]}'s Personal`;
      const orgQuery = 'INSERT INTO organizations (name, type) VALUES ($1, $2) RETURNING id';
      const orgResult = await txClient.query(orgQuery, [orgName, 'personal']);
      const organizationId = orgResult.rows[0].id;

      const userQuery = 'INSERT INTO users (id, email, full_name, onboarding_completed) VALUES ($1, $2, $3, $4)';
      await txClient.query(userQuery, [uid, email, fullName, true]);

      // Add user to organization as admin
      const memberQuery = 'INSERT INTO organization_members (user_id, organization_id, role) VALUES ($1, $2, $3)';
      await txClient.query(memberQuery, [uid, organizationId, 'admin']);
    });

    // Send welcome email (outside the transaction)
    try {
      const displayName = fullName || email.split('@')[0];
      const userEmailHtml = await render(<WelcomeEmail fullName={displayName} />);
      await transporter.sendMail({
        from: `"Tavu AI" <${process.env.SMTP2GO_EMAIL}>`,
        to: email,
        subject: 'Welcome to Tavu AI!',
        html: userEmailHtml,
      });
    } catch (emailError) {
      console.error('Welcome Email Sending Error:', emailError);
      // Non-critical error, so we just log it.
    }

    return NextResponse.json({ message: 'User and organization created successfully' }, { status: 201 });
  } catch (error) {
    console.error('Social Sign-In Error:', error);
    if (error.code === '23505' && error.constraint === 'organizations_name_unique') {
        return NextResponse.json({ message: 'An organization with this name already exists.' }, { status: 409 });
    }
    return NextResponse.json({ message: 'Failed to set up user account' }, { status: 500 });
  }
}
