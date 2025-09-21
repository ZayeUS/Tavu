// Translation utilities for guest chat
import { LANGUAGE_NAMES } from './languages';

// Get all unique languages from chat participants
export const getParticipantLanguages = (messages) => {
  const languages = new Set();
  
  messages.forEach(msg => {
    if (msg.originalLanguage) {
      languages.add(msg.originalLanguage);
    }
  });
  
  return Array.from(languages);
};

// Get target languages for translation (all languages except sender's)
export const getTargetLanguages = (senderLanguage, allLanguages) => {
  // Normalize language codes (e.g., 'en-US' -> 'en', 'es-MX' -> 'es')
  const normalizeLanguage = (lang) => {
    if (!lang) return lang;
    return lang.split('-')[0].toLowerCase();
  };
  
  const normalizedSenderLanguage = normalizeLanguage(senderLanguage);
  
  return allLanguages.filter(lang => {
    const normalizedLang = normalizeLanguage(lang);
    return normalizedLang !== normalizedSenderLanguage;
  });
};

// Translate a message using the API
export const translateMessage = async (message, fromLanguage, toLanguages) => {
  try {
    const apiUrl = typeof window !== 'undefined' ? '/api/translate' : `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/translate`;
    
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message,
        fromLanguage,
        toLanguages
      }),
    });

    if (!response.ok) {
      console.error('Translation API failed with status:', response.status);
      const errorText = await response.text();
      console.error('Translation API error response:', errorText);
      throw new Error(`Translation API failed: ${response.status}`);
    }

    const data = await response.json();
    
    if (!data.success) {
      console.error('Translation API returned error:', data.error);
      return {};
    }
    
    return data.translations || {};
  } catch (error) {
    console.error('Translation error:', error);
    // Return empty translations as fallback
    return {};
  }
};

// Get the appropriate message content for a user's language
export const getMessageForLanguage = (message, userLanguage) => {
  // Normalize language codes for comparison
  const normalizeLanguage = (lang) => {
    if (!lang) return lang;
    return lang.split('-')[0].toLowerCase();
  };
  
  const normalizedOriginalLanguage = normalizeLanguage(message.originalLanguage);
  const normalizedUserLanguage = normalizeLanguage(userLanguage);
  
  // If user's language matches original, return original
  if (normalizedOriginalLanguage === normalizedUserLanguage) {
    return {
      content: message.content,
      isTranslated: false,
      originalLanguage: message.originalLanguage
    };
  }
  
  // If translation exists for user's language, return it
  if (message.translations && message.translations[userLanguage]) {
    return {
      content: message.translations[userLanguage],
      isTranslated: true,
      originalLanguage: message.originalLanguage
    };
  }
  
  // Try to find a translation with normalized language matching
  if (message.translations) {
    for (const [translationKey, translationContent] of Object.entries(message.translations)) {
      const normalizedTranslationKey = normalizeLanguage(translationKey);
      if (normalizedTranslationKey === normalizedUserLanguage) {
        return {
          content: translationContent,
          isTranslated: true,
          originalLanguage: message.originalLanguage
        };
      }
    }
  }
  
  // Fallback to original content
  return {
    content: message.content,
    isTranslated: false,
    originalLanguage: message.originalLanguage
  };
};
