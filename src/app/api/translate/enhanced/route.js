import { NextResponse } from 'next/server';
import { 
  translateWithCulturalContext, 
  detectCulturalExpressions, 
  getTranslationQualityScore 
} from '@/lib/enhanced-translation';

export async function POST(request) {
  try {
    const { 
      message, 
      fromLanguage, 
      toLanguages, 
      context = 'general',
      tone = 'neutral',
      includeAnalysis = false,
      includeQualityScore = false
    } = await request.json();

    // Validate input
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
        translations: {},
        analysis: includeAnalysis ? await detectCulturalExpressions(message, fromLanguage) : null
      });
    }

    const translations = {};
    const analysis = includeAnalysis ? await detectCulturalExpressions(message, fromLanguage) : null;
    const qualityScores = {};

    // Create translation requests for each target language
    const translationPromises = toLanguages
      .filter(lang => lang !== fromLanguage) // Don't translate to same language
      .map(async (targetLanguage) => {
        try {
          const translation = await translateWithCulturalContext({
            text: message,
            fromLanguage,
            toLanguage: targetLanguage,
            context,
            tone
          });

          // Get quality score if requested
          let qualityScore = null;
          if (includeQualityScore) {
            qualityScore = await getTranslationQualityScore(
              message, 
              translation, 
              fromLanguage, 
              targetLanguage
            );
          }

          return { 
            language: targetLanguage, 
            translation,
            qualityScore
          };
        } catch (error) {
          console.error(`Translation error for ${targetLanguage}:`, error);
          return { 
            language: targetLanguage, 
            translation: message, // Fallback to original
            qualityScore: null
          };
        }
      });

    // Wait for all translations to complete
    const results = await Promise.all(translationPromises);
    
    // Build response object
    results.forEach(({ language, translation, qualityScore }) => {
      translations[language] = translation;
      if (qualityScore) {
        qualityScores[language] = qualityScore;
      }
    });

    const response = {
      success: true,
      translations,
      metadata: {
        fromLanguage,
        toLanguages: toLanguages.filter(lang => lang !== fromLanguage),
        context,
        tone,
        timestamp: new Date().toISOString()
      }
    };

    // Add analysis if requested
    if (includeAnalysis && analysis) {
      response.analysis = analysis;
    }

    // Add quality scores if requested
    if (includeQualityScore && Object.keys(qualityScores).length > 0) {
      response.qualityScores = qualityScores;
    }

    return NextResponse.json(response);

  } catch (error) {
    console.error('Enhanced translation API error:', error);
    return NextResponse.json(
      { error: 'Enhanced translation failed' },
      { status: 500 }
    );
  }
}

// GET endpoint for translation analysis
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const text = searchParams.get('text');
    const language = searchParams.get('language') || 'en';

    if (!text) {
      return NextResponse.json(
        { error: 'Text parameter is required' },
        { status: 400 }
      );
    }

    const analysis = await detectCulturalExpressions(text, language);

    return NextResponse.json({
      success: true,
      analysis,
      metadata: {
        text: text.substring(0, 100) + (text.length > 100 ? '...' : ''),
        language,
        timestamp: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('Translation analysis error:', error);
    return NextResponse.json(
      { error: 'Translation analysis failed' },
      { status: 500 }
    );
  }
}
