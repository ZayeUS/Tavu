import nodemailer from 'nodemailer';

const smtpConfig = {
  host: 'smtp.smtp2go.com',
  port: 2525, // Or 80, 25, 587, 8025
  secure: false, // Use 'true' if you're using port 465 with SSL
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
};

export const transporter = nodemailer.createTransport(smtpConfig);
