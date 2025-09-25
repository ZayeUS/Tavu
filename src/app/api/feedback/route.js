import { NextResponse } from 'next/server';
import { authAdmin } from '@/lib/firebase-admin';
import { transporter } from '@/lib/email';
import { render } from '@react-email/render';
import { FeedbackEmail } from '@/emails/FeedbackEmail';

export async function POST(req) {
  try {
    const { feedback } = await req.json();

    if (!feedback || !feedback.trim()) {
      return NextResponse.json({ message: 'Feedback is required' }, { status: 400 });
    }

    // Get the authorization header
    const authHeader = req.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.split('Bearer ')[1];
    
    // Verify the Firebase token
    const decodedToken = await authAdmin.verifyIdToken(token);
    const uid = decodedToken.uid;
    const userEmail = decodedToken.email;
    const userName = decodedToken.name || userEmail.split('@')[0];

    // Render the email template
    const emailHtml = await render(
      <FeedbackEmail 
        userEmail={userEmail}
        userName={userName}
        feedback={feedback.trim()}
      />
    );

    // Send the feedback email to ujj.code@gmail.com
    await transporter.sendMail({
      from: `"Tavu AI Feedback" <${process.env.SMTP2GO_EMAIL}>`,
      to: 'ujj.code@gmail.com',
      subject: `MVP Feedback from ${userName} (${userEmail})`,
      html: emailHtml,
    });

    return NextResponse.json({ message: 'Feedback submitted successfully' }, { status: 200 });

  } catch (error) {
    console.error('Error submitting feedback:', error);
    
    // Handle specific Firebase auth errors
    if (error.code === 'auth/invalid-token') {
      return NextResponse.json({ message: 'Invalid authentication token' }, { status: 401 });
    }
    
    return NextResponse.json({ message: 'Failed to submit feedback' }, { status: 500 });
  }
}
