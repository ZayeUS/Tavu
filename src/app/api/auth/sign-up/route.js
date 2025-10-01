import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { render } from '@react-email/render';
import WelcomeEmail from '@/emails/WelcomeEmail';
import NewUserAdminNotificationEmail from '@/emails/NewUserAdminNotificationEmail';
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
  const { uid, email, accountType = 'personal' } = await req.json();

  if (!uid || !email) {
    return NextResponse.json({ message: 'Missing required fields' }, { status: 400 });
  }

  const client = await pool.connect();

  try {
    const organizationName = accountType === 'business' 
      ? `${email.split('@')[0]}'s Business` 
      : `${email.split('@')[0]}'s Personal`;
    
    await withTransaction(client, async (txClient) => {
      const orgQuery = 'INSERT INTO organizations (name, type) VALUES ($1, $2) RETURNING id';
      const orgResult = await txClient.query(orgQuery, [organizationName, accountType]);
      const organizationId = orgResult.rows[0].id;

      const userQuery = 'INSERT INTO users (id, email) VALUES ($1, $2)';
      await txClient.query(userQuery, [uid, email]);

      // Add user to organization as admin
      const memberQuery = 'INSERT INTO organization_members (user_id, organization_id, role) VALUES ($1, $2, $3)';
      await txClient.query(memberQuery, [uid, organizationId, 'admin']);
    });
    
    // After successful creation, fetch the full user profile to return
    const profileQuery = `
      SELECT u.id, u.email, u.full_name, u.onboarding_completed, u.profile_url, u.preferred_language, om.role, o.plan, o.name AS organization_name, o.type AS organization_type, o.id AS organization_id
      FROM users u
      LEFT JOIN organization_members om ON u.id = om.user_id
      LEFT JOIN organizations o ON om.organization_id = o.id
      WHERE u.id = $1
    `;
    const profileResult = await client.query(profileQuery, [uid]);
    const userProfile = profileResult.rows[0];

    // Send emails (outside the transaction)
    try {
      // 1. Send welcome email to the user
      const userEmailHtml = await render(<WelcomeEmail fullName={email.split('@')[0]} />);
      await transporter.sendMail({
        from: `"Tavu AI" <${process.env.SMTP2GO_EMAIL}>`,
        to: email,
        subject: 'Welcome to Tavu AI!',
        html: userEmailHtml,
      });

      // 2. Send notification email to admin
      const adminEmailHtml = await render(
        <NewUserAdminNotificationEmail
          email={email}
          organizationName={organizationName}
          uid={uid}
        />
      );
      await transporter.sendMail({
        from: `"Tavu AI Notifier" <${process.env.SMTP2GO_EMAIL}>`,
        to: 'ujj.code@gmail.com',
        subject: 'New User Sign-Up',
        html: adminEmailHtml,
      });

    } catch (emailError) {
        console.error('Email Sending Error:', emailError);
        // Non-critical error, so we just log it.
    }

    return NextResponse.json(userProfile, { status: 201 });
  } catch (error) {
    console.error('Transaction Error:', error);
    if (error.code === '23505') {
        if (error.constraint === 'organizations_name_unique') {
            return NextResponse.json({ message: 'An organization with this name already exists.' }, { status: 409 });
        }
        if (error.constraint === 'users_email_key') {
            return NextResponse.json({ message: 'A user with this email already exists.' }, { status: 409 });
        }
    }
    return NextResponse.json({ message: 'Failed to create user and organization' }, { status: 500 });
  }
}
