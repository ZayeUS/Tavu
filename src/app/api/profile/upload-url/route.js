import { NextResponse } from 'next/server';
import { authAdmin } from '@/lib/firebase-admin';
import { s3Client } from '@/lib/s3';
import { PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { v4 as uuidv4 } from 'uuid';

export async function POST(req) {
  try {
    const token = req.headers.get('authorization')?.split('Bearer ')[1];
    if (!token) {
      return NextResponse.json({ message: 'Authentication required' }, { status: 401 });
    }

    let decodedToken;
    try {
      decodedToken = await authAdmin.verifyIdToken(token);
    } catch (error) {
      console.error('API Error:', error);
      if (error.code && error.code.startsWith('auth/')) {
          switch (error.code) {
              case 'auth/id-token-expired':
                  return NextResponse.json({ message: 'Token expired. Please sign in again.' }, { status: 401 });
              case 'auth/id-token-revoked':
                  return NextResponse.json({ message: 'Token has been revoked. Please sign in again.' }, { status: 401 });
              case 'auth/invalid-id-token':
                  return NextResponse.json({ message: 'Invalid token.' }, { status: 401 });
              default:
                  return NextResponse.json({ message: 'Authentication error.' }, { status: 401 });
          }
      }
      return NextResponse.json({ message: 'Invalid token' }, { status: 403 });
    }

    const { fileType } = await req.json();
    if (!fileType) {
      return NextResponse.json({ message: 'fileType is required' }, { status: 400 });
    }

    const userId = decodedToken.uid;
    const uniqueId = uuidv4();
    const fileExtension = fileType.split('/')[1];
    const key = `avatars/${userId}/${uniqueId}.${fileExtension}`;

    const command = new PutObjectCommand({
      Bucket: process.env.S3_BUCKET_NAME,
      Key: key,
      ContentType: fileType,
    });

    const url = await getSignedUrl(s3Client, command, { expiresIn: 3600 });

    return NextResponse.json({ url, key }, { status: 200 });
  } catch (error) {
    console.error('Error generating presigned URL:', error);
    return NextResponse.json({ message: 'Failed to generate presigned URL' }, { status: 500 });
  }
}
