"use client";

import { useState, useCallback } from 'react';
import { useEnhancedTranslation, useBusinessTranslation, useCasualTranslation } from '@/hooks/use-enhanced-translation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { Languages, Zap, Brain, Star, Info } from 'lucide-react';

const LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Spanish' },
  { code: 'fr', name: 'French' },
  { code: 'de', name: 'German' },
  { code: 'it', name: 'Italian' },
  { code: 'pt', name: 'Portuguese' },
  { code: 'ja', name: 'Japanese' },
  { code: 'ko', name: 'Korean' },
  { code: 'zh', name: 'Chinese' },
  { code: 'ar', name: 'Arabic' },
  { code: 'ru', name: 'Russian' },
  { code: 'hi', name: 'Hindi' }
];

const CONTEXTS = [
  { value: 'general', label: 'General', description: 'Everyday conversation' },
  { value: 'business', label: 'Business', description: 'Professional communication' },
  { value: 'casual', label: 'Casual', description: 'Informal, friendly chat' },
  { value: 'academic', label: 'Academic', description: 'Scholarly, formal writing' },
  { value: 'technical', label: 'Technical', description: 'Technical documentation' }
];

const TONES = [
  { value: 'neutral', label: 'Neutral', description: 'Balanced, objective' },
  { value: 'formal', label: 'Formal', description: 'Respectful, professional' },
  { value: 'informal', label: 'Informal', description: 'Casual, relaxed' },
  { value: 'friendly', label: 'Friendly', description: 'Warm, encouraging' }
];

export function EnhancedTranslationDemo() {
  const [text, setText] = useState('');
  const [fromLanguage, setFromLanguage] = useState('en');
  const [toLanguage, setToLanguage] = useState('es');
  const [context, setContext] = useState('general');
  const [tone, setTone] = useState('neutral');
  const [includeAnalysis, setIncludeAnalysis] = useState(true);
  const [includeQualityScore, setIncludeQualityScore] = useState(true);
  
  const [result, setResult] = useState(null);
  const [isTranslating, setIsTranslating] = useState(false);

  const { translate, analyzeText } = useEnhancedTranslation();
  const { translate: businessTranslate } = useBusinessTranslation();
  const { translate: casualTranslate } = useCasualTranslation();

  const handleTranslate = useCallback(async () => {
    if (!text.trim()) return;

    setIsTranslating(true);
    try {
      const translationResult = await translate({
        text,
        fromLanguage,
        toLanguage,
        context,
        tone,
        includeAnalysis,
        includeQualityScore
      });

      setResult(translationResult);
    } catch (error) {
      console.error('Translation error:', error);
    } finally {
      setIsTranslating(false);
    }
  }, [text, fromLanguage, toLanguage, context, tone, includeAnalysis, includeQualityScore, translate]);

  const handleBusinessTranslate = useCallback(async () => {
    if (!text.trim()) return;

    setIsTranslating(true);
    try {
      const translationResult = await businessTranslate({
        text,
        fromLanguage,
        toLanguage,
        includeAnalysis: true,
        includeQualityScore: true
      });

      setResult(translationResult);
    } catch (error) {
      console.error('Business translation error:', error);
    } finally {
      setIsTranslating(false);
    }
  }, [text, fromLanguage, toLanguage, businessTranslate]);

  const handleCasualTranslate = useCallback(async () => {
    if (!text.trim()) return;

    setIsTranslating(true);
    try {
      const translationResult = await casualTranslate({
        text,
        fromLanguage,
        toLanguage,
        includeAnalysis: true,
        includeQualityScore: true
      });

      setResult(translationResult);
    } catch (error) {
      console.error('Casual translation error:', error);
    } finally {
      setIsTranslating(false);
    }
  }, [text, fromLanguage, toLanguage, casualTranslate]);

  const getQualityColor = (score) => {
    if (score >= 8) return 'text-green-600';
    if (score >= 6) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getQualityLabel = (score) => {
    if (score >= 8) return 'Excellent';
    if (score >= 6) return 'Good';
    if (score >= 4) return 'Fair';
    return 'Poor';
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold flex items-center justify-center gap-2">
          <Brain className="h-8 w-8 text-primary" />
          Enhanced Translation Demo
        </h1>
        <p className="text-muted-foreground">
          Experience AI-powered translation with cultural context awareness
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Languages className="h-5 w-5" />
            Translation Settings
          </CardTitle>
          <CardDescription>
            Configure the translation context and tone for optimal results
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">From Language</label>
              <Select value={fromLanguage} onValueChange={setFromLanguage}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {LANGUAGES.map((lang) => (
                    <SelectItem key={lang.code} value={lang.code}>
                      {lang.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">To Language</label>
              <Select value={toLanguage} onValueChange={setToLanguage}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {LANGUAGES.map((lang) => (
                    <SelectItem key={lang.code} value={lang.code}>
                      {lang.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Context</label>
              <Select value={context} onValueChange={setContext}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CONTEXTS.map((ctx) => (
                    <SelectItem key={ctx.value} value={ctx.value}>
                      <div>
                        <div className="font-medium">{ctx.label}</div>
                        <div className="text-xs text-muted-foreground">{ctx.description}</div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Tone</label>
              <Select value={tone} onValueChange={setTone}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TONES.map((t) => (
                    <SelectItem key={t.value} value={t.value}>
                      <div>
                        <div className="font-medium">{t.label}</div>
                        <div className="text-xs text-muted-foreground">{t.description}</div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={includeAnalysis}
                onChange={(e) => setIncludeAnalysis(e.target.checked)}
                className="rounded"
              />
              <span className="text-sm">Include cultural analysis</span>
            </label>
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={includeQualityScore}
                onChange={(e) => setIncludeQualityScore(e.target.checked)}
                className="rounded"
              />
              <span className="text-sm">Include quality score</span>
            </label>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Text to Translate</CardTitle>
          <CardDescription>
            Enter text with idioms, slang, or cultural expressions to see the enhanced translation
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea
            placeholder="Try: 'It's raining cats and dogs!' or 'Break a leg!' or 'That's cool!'"
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="min-h-[100px]"
          />
          
          <div className="flex flex-wrap gap-2">
            <Button onClick={handleTranslate} disabled={isTranslating || !text.trim()}>
              {isTranslating ? (
                <>
                  <Zap className="h-4 w-4 mr-2 animate-spin" />
                  Translating...
                </>
              ) : (
                <>
                  <Brain className="h-4 w-4 mr-2" />
                  Enhanced Translate
                </>
              )}
            </Button>
            
            <Button 
              variant="outline" 
              onClick={handleBusinessTranslate} 
              disabled={isTranslating || !text.trim()}
            >
              Business Translate
            </Button>
            
            <Button 
              variant="outline" 
              onClick={handleCasualTranslate} 
              disabled={isTranslating || !text.trim()}
            >
              Casual Translate
            </Button>
          </div>
        </CardContent>
      </Card>

      {result && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Star className="h-5 w-5" />
              Translation Result
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Original</label>
              <div className="p-3 bg-muted rounded-lg">
                <p className="text-sm">{text}</p>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Translation</label>
              <div className="p-3 bg-primary/5 border border-primary/20 rounded-lg">
                <p className="text-sm font-medium">{result.translation}</p>
              </div>
            </div>

            {result.qualityScore && (
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Quality Score</label>
                <div className="flex items-center gap-2">
                  <Badge 
                    variant="outline" 
                    className={cn("font-medium", getQualityColor(result.qualityScore.score))}
                  >
                    {result.qualityScore.score}/10 - {getQualityLabel(result.qualityScore.score)}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {result.qualityScore.comments}
                  </span>
                </div>
              </div>
            )}

            {result.analysis && (
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Cultural Analysis</label>
                <div className="p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg space-y-2">
                  <div className="flex flex-wrap gap-2">
                    {result.analysis.hasIdioms && (
                      <Badge variant="secondary">Contains Idioms</Badge>
                    )}
                    {result.analysis.hasSlang && (
                      <Badge variant="secondary">Contains Slang</Badge>
                    )}
                    {result.analysis.hasCulturalReferences && (
                      <Badge variant="secondary">Cultural References</Badge>
                    )}
                    {result.analysis.hasMetaphors && (
                      <Badge variant="secondary">Metaphors</Badge>
                    )}
                  </div>
                  
                  {result.analysis.expressions.length > 0 && (
                    <div>
                      <p className="text-xs font-medium text-muted-foreground mb-1">Identified Expressions:</p>
                      <div className="flex flex-wrap gap-1">
                        {result.analysis.expressions.map((expr, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {expr}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  <div className="flex items-center gap-2">
                    <Info className="h-3 w-3 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">
                      Complexity: {result.analysis.complexity}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Example Texts to Try</CardTitle>
          <CardDescription>
            Click on any example to see how cultural expressions are handled
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[
              "It's raining cats and dogs!",
              "Break a leg at your presentation!",
              "That's cool, I'm totally down for that",
              "I'm feeling under the weather today",
              "It's a piece of cake, don't worry",
              "She's the apple of my eye",
              "We're in the same boat here",
              "That's the last straw!"
            ].map((example, index) => (
              <Button
                key={index}
                variant="outline"
                size="sm"
                onClick={() => setText(example)}
                className="justify-start text-left h-auto p-3"
              >
                <span className="text-sm">{example}</span>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
