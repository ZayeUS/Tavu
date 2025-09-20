// Translation utilities for guest chat

// Language code mapping for better display
export const LANGUAGE_NAMES = {
  'en': 'English',
  'es': 'Spanish', 
  'fr': 'French',
  'de': 'German',
  'it': 'Italian',
  'pt': 'Portuguese',
  'zh': 'Chinese',
  'ja': 'Japanese',
  'ko': 'Korean',
  'ar': 'Arabic',
  'hi': 'Hindi',
  'ru': 'Russian'
};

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
  return allLanguages.filter(lang => lang !== senderLanguage);
};

// Translate a message using the API
export const translateMessage = async (message, fromLanguage, toLanguages) => {
  console.log('translateMessage called with:', { message, fromLanguage, toLanguages });
  
  try {
    const response = await fetch('/api/translate', {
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
      throw new Error('Translation API failed');
    }

    const data = await response.json();
    console.log('Translation API response:', data);
    return data.translations;
  } catch (error) {
    console.error('Translation error:', error);
    // Return empty translations as fallback
    return {};
  }
};

// Get the appropriate message content for a user's language
export const getMessageForLanguage = (message, userLanguage) => {
  console.log('getMessageForLanguage called with:', { 
    messageId: message.id, 
    originalLanguage: message.originalLanguage, 
    userLanguage, 
    hasTranslations: !!message.translations,
    translations: message.translations 
  });
  
  // If user's language matches original, return original
  if (message.originalLanguage === userLanguage) {
    console.log('Returning original content (same language)');
    return {
      content: message.content,
      isTranslated: false,
      originalLanguage: message.originalLanguage
    };
  }
  
  // If translation exists for user's language, return it
  if (message.translations && message.translations[userLanguage]) {
    console.log('Returning translated content:', message.translations[userLanguage]);
    return {
      content: message.translations[userLanguage],
      isTranslated: true,
      originalLanguage: message.originalLanguage
    };
  }
  
  // Fallback to original content
  console.log('Fallback to original content (no translation found)');
  return {
    content: message.content,
    isTranslated: false,
    originalLanguage: message.originalLanguage
  };
};
