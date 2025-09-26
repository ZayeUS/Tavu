import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import { authAdmin } from '@/lib/firebase-admin';

export async function GET(request) {
  try {
    // Get the authorization header
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { error: 'Unauthorized - No valid token provided' },
        { status: 401 }
      );
    }

    // Extract the Firebase ID token
    const idToken = authHeader.split('Bearer ')[1];
    
    // Verify the Firebase ID token
    const decodedToken = await authAdmin.verifyIdToken(idToken);
    const userId = decodedToken.uid;

    // Check if SDK_JWT_SECRET is configured
    const sdkJwtSecret = process.env.SDK_JWT_SECRET;
    if (!sdkJwtSecret) {
      console.error('SDK_JWT_SECRET environment variable is not set');
      return NextResponse.json(
        { error: 'Server configuration error' },
        { status: 500 }
      );
    }

    // Generate a long-lived JWT for the SDK
    const sdkToken = jwt.sign(
      { 
        userId: userId,
        type: 'sdk',
        iat: Math.floor(Date.now() / 1000)
      },
      sdkJwtSecret,
      { 
        expiresIn: '1y', // Long-lived token (1 year)
        issuer: 'tavu-sdk',
        audience: 'tavu-website-translator'
      }
    );

    return NextResponse.json({ 
      token: sdkToken,
      expiresIn: '1y'
    });

  } catch (error) {
    console.error('Error generating SDK token:', error);
    
    if (error.code === 'auth/invalid-token') {
      return NextResponse.json(
        { error: 'Invalid authentication token' },
        { status: 401 }
      );
    }
    
    return NextResponse.json(
      { error: 'Failed to generate SDK token' },
      { status: 500 }
    );
  }
}
