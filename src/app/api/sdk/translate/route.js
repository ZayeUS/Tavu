import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import { batchTranslateWithCulturalContext } from '@/lib/enhanced-translation';

export async function POST(request) {
  try {
    // Get the authorization header
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { error: 'Unauthorized - No valid token provided' },
        { status: 401 }
      );
    }

    // Extract the JWT token
    const token = authHeader.split('Bearer ')[1];
    
    // Check if SDK_JWT_SECRET is configured
    const sdkJwtSecret = process.env.SDK_JWT_SECRET;
    if (!sdkJwtSecret) {
      console.error('SDK_JWT_SECRET environment variable is not set');
      return NextResponse.json(
        { error: 'Server configuration error' },
        { status: 500 }
      );
    }

    // Verify the JWT token
    let decodedToken;
    try {
      decodedToken = jwt.verify(token, sdkJwtSecret, {
        issuer: 'tavu-sdk',
        audience: 'tavu-website-translator'
      });
    } catch (jwtError) {
      console.error('JWT verification failed:', jwtError);
      return NextResponse.json(
        { error: 'Invalid or expired token' },
        { status: 401 }
      );
    }

    // Extract userId from token
    const userId = decodedToken.userId;
    if (!userId) {
      return NextResponse.json(
        { error: 'Invalid token payload' },
        { status: 401 }
      );
    }

    // Parse request body
    const body = await request.json();
    const { texts, targetLanguage } = body;

    // Validate request body
    if (!texts || !Array.isArray(texts) || texts.length === 0) {
      return NextResponse.json(
        { error: 'Invalid request: texts array is required' },
        { status: 400 }
      );
    }

    if (!targetLanguage || typeof targetLanguage !== 'string') {
      return NextResponse.json(
        { error: 'Invalid request: targetLanguage is required' },
        { status: 400 }
      );
    }

    // Limit the number of texts to prevent abuse (OpenAI can handle much more)
    const maxTexts = 1000; // Much higher limit since OpenAI models have large context windows
    if (texts.length > maxTexts) {
      return NextResponse.json(
        { error: `Too many texts. Maximum ${maxTexts} texts allowed per request.` },
        { status: 400 }
      );
    }

    // Filter out empty texts and limit text length
    const validTexts = texts
      .filter(text => text && typeof text === 'string' && text.trim().length > 0)
      .map(text => text.trim())
      .filter(text => text.length <= 1000); // Limit individual text length

    if (validTexts.length === 0) {
      return NextResponse.json(
        { error: 'No valid texts to translate' },
        { status: 400 }
      );
    }

    // Perform batch translation with cultural context
    const translations = await batchTranslateWithCulturalContext({
      texts: validTexts,
      fromLanguage: 'auto', // Auto-detect source language
      toLanguage: targetLanguage,
      context: 'general',
      tone: 'neutral'
    });

    // Format response
    const response = {
      translations: translations.map(t => t.translation),
      originalTexts: translations.map(t => t.original),
      targetLanguage,
      userId, // Include userId for debugging/logging purposes
      timestamp: new Date().toISOString()
    };

    return NextResponse.json(response);

  } catch (error) {
    console.error('SDK translation error:', error);
    
    // Handle specific error types
    if (error.name === 'JsonWebTokenError') {
      return NextResponse.json(
        { error: 'Invalid token' },
        { status: 401 }
      );
    }
    
    if (error.name === 'TokenExpiredError') {
      return NextResponse.json(
        { error: 'Token has expired' },
        { status: 401 }
      );
    }
    
    // Handle translation errors
    if (error.message && error.message.includes('translation')) {
      return NextResponse.json(
        { error: 'Translation service temporarily unavailable' },
        { status: 503 }
      );
    }
    
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
