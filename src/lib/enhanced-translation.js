/**
 * Enhanced translation utilities with smart prompt engineering
 * Provides cultural-aware translation with idiom and slang handling
 */

import OpenAI from 'openai';

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

/**
 * Enhanced translation with cultural context awareness
 */
export async function translateWithCulturalContext({
  text,
  fromLanguage,
  toLanguage,
  context = 'general',
  tone = 'neutral',
  includeExplanation = false
}) {
  try {
    const systemPrompt = buildCulturalTranslationPrompt(fromLanguage, toLanguage, context, tone);
    
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: systemPrompt
        },
        {
          role: "user",
          content: text
        }
      ],
      max_tokens: 500,
      temperature: 0.2
    });

    const translatedText = response.choices[0]?.message?.content?.trim();
    
    if (includeExplanation) {
      // Get explanation for the translation choices
      const explanation = await getTranslationExplanation(text, translatedText, fromLanguage, toLanguage);
      return {
        translation: translatedText,
        explanation: explanation
      };
    }

    return translatedText;
  } catch (error) {
    console.error('Enhanced translation error:', error);
    return text; // Fallback to original text
  }
}

/**
 * Build cultural translation prompt based on context and tone
 */
function buildCulturalTranslationPrompt(fromLanguage, toLanguage, context, tone) {
  const basePrompt = `You are an expert translator specializing in cultural nuance and local dialects. Your task is to translate the following text from ${fromLanguage} to ${toLanguage}.

CRITICAL INSTRUCTIONS:
- Translate EVERY word accurately - do not skip or ignore any text
- If you detect any idioms, slang, metaphors, or cultural expressions, do NOT translate them literally
- Instead, provide the closest local equivalent that captures the original meaning, tone, and cultural context
- Preserve the emotional impact and intent of the original message
- Maintain the conversational style and personality of the speaker
- Keep names, places, and proper nouns unchanged
- Preserve emojis and their contextual meaning
- If the message is already in the target language, return it unchanged
- Pay special attention to call-to-action phrases like "Ready to Connect", "Get Started", "Learn More" - translate these completely
- Translate button text, headings, and UI elements fully and accurately
- Return ONLY the translated text, no explanations or notes`;

  // Add context-specific instructions
  const contextInstructions = getContextInstructions(context);
  
  // Add tone-specific instructions
  const toneInstructions = getToneInstructions(tone);
  
  // Add examples
  const examples = getTranslationExamples(fromLanguage, toLanguage);

  return `${basePrompt}

${contextInstructions}

${toneInstructions}

${examples}

Remember: You are not just translating words, you are translating meaning and cultural context.`;
}

/**
 * Get context-specific translation instructions
 */
function getContextInstructions(context) {
  const contextMap = {
    'business': `
BUSINESS CONTEXT:
- Use formal, professional language appropriate for business communication
- Maintain professional tone and respect cultural business etiquette
- Translate business terms accurately while considering local business culture
- Preserve the formality level of the original message`,

    'casual': `
CASUAL CONTEXT:
- Use informal, conversational language
- Preserve slang, colloquialisms, and casual expressions
- Maintain the relaxed, friendly tone
- Use appropriate local casual expressions`,

    'academic': `
ACADEMIC CONTEXT:
- Use precise, scholarly language
- Maintain academic tone and formality
- Preserve technical terms and academic expressions
- Ensure clarity and precision in translation`,

    'technical': `
TECHNICAL CONTEXT:
- Use precise technical terminology
- Maintain technical accuracy
- Preserve technical terms and jargon
- Ensure clarity for technical audience`,

    'general': `
GENERAL CONTEXT:
- Use natural, everyday language appropriate for website content
- Maintain the original tone and style
- Preserve the message's intent and personality
- Use appropriate local expressions
- For website content: translate all headings, buttons, navigation items, and call-to-action text completely
- Ensure marketing copy, product descriptions, and feature lists are fully translated
- Pay attention to incomplete phrases and translate them as complete thoughts`
  };

  return contextMap[context] || contextMap['general'];
}

/**
 * Get tone-specific translation instructions
 */
function getToneInstructions(tone) {
  const toneMap = {
    'formal': `
FORMAL TONE:
- Use respectful, formal language
- Maintain proper etiquette and politeness
- Use appropriate honorifics and formal expressions
- Preserve the respectful nature of the message`,

    'informal': `
INFORMAL TONE:
- Use casual, friendly language
- Maintain the relaxed, approachable tone
- Use appropriate informal expressions
- Preserve the casual nature of the message`,

    'friendly': `
FRIENDLY TONE:
- Use warm, welcoming language
- Maintain the positive, encouraging tone
- Use appropriate friendly expressions
- Preserve the supportive nature of the message`,

    'neutral': `
NEUTRAL TONE:
- Use balanced, objective language
- Maintain the original tone level
- Use appropriate neutral expressions
- Preserve the message's original intent`
  };

  return toneMap[tone] || toneMap['neutral'];
}

/**
 * Get translation examples for specific language pairs
 */
function getTranslationExamples(fromLanguage, toLanguage) {
  const examples = {
    'en-fr': `
Examples of good cultural translation (English → French):
- "It's raining cats and dogs" → "Il pleut des cordes"
- "Break a leg" → "Merde" or "Bonne chance"
- "That's cool" → "C'est stylé" or "C'est génial"
- "I'm feeling under the weather" → "Je ne me sens pas bien"
- "It's a piece of cake" → "C'est du gâteau"
- "Ready to Connect" → "Prêt à se connecter"
- "Get Started" → "Commencer"
- "Learn More" → "En savoir plus"
- "Try for Free" → "Essayer gratuitement"`,

    'en-es': `
Examples of good cultural translation (English → Spanish):
- "It's raining cats and dogs" → "Está lloviendo a cántaros"
- "Break a leg" → "¡Mucha mierda!" or "¡Buena suerte!"
- "That's cool" → "Está genial" or "Qué chévere"
- "I'm feeling under the weather" → "No me siento bien"
- "It's a piece of cake" → "Es pan comido"
- "Ready to Connect" → "Listo para conectar"
- "Get Started" → "Comenzar"
- "Learn More" → "Saber más"
- "Try for Free" → "Probar gratis"`,

    'en-de': `
Examples of good cultural translation (English → German):
- "It's raining cats and dogs" → "Es regnet in Strömen"
- "Break a leg" → "Hals- und Beinbruch"
- "That's cool" → "Das ist cool" or "Das ist geil"
- "I'm feeling under the weather" → "Ich fühle mich nicht gut"
- "It's a piece of cake" → "Das ist ein Kinderspiel"
- "Ready to Connect" → "Bereit zu verbinden"
- "Get Started" → "Loslegen"
- "Learn More" → "Mehr erfahren"
- "Try for Free" → "Kostenlos testen"`,

    'en-pt': `
Examples of good cultural translation (English → Portuguese):
- "It's raining cats and dogs" → "Está chovendo canivete"
- "Break a leg" → "Quebrar a perna" or "Boa sorte"
- "That's cool" → "Isso é legal" or "Que massa"
- "Ready to Connect" → "Pronto para conectar"
- "Get Started" → "Começar"
- "Learn More" → "Saber mais"
- "Try for Free" → "Experimentar grátis"
- "I'm feeling under the weather" → "Não estou me sentindo bem"
- "It's a piece of cake" → "É moleza"`,

    'en-it': `
Examples of good cultural translation (English → Italian):
- "It's raining cats and dogs" → "Piove a catinelle"
- "Break a leg" → "In bocca al lupo"
- "That's cool" → "È figo" or "È fantastico"
- "I'm feeling under the weather" → "Non mi sento bene"
- "It's a piece of cake" → "È un gioco da ragazzi"`
  };

  const key = `${fromLanguage}-${toLanguage}`;
  return examples[key] || `
Examples of good cultural translation:
- Translate idioms to their cultural equivalents
- Preserve the emotional impact and tone
- Use appropriate local expressions
- Maintain the conversational style`;
}

/**
 * Get explanation for translation choices
 */
async function getTranslationExplanation(originalText, translatedText, fromLanguage, toLanguage) {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `You are a translation expert. Explain the cultural and linguistic choices made in translating from ${fromLanguage} to ${toLanguage}. Focus on:
- Any idioms, slang, or cultural expressions that were adapted
- Cultural context considerations
- Tone and style preservation
- Why specific words or phrases were chosen
Keep the explanation concise and educational.`
        },
        {
          role: "user",
          content: `Original (${fromLanguage}): "${originalText}"
Translated (${toLanguage}): "${translatedText}"

Explain the translation choices:`
        }
      ],
      max_tokens: 300,
      temperature: 0.3
    });

    return response.choices[0]?.message?.content?.trim();
  } catch (error) {
    console.error('Translation explanation error:', error);
    return null;
  }
}

/**
 * Batch translate multiple texts with cultural context
 */
export async function batchTranslateWithCulturalContext({
  texts,
  fromLanguage,
  toLanguage,
  context = 'general',
  tone = 'neutral'
}) {
  const translations = await Promise.all(
    texts.map(async (text) => {
      const translation = await translateWithCulturalContext({
        text,
        fromLanguage,
        toLanguage,
        context,
        tone
      });
      return { original: text, translation };
    })
  );

  return translations;
}

/**
 * Detect if text contains idioms, slang, or cultural expressions
 */
export async function detectCulturalExpressions(text, language = 'en') {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `You are a linguistics expert. Analyze the following text in ${language} and identify:
- Idioms or idiomatic expressions
- Slang or colloquial language
- Cultural references
- Metaphors or figurative language
- Regional expressions

Return a JSON object with:
{
  "hasIdioms": boolean,
  "hasSlang": boolean,
  "hasCulturalReferences": boolean,
  "hasMetaphors": boolean,
  "expressions": ["list of identified expressions"],
  "complexity": "low|medium|high"
}`
        },
        {
          role: "user",
          content: text
        }
      ],
      max_tokens: 200,
      temperature: 0.1
    });

    const analysis = response.choices[0]?.message?.content?.trim();
    return JSON.parse(analysis);
  } catch (error) {
    console.error('Cultural expression detection error:', error);
    return {
      hasIdioms: false,
      hasSlang: false,
      hasCulturalReferences: false,
      hasMetaphors: false,
      expressions: [],
      complexity: 'low'
    };
  }
}

/**
 * Get translation quality score
 */
export async function getTranslationQualityScore(originalText, translatedText, fromLanguage, toLanguage) {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `You are a translation quality expert. Rate the translation quality from 1-10 based on:
- Accuracy of meaning
- Cultural appropriateness
- Naturalness of language
- Preservation of tone and style
- Handling of idioms and cultural expressions

Return a JSON object with:
{
  "score": number (1-10),
  "accuracy": number (1-10),
  "culturalAppropriateness": number (1-10),
  "naturalness": number (1-10),
  "tonePreservation": number (1-10),
  "comments": "brief explanation of the score"
}`
        },
        {
          role: "user",
          content: `Original (${fromLanguage}): "${originalText}"
Translated (${toLanguage}): "${translatedText}"

Rate the translation quality:`
        }
      ],
      max_tokens: 200,
      temperature: 0.1
    });

    const rating = response.choices[0]?.message?.content?.trim();
    return JSON.parse(rating);
  } catch (error) {
    console.error('Translation quality scoring error:', error);
    return {
      score: 5,
      accuracy: 5,
      culturalAppropriateness: 5,
      naturalness: 5,
      tonePreservation: 5,
      comments: 'Unable to analyze translation quality'
    };
  }
}
