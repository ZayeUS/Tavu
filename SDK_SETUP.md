# Tavu Website Translator SDK Setup Guide

## Overview

The Tavu Website Translator SDK allows users to add translation capabilities to any website using a simple JavaScript snippet. This implementation uses JWT tokens for authentication and requires zero database changes.

## Environment Setup

### Required Environment Variable

Add the following environment variable to your deployment environment (Vercel, Netlify, etc.) or create a `.env.local` file:

```bash
SDK_JWT_SECRET=your-super-secret-jwt-key-here
```

**Important:** Use a strong, random secret key for production. You can generate one using:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

## Configuration Options

The SDK supports several configuration options through the `TAVU_CONFIG` object:

```javascript
window.TAVU_CONFIG = {
  token: 'your-jwt-token-here',
  apiBaseUrl: 'https://your-domain.com' // Optional: defaults to current domain
};
```

### Configuration Options:
- **token** (required): Your JWT token from the profile page
- **apiBaseUrl** (optional): Custom API endpoint URL

## How It Works

### 1. Token Generation
- Users visit their profile page
- Click "Generate SDK Token" in the "Website Translator SDK (Testing)" section
- A long-lived JWT token (1 year) is generated and displayed
- The token contains the user's ID and is signed with the SDK_JWT_SECRET

### 2. SDK Integration
- Users copy the provided JavaScript snippet
- Paste it into their website before the closing `</body>` tag
- The SDK automatically creates a translation widget on the page

### 3. Translation Process
- Users click the language selector dropdown in the bottom-left corner
- Select a target language from the clean dropdown menu
- **Content translates immediately** when a language is selected
- The SDK extracts text, sends it to the API, and replaces content with translations
- Users can reset to original content by selecting English

## API Endpoints

### POST /api/sdk/generate-token
- **Authentication:** Firebase ID token (Bearer)
- **Response:** JWT token for SDK use
- **Expires:** 1 year

### POST /api/sdk/translate
- **Authentication:** SDK JWT token (Bearer)
- **Body:** `{ "texts": ["text1", "text2"], "targetLanguage": "es" }`
- **Response:** `{ "translations": ["translated1", "translated2"], ... }`

## Testing the SDK

### 1. Generate a Token
1. Log into your Tavu account
2. Go to Profile page
3. Scroll to "Website Translator SDK (Testing)" section
4. Click "Generate SDK Token"
5. Copy the provided code snippet

### 2. Test with the Sample Page
1. Open `test-sdk.html` in your browser
2. Replace `YOUR_JWT_TOKEN_HERE` with your actual token
3. Refresh the page
4. You should see a translation widget in the top-right corner
5. Select a language and click "Translate"

### 3. Test on Your Own Website
1. Add the code snippet to any HTML page
2. Ensure the token is correctly set
3. The widget should appear and function the same way

## SDK Features

- **Clean Dropdown Design:** Professional language selector that fits any website
- **Automatic Text Detection:** Intelligently finds and extracts user-facing text
- **Cultural Context:** Uses enhanced translation with cultural awareness
- **Real-time Translation:** Translates content without page reload
- **Instant Translation:** Content translates immediately when language is selected
- **Original Content Preservation:** Can restore original text by selecting English
- **Loading States:** Visual feedback during translation process
- **Responsive Design:** Works perfectly on desktop and mobile devices
- **Error Handling:** Graceful error handling with user notifications

## Supported Languages

The SDK supports 20+ languages including:
- English, Spanish, French, German, Italian, Portuguese
- Russian, Japanese, Korean, Chinese, Arabic, Hindi
- Dutch, Swedish, Danish, Norwegian, Finnish, Polish
- Turkish, Thai, Vietnamese

## Security Considerations

- JWT tokens are long-lived (1 year) for convenience
- Tokens are tied to specific users and cannot be shared
- Translation requests are rate-limited and validated
- No sensitive data is stored or logged

## Troubleshooting

### Common Issues

1. **"SDK_JWT_SECRET environment variable is not set"**
   - Ensure the environment variable is properly configured
   - Restart your application after adding the variable

2. **"Invalid or expired token"**
   - Generate a new token from your profile page
   - Ensure the token is correctly copied (no extra spaces/characters)

3. **Translation widget not appearing**
   - Check browser console for JavaScript errors
   - Ensure the SDK script is loaded before the configuration
   - Verify the token is properly set in TAVU_CONFIG

4. **Translation not working**
   - Check network requests in browser dev tools
   - Ensure the API endpoints are accessible
   - Verify the token has proper permissions

### Debug Mode

You can access the SDK's public API for debugging and programmatic control:

```javascript
// Check if SDK is loaded
console.log(window.TavuSDK);

// Get current language
console.log(window.TavuSDK.getCurrentLanguage());

// Set current language (will translate immediately)
window.TavuSDK.setCurrentLanguage('es');

// Check translation status
console.log(window.TavuSDK.isTranslating());

// Get supported languages
console.log(window.TavuSDK.getSupportedLanguages());

// Manual translation
window.TavuSDK.translate('fr'); // Translate to French

// Reset to original
window.TavuSDK.reset();

// Show custom notification
window.TavuSDK.showNotification('Custom message', 'info');
```

## Production Deployment

### CDN Setup
For production, host the SDK file on a CDN:

1. Upload `public/sdk/v1/tavu.js` to your CDN
2. Update the script src in the code snippet to point to your CDN
3. Ensure proper caching headers are set

### Performance Optimization
- The SDK is lightweight (~15KB minified)
- Uses efficient DOM traversal for text extraction
- Batches translation requests for better performance
- Includes built-in rate limiting and error handling

## Support

For issues or questions about the SDK implementation, check the browser console for error messages and ensure all environment variables are properly configured.
