import { NextResponse } from 'next/server';
import { transporter } from '@/lib/email';
import { render } from '@react-email/render';
import { ContactEmail } from '@/emails/ContactEmail';

export async function POST(req) {
  try {
    const { email, message } = await req.json();

    if (!email || !message || !email.trim() || !message.trim()) {
      return NextResponse.json({ message: 'Email and message are required' }, { status: 400 });
    }

    if (!email.includes('@')) {
      return NextResponse.json({ message: 'Please enter a valid email address' }, { status: 400 });
    }

    // Render the email template
    const emailHtml = await render(
      <ContactEmail 
        userEmail={email.trim()}
        message={message.trim()}
      />
    );

    // Send the contact email to ujj.code@gmail.com
    await transporter.sendMail({
      from: `"Tavu AI Contact" <${process.env.SMTP2GO_EMAIL}>`,
      to: 'ujj.code@gmail.com',
      subject: `Contact Form Message from ${email.trim()}`,
      html: emailHtml,
    });

    return NextResponse.json({ message: 'Message sent successfully' }, { status: 200 });

  } catch (error) {
    console.error('Error sending contact message:', error);
    return NextResponse.json({ message: 'Failed to send message' }, { status: 500 });
  }
}
