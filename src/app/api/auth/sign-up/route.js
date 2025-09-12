import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { Resend } from 'resend';
import { render } from '@react-email/render';
import WelcomeEmail from '@/emails/WelcomeEmail';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(req) {
  const { uid, email, organizationName, fullName } = await req.json();

  if (!uid || !email || !organizationName || !fullName) {
    return NextResponse.json({ message: 'Missing required fields' }, { status: 400 });
  }

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Insert into organizations table
    const orgQuery = 'INSERT INTO organizations (name) VALUES ($1) RETURNING id';
    const orgResult = await client.query(orgQuery, [organizationName]);
    const organizationId = orgResult.rows[0].id;

    // Insert into users table
    const userQuery = 'INSERT INTO users (id, email, organization_id, role, full_name) VALUES ($1, $2, $3, $4, $5)';
    await client.query(userQuery, [uid, email, organizationId, 'admin', fullName]);

    await client.query('COMMIT');
    
    // Send welcome email
    try {
        const emailHtml = render(<WelcomeEmail fullName={fullName} />);
        await resend.emails.send({
            from: 'onboarding@resend.dev',
            to: 'ujj.code@gmail.com',
            subject: 'Welcome to Template!',
            html: emailHtml,
        });
    } catch (emailError) {
        console.error('Resend Error:', emailError);
        // We don't want to fail the whole request if the email fails,
        // so we'll just log the error and continue.
    }

    return NextResponse.json({ message: 'User and organization created successfully' }, { status: 201 });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Transaction Error:', error);
    return NextResponse.json({ message: 'Failed to create user and organization' }, { status: 500 });
  } finally {
    client.release();
  }
}
