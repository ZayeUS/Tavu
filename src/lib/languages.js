// Shared language configuration for the entire application
// This ensures consistency across all language selectors

export const LANGUAGES = [
  { code: 'en', name: 'English', flag: '🇺🇸', locale: 'en-US' },
  { code: 'es', name: 'Español', flag: '🇪🇸', locale: 'es-ES' },
  { code: 'fr', name: 'Français', flag: '🇫🇷', locale: 'fr-FR' },
  { code: 'de', name: 'Deutsch', flag: '🇩🇪', locale: 'de-DE' },
  { code: 'it', name: 'Italiano', flag: '🇮🇹', locale: 'it-IT' },
  { code: 'pt', name: 'Português', flag: '🇵🇹', locale: 'pt-PT' },
  { code: 'zh', name: '中文', flag: '🇨🇳', locale: 'zh-CN' },
  { code: 'ja', name: '日本語', flag: '🇯🇵', locale: 'ja-JP' },
  { code: 'ko', name: '한국어', flag: '🇰🇷', locale: 'ko-KR' },
  { code: 'ar', name: 'العربية', flag: '🇸🇦', locale: 'ar-SA' },
  { code: 'hi', name: 'हिन्दी', flag: '🇮🇳', locale: 'hi-IN' },
  { code: 'ru', name: 'Русский', flag: '🇷🇺', locale: 'ru-RU' },
  { code: 'bn', name: 'বাংলা', flag: '🇧🇩', locale: 'bn-BD' },
  { code: 'ne', name: 'नेपाली', flag: '🇳🇵', locale: 'ne-NP' },
];

// Helper functions for language handling
export const getLanguageByCode = (code) => {
  return LANGUAGES.find(lang => lang.code === code);
};

export const getLanguageByLocale = (locale) => {
  return LANGUAGES.find(lang => lang.locale === locale);
};

// Convert between code and locale formats
export const codeToLocale = (code) => {
  const lang = getLanguageByCode(code);
  return lang ? lang.locale : 'en-US';
};

export const localeToCode = (locale) => {
  const lang = getLanguageByLocale(locale);
  return lang ? lang.code : 'en';
};

// Language names for translation API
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
  'ru': 'Russian',
  'bn': 'Bengali',
  'ne': 'Nepali'
};
