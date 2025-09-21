import { NextResponse } from 'next/server';
import OpenAI from 'openai';

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(request) {
  try {
    const { message, fromLanguage, toLanguages } = await request.json();

    console.log('Translation API called with:', { message, fromLanguage, toLanguages });

    if (!message || !fromLanguage || !toLanguages || !Array.isArray(toLanguages)) {
      console.error('Invalid request parameters:', { message, fromLanguage, toLanguages });
      return NextResponse.json(
        { error: 'Message, fromLanguage, and toLanguages array are required' },
        { status: 400 }
      );
    }

    // If no translation needed (same language or empty array)
    if (toLanguages.length === 0 || toLanguages.every(lang => lang === fromLanguage)) {
      console.log('No translation needed - same language or empty array');
      return NextResponse.json({
        success: true,
        translations: {}
      });
    }

    const translations = {};

    // Create translation requests for each target language
    const translationPromises = toLanguages
      .filter(lang => lang !== fromLanguage) // Don't translate to same language
      .map(async (targetLanguage) => {
        try {
          const response = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [
              {
                role: "system",
                content: `You are a professional translator. Translate the following message from ${fromLanguage} to ${targetLanguage}. 
                
                Rules:
                - Maintain the original tone and context
                - Keep names, places, and proper nouns unchanged
                - If the message contains emojis, keep them
                - Return only the translated text, no explanations
                - If the message is already in the target language, return it unchanged`
              },
              {
                role: "user",
                content: message
              }
            ],
            max_tokens: 500,
            temperature: 0.3
          });

          const translatedText = response.choices[0]?.message?.content?.trim();
          return { language: targetLanguage, translation: translatedText };
        } catch (error) {
          console.error(`Translation error for ${targetLanguage}:`, error);
          return { language: targetLanguage, translation: message }; // Fallback to original
        }
      });

    // Wait for all translations to complete
    const results = await Promise.all(translationPromises);
    
    // Build translations object
    results.forEach(({ language, translation }) => {
      translations[language] = translation;
    });

    console.log('Translation completed:', translations);

    return NextResponse.json({
      success: true,
      translations: translations
    });

  } catch (error) {
    console.error('Translation API error:', error);
    return NextResponse.json(
      { error: 'Translation failed' },
      { status: 500 }
    );
  }
}
