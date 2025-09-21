import { useState, useCallback, useMemo } from 'react';
import { usePerformanceOptimizations } from './use-performance-optimizations';

/**
 * Hook for enhanced translation with cultural context
 */
export function useEnhancedTranslation() {
  const [isTranslating, setIsTranslating] = useState(false);
  const [translationCache, setTranslationCache] = useState(new Map());
  const { debounce } = usePerformanceOptimizations();

  /**
   * Translate text with cultural context
   */
  const translate = useCallback(async ({
    text,
    fromLanguage,
    toLanguage,
    context = 'general',
    tone = 'neutral',
    includeAnalysis = false,
    includeQualityScore = false
  }) => {
    // Check cache first
    const cacheKey = `${text}:${fromLanguage}:${toLanguage}:${context}:${tone}`;
    if (translationCache.has(cacheKey)) {
      return translationCache.get(cacheKey);
    }

    setIsTranslating(true);

    try {
      const response = await fetch('/api/translate/enhanced', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: text,
          fromLanguage,
          toLanguages: [toLanguage],
          context,
          tone,
          includeAnalysis,
          includeQualityScore
        }),
      });

      if (!response.ok) {
        throw new Error('Translation failed');
      }

      const data = await response.json();
      const result = {
        translation: data.translations[toLanguage] || text,
        analysis: data.analysis,
        qualityScore: data.qualityScores?.[toLanguage],
        metadata: data.metadata
      };

      // Cache the result
      setTranslationCache(prev => new Map(prev).set(cacheKey, result));

      return result;
    } catch (error) {
      console.error('Translation error:', error);
      return {
        translation: text, // Fallback to original
        analysis: null,
        qualityScore: null,
        metadata: null
      };
    } finally {
      setIsTranslating(false);
    }
  }, [translationCache]);

  /**
   * Batch translate multiple texts
   */
  const batchTranslate = useCallback(async ({
    texts,
    fromLanguage,
    toLanguage,
    context = 'general',
    tone = 'neutral'
  }) => {
    setIsTranslating(true);

    try {
      const response = await fetch('/api/translate/enhanced', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: texts.join('\n---SEPARATOR---\n'),
          fromLanguage,
          toLanguages: [toLanguage],
          context,
          tone
        }),
      });

      if (!response.ok) {
        throw new Error('Batch translation failed');
      }

      const data = await response.json();
      const translation = data.translations[toLanguage] || texts.join('\n---SEPARATOR---\n');
      
      // Split the translation back into individual texts
      const translations = translation.split('\n---SEPARATOR---\n');
      
      return texts.map((text, index) => ({
        original: text,
        translation: translations[index] || text
      }));
    } catch (error) {
      console.error('Batch translation error:', error);
      return texts.map(text => ({
        original: text,
        translation: text // Fallback to original
      }));
    } finally {
      setIsTranslating(false);
    }
  }, []);

  /**
   * Analyze text for cultural expressions
   */
  const analyzeText = useCallback(async (text, language = 'en') => {
    try {
      const response = await fetch(`/api/translate/enhanced?text=${encodeURIComponent(text)}&language=${language}`);
      
      if (!response.ok) {
        throw new Error('Analysis failed');
      }

      const data = await response.json();
      return data.analysis;
    } catch (error) {
      console.error('Text analysis error:', error);
      return null;
    }
  }, []);

  /**
   * Debounced translation for real-time use
   */
  const debouncedTranslate = useMemo(
    () => debounce(translate, 500),
    [translate, debounce]
  );

  /**
   * Clear translation cache
   */
  const clearCache = useCallback(() => {
    setTranslationCache(new Map());
  }, []);

  /**
   * Get cache statistics
   */
  const getCacheStats = useCallback(() => {
    return {
      size: translationCache.size,
      keys: Array.from(translationCache.keys())
    };
  }, [translationCache]);

  return {
    translate,
    batchTranslate,
    analyzeText,
    debouncedTranslate,
    isTranslating,
    clearCache,
    getCacheStats
  };
}

/**
 * Hook for translation with specific context
 */
export function useContextualTranslation(context = 'general', tone = 'neutral') {
  const { translate, isTranslating } = useEnhancedTranslation();

  const contextualTranslate = useCallback(async ({
    text,
    fromLanguage,
    toLanguage,
    includeAnalysis = false,
    includeQualityScore = false
  }) => {
    return translate({
      text,
      fromLanguage,
      toLanguage,
      context,
      tone,
      includeAnalysis,
      includeQualityScore
    });
  }, [translate, context, tone]);

  return {
    translate: contextualTranslate,
    isTranslating
  };
}

/**
 * Hook for business translation
 */
export function useBusinessTranslation() {
  return useContextualTranslation('business', 'formal');
}

/**
 * Hook for casual translation
 */
export function useCasualTranslation() {
  return useContextualTranslation('casual', 'informal');
}

/**
 * Hook for academic translation
 */
export function useAcademicTranslation() {
  return useContextualTranslation('academic', 'formal');
}

/**
 * Hook for technical translation
 */
export function useTechnicalTranslation() {
  return useContextualTranslation('technical', 'neutral');
}

/**
 * Hook for real-time translation with debouncing
 */
export function useRealTimeTranslation({
  fromLanguage,
  toLanguage,
  context = 'general',
  tone = 'neutral',
  debounceMs = 500
}) {
  const [translatedText, setTranslatedText] = useState('');
  const [isTranslating, setIsTranslating] = useState(false);
  const { debounce } = usePerformanceOptimizations();

  const debouncedTranslate = useMemo(
    () => debounce(async (text) => {
      if (!text.trim()) {
        setTranslatedText('');
        return;
      }

      setIsTranslating(true);
      try {
        const response = await fetch('/api/translate/enhanced', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            message: text,
            fromLanguage,
            toLanguages: [toLanguage],
            context,
            tone
          }),
        });

        if (response.ok) {
          const data = await response.json();
          setTranslatedText(data.translations[toLanguage] || text);
        }
      } catch (error) {
        console.error('Real-time translation error:', error);
        setTranslatedText(text);
      } finally {
        setIsTranslating(false);
      }
    }, debounceMs),
    [fromLanguage, toLanguage, context, tone, debounceMs, debounce]
  );

  const translate = useCallback((text) => {
    debouncedTranslate(text);
  }, [debouncedTranslate]);

  return {
    translatedText,
    isTranslating,
    translate
  };
}
