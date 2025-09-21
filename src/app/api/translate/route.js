import { NextResponse } from 'next/server';
import OpenAI from 'openai';

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(request) {
  try {
    const { message, fromLanguage, toLanguages } = await request.json();


    if (!message || !fromLanguage || !toLanguages || !Array.isArray(toLanguages)) {
      return NextResponse.json(
        { error: 'Message, fromLanguage, and toLanguages array are required' },
        { status: 400 }
      );
    }

    // If no translation needed (same language or empty array)
    if (toLanguages.length === 0 || toLanguages.every(lang => lang === fromLanguage)) {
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
                content: `You are an expert translator specializing in cultural nuance and local dialects. Your task is to translate the following text from ${fromLanguage} to ${targetLanguage}.

CRITICAL INSTRUCTIONS:
- If you detect any idioms, slang, metaphors, or cultural expressions, do NOT translate them literally
- Instead, provide the closest local equivalent that captures the original meaning, tone, and cultural context
- Preserve the emotional impact and intent of the original message
- Maintain the conversational style and personality of the speaker
- Keep names, places, and proper nouns unchanged
- Preserve emojis and their contextual meaning
- If the message is already in the target language, return it unchanged
- Return ONLY the translated text, no explanations or notes

Examples of good cultural translation:
- "It's raining cats and dogs" → "Il pleut des cordes" (French) or "Está lloviendo a cántaros" (Spanish)
- "Break a leg" → "Merde" (French) or "¡Mucha mierda!" (Spanish)
- "That's cool" → "C'est stylé" (French) or "Está genial" (Spanish)

Remember: You are not just translating words, you are translating meaning and cultural context.`
              },
              {
                role: "user",
                content: message
              }
            ],
            max_tokens: 500,
            temperature: 0.2
          });

          const translatedText = response.choices[0]?.message?.content?.trim();
          return { language: targetLanguage, translation: translatedText };
        } catch (error) {
          return { language: targetLanguage, translation: message }; // Fallback to original
        }
      });

    // Wait for all translations to complete
    const results = await Promise.all(translationPromises);
    
    // Build translations object
    results.forEach(({ language, translation }) => {
      translations[language] = translation;
    });


    return NextResponse.json({
      success: true,
      translations: translations
    });

  } catch (error) {
    return NextResponse.json(
      { error: 'Translation failed' },
      { status: 500 }
    );
  }
}
