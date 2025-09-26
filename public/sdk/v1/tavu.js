/**
 * Tavu Website Translator SDK v1.0.0
 * A lightweight JavaScript SDK for adding translation capabilities to any website
 */

(function() {
  'use strict';

  // Configuration validation
  if (!window.TAVU_CONFIG || !window.TAVU_CONFIG.token) {
    console.error('Tavu SDK: TAVU_CONFIG.token is required. Please configure your token.');
    return;
  }

  const config = window.TAVU_CONFIG;
  const token = config.token;
  const apiBaseUrl = config.apiBaseUrl || window.location.origin;
  const translationEndpoint = `${apiBaseUrl}/api/sdk/translate`;

  // SDK state
  let isInitialized = false;
  let currentLanguage = 'en';
  let originalTexts = new Map(); // Store original texts for restoration
  let isTranslating = false;
  let translationCache = new Map(); // Cache translations to avoid API calls

  // Language options with flags - matching your landing page exactly
  const supportedLanguages = {
    'en': { name: 'English', flag: '🇺🇸' },
    'es': { name: 'Español', flag: '🇪🇸' },
    'fr': { name: 'Français', flag: '🇫🇷' },
    'de': { name: 'Deutsch', flag: '🇩🇪' },
    'it': { name: 'Italiano', flag: '🇮🇹' },
    'pt': { name: 'Português', flag: '🇵🇹' },
    'zh': { name: '中文', flag: '🇨🇳' },
    'ja': { name: '日本語', flag: '🇯🇵' },
    'ko': { name: '한국어', flag: '🇰🇷' },
    'ar': { name: 'العربية', flag: '🇸🇦' },
    'hi': { name: 'हिन्दी', flag: '🇮🇳' },
    'ru': { name: 'Русский', flag: '🇷🇺' },
    'bn': { name: 'বাংলা', flag: '🇧🇩' },
    'ne': { name: 'नेपाली', flag: '🇳🇵' }
  };

  /**
   * Create and inject the language switcher widget
   */
  function createLanguageWidget() {
    // Check if widget already exists
    if (document.getElementById('tavu-translator-widget')) {
      return;
    }

    const widget = document.createElement('div');
    widget.id = 'tavu-translator-widget';
    widget.style.cssText = `
      position: fixed;
      bottom: 20px;
      left: 20px;
      z-index: 10000;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    `;

    // Create dropdown button
    const dropdownButton = document.createElement('button');
    dropdownButton.id = 'tavu-language-button';
    dropdownButton.style.cssText = `
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 8px 12px;
      background: rgba(255, 255, 255, 0.95);
      border: 1px solid rgba(0, 0, 0, 0.1);
      border-radius: 8px;
      box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
      cursor: pointer;
      transition: all 0.2s ease;
      font-size: 12px;
      font-weight: 500;
      color: #333;
      backdrop-filter: blur(10px);
    `;

    // Current language display
    const currentLangDisplay = document.createElement('span');
    currentLangDisplay.id = 'tavu-current-lang-display';
    currentLangDisplay.textContent = `${supportedLanguages[currentLanguage].flag} ${currentLanguage.toUpperCase()}`;

    // Dropdown arrow
    const dropdownArrow = document.createElement('span');
    dropdownArrow.style.cssText = `
      font-size: 12px;
      transition: transform 0.2s ease;
    `;
    dropdownArrow.textContent = '▼';

    dropdownButton.appendChild(currentLangDisplay);
    dropdownButton.appendChild(dropdownArrow);

    // Create dropdown menu
    const dropdownMenu = document.createElement('div');
    dropdownMenu.id = 'tavu-dropdown-menu';
    dropdownMenu.style.cssText = `
      position: absolute;
      bottom: 100%;
      left: 0;
      margin-bottom: 6px;
      background: rgba(255, 255, 255, 0.98);
      border: 1px solid rgba(0, 0, 0, 0.1);
      border-radius: 8px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
      backdrop-filter: blur(20px);
      min-width: 160px;
      max-height: 250px;
      overflow-y: auto;
      opacity: 0;
      visibility: hidden;
      transform: translateY(8px);
      transition: all 0.2s ease;
      z-index: 10001;
    `;

    // Add language options
    Object.entries(supportedLanguages).forEach(([code, lang]) => {
      const option = document.createElement('button');
      option.style.cssText = `
        display: flex;
        align-items: center;
        gap: 8px;
        width: 100%;
        padding: 8px 12px;
        border: none;
        background: transparent;
        color: #333;
        font-size: 12px;
        font-weight: 500;
        cursor: pointer;
        transition: all 0.2s ease;
        text-align: left;
        border-bottom: 1px solid rgba(0, 0, 0, 0.05);
      `;
      
      const flag = document.createElement('span');
      flag.textContent = lang.flag;
      flag.style.fontSize = '14px';
      
      const codeText = document.createElement('span');
      codeText.textContent = code.toUpperCase();
      codeText.style.fontWeight = '600';
      
      option.appendChild(flag);
      option.appendChild(codeText);
      option.dataset.value = code;

      if (code === currentLanguage) {
        option.style.background = 'rgba(139, 92, 246, 0.1)';
        option.style.color = '#8b5cf6';
      }

      option.addEventListener('mouseenter', () => {
        if (code !== currentLanguage) {
          option.style.background = 'rgba(0, 0, 0, 0.05)';
        }
      });

      option.addEventListener('mouseleave', () => {
        if (code !== currentLanguage) {
          option.style.background = 'transparent';
        }
      });

      option.addEventListener('click', () => {
        currentLanguage = code;
        
        // Update current language display
        currentLangDisplay.textContent = `${lang.flag} ${code.toUpperCase()}`;
        
        // Update selected state in dropdown
        dropdownMenu.querySelectorAll('button[data-value]').forEach(btn => {
          btn.style.background = 'transparent';
          btn.style.color = '#333';
        });
        option.style.background = 'rgba(139, 92, 246, 0.1)';
        option.style.color = '#8b5cf6';
        
        // Close dropdown
        closeDropdown();
        
        // Show loading state and translate
        showLoadingState();
        setTimeout(() => {
          if (code === 'en') {
            resetToOriginal();
          } else {
            translatePage(currentLanguage);
          }
        }, 100);
      });

      dropdownMenu.appendChild(option);
    });

    // Add to widget
    widget.appendChild(dropdownButton);
    widget.appendChild(dropdownMenu);

    // Dropdown functionality
    let isDropdownOpen = false;

    function openDropdown() {
      isDropdownOpen = true;
      dropdownMenu.style.opacity = '1';
      dropdownMenu.style.visibility = 'visible';
      dropdownMenu.style.transform = 'translateY(0)';
      dropdownArrow.style.transform = 'rotate(180deg)';
    }

    function closeDropdown() {
      isDropdownOpen = false;
      dropdownMenu.style.opacity = '0';
      dropdownMenu.style.visibility = 'hidden';
      dropdownMenu.style.transform = 'translateY(10px)';
      dropdownArrow.style.transform = 'rotate(0deg)';
    }

    dropdownButton.addEventListener('click', (e) => {
      e.stopPropagation();
      if (isDropdownOpen) {
        closeDropdown();
      } else {
        openDropdown();
      }
    });

    // Close dropdown when clicking outside
    document.addEventListener('click', (e) => {
      if (!widget.contains(e.target)) {
        closeDropdown();
      }
    });

    // Hover effects
    dropdownButton.addEventListener('mouseenter', () => {
      dropdownButton.style.transform = 'translateY(-1px)';
      dropdownButton.style.boxShadow = '0 4px 16px rgba(0, 0, 0, 0.15)';
    });

    dropdownButton.addEventListener('mouseleave', () => {
      dropdownButton.style.transform = 'translateY(0)';
      dropdownButton.style.boxShadow = '0 2px 12px rgba(0, 0, 0, 0.1)';
    });

    // Add to page
    document.body.appendChild(widget);
  }

  /**
   * Show loading state on the dropdown button
   */
  function showLoadingState() {
    const button = document.getElementById('tavu-language-button');
    const display = document.getElementById('tavu-current-lang-display');
    if (button && display) {
      const originalText = display.textContent;
      display.textContent = '⏳ Loading...';
      button.style.cursor = 'not-allowed';
      button.style.opacity = '0.7';
      
      // Restore after translation completes
      setTimeout(() => {
        display.textContent = originalText;
        button.style.cursor = 'pointer';
        button.style.opacity = '1';
      }, 2000);
    }
  }

  /**
   * Extract text content from DOM elements with smart filtering
   */
  function extractTextContent() {
    const textElements = [];
    const seenTexts = new Set();
    const walker = document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_TEXT,
      {
        acceptNode: function(node) {
          // Skip script, style, and other non-content elements
          const parent = node.parentElement;
          if (!parent) return NodeFilter.FILTER_REJECT;
          
          const tagName = parent.tagName.toLowerCase();
          const skipTags = ['script', 'style', 'noscript', 'code', 'pre', 'svg', 'path'];
          
          if (skipTags.includes(tagName)) {
            return NodeFilter.FILTER_REJECT;
          }
          
          // Skip empty or whitespace-only text
          const text = node.textContent.trim();
          if (!text || text.length < 2) {
            return NodeFilter.FILTER_REJECT;
          }
          
          // Skip very long texts (likely not user-facing content)
          if (text.length > 150) {
            return NodeFilter.FILTER_REJECT;
          }
          
          // Skip very short texts (likely navigation or UI elements)
          if (text.length < 3) {
            return NodeFilter.FILTER_REJECT;
          }
          
          // Skip common UI text that doesn't need translation
          const skipPatterns = [
            /^\d+$/, // Pure numbers
            /^[^\w\s]+$/, // Only symbols
            /^(home|about|contact|login|signup|menu|close|open|next|prev|back|more|less)$/i,
            /^(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)$/i,
            /^(mon|tue|wed|thu|fri|sat|sun)$/i
          ];
          
          if (skipPatterns.some(pattern => pattern.test(text))) {
            return NodeFilter.FILTER_REJECT;
          }
          
          return NodeFilter.FILTER_ACCEPT;
        }
      }
    );

    let node;
    while (node = walker.nextNode()) {
      const text = node.textContent.trim();
      if (text && !seenTexts.has(text)) {
        seenTexts.add(text);
        textElements.push({
          text: text,
          node: node,
          originalText: text
        });
      }
    }

    return textElements;
  }

  /**
   * Get cache key for translations
   */
  function getCacheKey(texts, targetLanguage) {
    return `${targetLanguage}:${texts.join('|')}`;
  }

  /**
   * Save translations to localStorage
   */
  function saveToCache(cacheKey, translations) {
    try {
      const cacheData = {
        translations: translations,
        timestamp: Date.now(),
        expiresAt: Date.now() + (24 * 60 * 60 * 1000) // 24 hours
      };
      localStorage.setItem(`tavu_cache_${cacheKey}`, JSON.stringify(cacheData));
    } catch (error) {
      console.warn('Failed to save to cache:', error);
    }
  }

  /**
   * Load translations from localStorage
   */
  function loadFromCache(cacheKey) {
    try {
      const cached = localStorage.getItem(`tavu_cache_${cacheKey}`);
      if (!cached) return null;
      
      const cacheData = JSON.parse(cached);
      
      // Check if cache is expired
      if (Date.now() > cacheData.expiresAt) {
        localStorage.removeItem(`tavu_cache_${cacheKey}`);
        return null;
      }
      
      return cacheData.translations;
    } catch (error) {
      console.warn('Failed to load from cache:', error);
      return null;
    }
  }

  /**
   * Translate page content with caching
   */
  async function translatePage(targetLanguage) {
    if (isTranslating) return;
    
    isTranslating = true;
    updateWidgetState(true);

    try {
      // Extract text content
      const textElements = extractTextContent();
      
      if (textElements.length === 0) {
        showNotification('No text content found to translate', 'warning');
        return;
      }

      // Prepare texts for translation
      const texts = textElements.map(el => el.text);
      const cacheKey = getCacheKey(texts, targetLanguage);
      
      // Check cache first
      let allTranslations = loadFromCache(cacheKey);
      let fromCache = false;
      
      if (allTranslations) {
        showNotification(`Using cached translations for ${supportedLanguages[targetLanguage].name}`, 'info');
        fromCache = true;
      } else {
        // Show progress
        showNotification(`Translating ${texts.length} text elements...`, 'info');

        // Send all texts in one request (OpenAI can handle large context windows)
        const response = await fetch(translationEndpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            texts: texts,
            targetLanguage: targetLanguage
          })
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Translation failed');
        }

        const data = await response.json();
        
        if (!data.translations || data.translations.length !== texts.length) {
          throw new Error('Invalid translation response');
        }

        allTranslations = data.translations;
        
        // Save to cache
        saveToCache(cacheKey, allTranslations);
      }

      // Apply translations
      let translatedCount = 0;
      textElements.forEach((element, index) => {
        const translation = allTranslations[index];
        if (translation && translation !== element.text) {
          // Store original text if not already stored
          if (!originalTexts.has(element.node)) {
            originalTexts.set(element.node, element.text);
          }
          
          // Apply translation
          element.node.textContent = translation;
          translatedCount++;
        }
      });

      const cacheMessage = fromCache ? ' (cached)' : '';
      showNotification(`Page translated to ${supportedLanguages[targetLanguage].name} (${translatedCount} elements)${cacheMessage}`, 'success');
      
    } catch (error) {
      console.error('Translation error:', error);
      showNotification(`Translation failed: ${error.message}`, 'error');
    } finally {
      isTranslating = false;
      updateWidgetState(false);
    }
  }

  /**
   * Reset page to original language
   */
  function resetToOriginal() {
    let restoredCount = 0;
    
    originalTexts.forEach((originalText, node) => {
      node.textContent = originalText;
      restoredCount++;
    });
    
    originalTexts.clear();
    
    if (restoredCount > 0) {
      showNotification(`Restored ${restoredCount} text elements to original`, 'success');
    } else {
      showNotification('No translations to restore', 'info');
    }
  }

  /**
   * Update current language display in dropdown button
   */
  function updateCurrentLanguageDisplay() {
    const currentLangDisplay = document.getElementById('tavu-current-lang-display');
    if (currentLangDisplay) {
      currentLangDisplay.textContent = `${supportedLanguages[currentLanguage].flag} ${currentLanguage.toUpperCase()}`;
    }
  }

  /**
   * Update widget state during translation
   */
  function updateWidgetState(translating) {
    const widget = document.getElementById('tavu-translator-widget');
    if (!widget) return;

    const button = widget.querySelector('button');
    if (button) {
      if (translating) {
        button.textContent = 'Translating...';
        button.disabled = true;
        button.style.background = '#9ca3af';
        button.style.cursor = 'not-allowed';
      } else {
        button.textContent = 'Translate';
        button.disabled = false;
        button.style.background = '#3b82f6';
        button.style.cursor = 'pointer';
      }
    }
  }

  /**
   * Show notification to user
   */
  function showNotification(message, type = 'info') {
    // Remove existing notification
    const existing = document.getElementById('tavu-notification');
    if (existing) {
      existing.remove();
    }

    const notification = document.createElement('div');
    notification.id = 'tavu-notification';
    
    const colors = {
      success: { 
        bg: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', 
        text: 'white',
        icon: '✓'
      },
      error: { 
        bg: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)', 
        text: 'white',
        icon: '✕'
      },
      warning: { 
        bg: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)', 
        text: 'white',
        icon: '⚠'
      },
      info: { 
        bg: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)', 
        text: 'white',
        icon: 'ℹ'
      }
    };
    
    const color = colors[type] || colors.info;
    
    notification.style.cssText = `
      position: fixed;
      bottom: 100px;
      left: 20px;
      z-index: 10001;
      background: ${color.bg};
      color: ${color.text};
      padding: 12px 16px;
      border-radius: 12px;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      font-size: 13px;
      font-weight: 500;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15), 0 2px 8px rgba(0, 0, 0, 0.1);
      max-width: 300px;
      word-wrap: break-word;
      backdrop-filter: blur(12px);
      border: 1px solid rgba(255, 255, 255, 0.2);
      display: flex;
      align-items: center;
      gap: 8px;
      transform: translateY(20px);
      opacity: 0;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    `;
    
    const icon = document.createElement('span');
    icon.style.cssText = `
      font-size: 14px;
      font-weight: 600;
    `;
    icon.textContent = color.icon;
    
    const text = document.createElement('span');
    text.textContent = message;
    
    notification.appendChild(icon);
    notification.appendChild(text);
    document.body.appendChild(notification);

    // Animate in
    setTimeout(() => {
      notification.style.transform = 'translateY(0)';
      notification.style.opacity = '1';
    }, 10);

    // Auto-remove after 4 seconds
    setTimeout(() => {
      if (notification.parentNode) {
        notification.style.transform = 'translateY(20px)';
        notification.style.opacity = '0';
        setTimeout(() => {
          if (notification.parentNode) {
            notification.remove();
          }
        }, 300);
      }
    }, 4000);
  }

  /**
   * Check if current page should show the widget
   */
  function shouldShowWidget() {
    const publicPaths = ['/', '/privacy-policy', '/terms-of-service', '/auth'];
    const isPublicPage = publicPaths.some(path => window.location.pathname === path || window.location.pathname.startsWith(path + '/'));
    const isAuthenticatedPage = window.location.pathname.startsWith('/dashboard') || 
                              window.location.pathname.startsWith('/chat') || 
                              window.location.pathname.startsWith('/profile') || 
                              window.location.pathname.startsWith('/billing') || 
                              window.location.pathname.startsWith('/connections') || 
                              window.location.pathname.startsWith('/workspace') ||
                              window.location.pathname.startsWith('/onboarding');
    
    return isPublicPage && !isAuthenticatedPage;
  }

  /**
   * Hide widget if on authenticated page
   */
  function hideWidgetIfNeeded() {
    const widget = document.getElementById('tavu-translator-widget');
    if (widget) {
      if (!shouldShowWidget()) {
        widget.style.display = 'none';
      } else {
        widget.style.display = 'block';
      }
    }
  }

  /**
   * Initialize the SDK
   */
  function init() {
    if (isInitialized) return;
    
    // Wait for DOM to be ready
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
      return;
    }

    // Only create widget if on public page
    if (shouldShowWidget()) {
      createLanguageWidget();
    }
    
    // Listen for navigation changes (for SPAs)
    let currentPath = window.location.pathname;
    const checkNavigation = () => {
      if (window.location.pathname !== currentPath) {
        currentPath = window.location.pathname;
        hideWidgetIfNeeded();
      }
    };

    // Check for navigation changes every 500ms
    setInterval(checkNavigation, 500);
    
    // Also listen for popstate events (back/forward buttons)
    window.addEventListener('popstate', hideWidgetIfNeeded);
    
    isInitialized = true;
    console.log('Tavu Website Translator SDK initialized');
  }

  // Auto-initialize
  init();

  // Expose public API
  window.TavuSDK = {
    translate: translatePage,
    reset: resetToOriginal,
    showNotification: showNotification,
    getCurrentLanguage: () => currentLanguage,
    setCurrentLanguage: (lang) => { 
      currentLanguage = lang; 
      updateCurrentLanguageDisplay();
    },
    isTranslating: () => isTranslating,
    getSupportedLanguages: () => supportedLanguages
  };

})();
