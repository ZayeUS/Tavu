'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Copy, Check, MessageCircle, Globe } from 'lucide-react';
import { cn } from '@/lib/utils';

// Define demo messages and their translations
const DEMO_MESSAGES = {
  'Hello, how are you?': {
    'Spanish': 'Hola, ¿cómo estás?',
    'French': 'Bonjour, comment allez-vous?',
    'German': 'Hallo, wie geht es dir?',
    'Hindi': 'नमस्ते, आप कैसे हैं?'
  },
  'I love this product!': {
    'Spanish': '¡Me encanta este producto!',
    'French': 'J\'adore ce produit!',
    'German': 'Ich liebe dieses Produkt!',
    'Hindi': 'मुझे यह उत्पाद बहुत पसंद है!'
  },
  'Can we schedule a meeting?': {
    'Spanish': '¿Podemos programar una reunión?',
    'French': 'Pouvons-nous planifier une réunion?',
    'German': 'Können wir ein Meeting vereinbaren?',
    'Hindi': 'क्या हम एक बैठक निर्धारित कर सकते हैं?'
  }
};

const TARGET_LANGUAGES = [
  { code: 'es', name: 'Spanish', flag: '🇪🇸' },
  { code: 'fr', name: 'French', flag: '🇫🇷' },
  { code: 'de', name: 'German', flag: '🇩🇪' },
  { code: 'hi', name: 'Hindi', flag: '🇮🇳' },
];

export function InteractiveDemo() {
  const [selectedMessage, setSelectedMessage] = useState('Hello, how are you?');
  const [selectedLanguage, setSelectedLanguage] = useState('Spanish');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedText, setCopiedText] = useState('');

  const handleTranslate = async () => {
    setIsLoading(true);
    // Simulate API delay for realistic demo experience
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsLoading(false);
  };

  const handleCopyText = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedText(text);
      setTimeout(() => setCopiedText(''), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const translatedText = DEMO_MESSAGES[selectedMessage][selectedLanguage];

  return (
    <section className="py-16 sm:py-24 bg-slate-50 dark:bg-slate-900/50">
      <div className="container mx-auto max-w-6xl">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl mb-4">
            See it in Action
          </h2>
          <p className="text-lg text-muted-foreground mb-8">
            Experience real-time translation in a chat interface. See what you send vs what they receive.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Controls */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageCircle className="h-5 w-5" />
                  Demo Controls
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Message Selection */}
                <div>
                  <label className="text-sm font-medium mb-2 block">Choose a message:</label>
                  <div className="space-y-2">
                    {Object.keys(DEMO_MESSAGES).map(message => (
                      <Button
                        key={message}
                        variant={selectedMessage === message ? 'default' : 'outline'}
                        onClick={() => setSelectedMessage(message)}
                        className="w-full text-left justify-start h-auto p-3"
                      >
                        <span className="text-sm">{message}</span>
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Language Selection */}
                <div>
                  <label className="text-sm font-medium mb-2 block">Target language:</label>
                  <div className="grid grid-cols-2 gap-2">
                    {TARGET_LANGUAGES.map(lang => (
                      <Button
                        key={lang.code}
                        variant={selectedLanguage === lang.name ? 'default' : 'outline'}
                        onClick={() => setSelectedLanguage(lang.name)}
                        className="flex flex-col items-center gap-1 h-auto p-3"
                      >
                        <span className="text-lg">{lang.flag}</span>
                        <span className="text-xs">{lang.name}</span>
                      </Button>
                    ))}
                  </div>
                </div>

                <Button
                  onClick={handleTranslate}
                  disabled={isLoading}
                  className="w-full"
                >
                  {isLoading ? 'Translating...' : 'Send Message'}
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Chat Interface */}
          <div className="space-y-6">
            {/* What You See */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-green-600">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  What You See (English)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="text-sm text-green-700 dark:text-green-300 font-medium mb-1">You</p>
                      <p className="text-green-900 dark:text-green-100">{selectedMessage}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleCopyText(selectedMessage)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 h-8 w-8 p-0"
                    >
                      {copiedText === selectedMessage ? (
                        <Check className="h-4 w-4 text-green-600" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* What They See */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-blue-600">
                  <Globe className="h-5 w-5" />
                  What They See ({selectedLanguage})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="text-sm text-blue-700 dark:text-blue-300 font-medium mb-1 flex items-center gap-2">
                        <span>{TARGET_LANGUAGES.find(l => l.name === selectedLanguage)?.flag}</span>
                        You (translated)
                      </p>
                      {isLoading ? (
                        <div className="space-y-2">
                          <Skeleton className="h-4 w-full" />
                          <Skeleton className="h-4 w-3/4" />
                        </div>
                      ) : (
                        <p className="text-blue-900 dark:text-blue-100">{translatedText}</p>
                      )}
                    </div>
                    {!isLoading && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleCopyText(translatedText)}
                        className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 h-8 w-8 p-0"
                      >
                        {copiedText === translatedText ? (
                          <Check className="h-4 w-4 text-blue-600" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
}
