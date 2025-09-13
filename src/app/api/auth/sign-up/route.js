import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { Resend } from 'next/dist/compiled/@next/react-dev-overlay/dist/client/components/react-dev-overlay/internal/helpers/hydration-error-info';
import { render } from '@react-email/render';
import WelcomeEmail from '@/emails/WelcomeEmail';

const resend = new Resend(process.env.RESEND_API_KEY);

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
  const { uid, email, organizationName } = await req.json();

  if (!uid || !email || !organizationName) {
    return NextResponse.json({ message: 'Missing required fields' }, { status: 400 });
  }

  const client = await pool.connect();

  try {
    await withTransaction(client, async (txClient) => {
      // 1. Insert into organizations table
      const orgQuery = 'INSERT INTO organizations (name) VALUES ($1) RETURNING id';
      const orgResult = await txClient.query(orgQuery, [organizationName]);
      const organizationId = orgResult.rows[0].id;

      // 2. Insert into users table
      const userQuery = 'INSERT INTO users (id, email, organization_id, role) VALUES ($1, $2, $3, $4)';
      await txClient.query(userQuery, [uid, email, organizationId, 'admin']);
    });
    
    // Send welcome email (outside the transaction)
    try {
        const emailHtml = render(<WelcomeEmail fullName={"there"} />);
        await resend.emails.send({
            from: 'onboarding@resend.dev',
            to: 'ujj.code@gmail.com',
            subject: 'Welcome to Template!',
            html: emailHtml,
        });
    } catch (emailError) {
        console.error('Resend Error:', emailError);
        // Non-critical error, so we just log it.
    }

    return NextResponse.json({ message: 'User and organization created successfully' }, { status: 201 });
  } catch (error) {
    console.error('Transaction Error:', error);
    // Check for unique constraint violation for organization name
    if (error.code === '23505' && error.constraint === 'organizations_name_unique') {
        return NextResponse.json({ message: 'An organization with this name already exists.' }, { status: 409 });
    }
    return NextResponse.json({ message: 'Failed to create user and organization' }, { status: 500 });
  }
}
