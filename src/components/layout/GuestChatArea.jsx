"use client";

import { useState, useEffect, useRef, useCallback, useMemo, memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, MessageCircle, Users, Globe, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { sendGuestMessage, subscribeToGuestMessages, getChatParticipantCount, subscribeToChatParticipantCount } from '@/lib/firebase';
import { getMessageForLanguage } from '@/lib/translation';
import { LANGUAGE_NAMES } from '@/lib/languages';
import { cn } from '@/lib/utils';
import { usePerformanceOptimizations } from '@/hooks/use-performance-optimizations';
import { toast } from 'sonner';

// No mock messages - only real messages from Firebase

export const GuestChatArea = memo(function GuestChatArea({ roomId, guestName, language, user }) {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [participantCount, setParticipantCount] = useState(0);
  const [isTranslating, setIsTranslating] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const { createScrollHandler, isMobile } = usePerformanceOptimizations();

  // Debug logging

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ 
      behavior: isMobile ? "auto" : "smooth" 
    });
  }, [isMobile]);

  const throttledScrollToBottom = useMemo(
    () => createScrollHandler(scrollToBottom, 100),
    [scrollToBottom, createScrollHandler]
  );

  useEffect(() => {
    throttledScrollToBottom();
  }, [messages, throttledScrollToBottom]);

  useEffect(() => {
    // Focus on input when component mounts
    inputRef.current?.focus();
  }, []);

  // Subscribe to participant count
  useEffect(() => {
    let unsubscribe = null;
    
    if (roomId) {
      unsubscribe = subscribeToChatParticipantCount(roomId, (count) => {
        setParticipantCount(count);
      });
    } else {
      setParticipantCount(0);
    }

    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, [roomId]);

  // Subscribe to real-time messages
  useEffect(() => {
    if (!roomId) return;

    const unsubscribe = subscribeToGuestMessages(roomId, (firebaseMessages) => {
      
      const formattedMessages = firebaseMessages.map(msg => ({
        id: msg.id,
        type: msg.senderType,
        content: msg.content,
        timestamp: msg.createdAt?.toDate() || new Date(),
        sender: msg.senderName,
        originalLanguage: msg.originalLanguage,
        translations: msg.translations || {}
      }));
      
      setMessages(formattedMessages);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [roomId]);

  const handleSendMessage = useCallback(async () => {
    if (!newMessage.trim() || !user) return;

    const messageContent = newMessage.trim();
    setNewMessage('');
    setIsTranslating(true);

    try {
      // Fetch room languages for translation with better error handling
      let roomLanguages = [];
      try {
        // Create a timeout controller for better browser compatibility
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000);
        
        const response = await fetch(`/api/guest-chat?roomId=${roomId}`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
          signal: controller.signal
        });
        
        clearTimeout(timeoutId);
        
        if (response.ok) {
          const data = await response.json();
          roomLanguages = data.room?.languages || [];
        } else {
          console.warn('Failed to fetch room languages, using fallback');
        }
      } catch (error) {
        console.error('Error fetching room languages:', error);
        // Continue without room languages - translation will still work with sender's language
      }

      await sendGuestMessage(roomId, {
        senderType: 'guest',
        senderName: guestName,
        senderUid: user.uid,
        content: messageContent,
        originalLanguage: language,
        userLanguage: language
      }, roomLanguages);
    } catch (error) {
      console.error('Error sending message:', error);
      // Restore the message if sending failed
      setNewMessage(messageContent);
      // Show user-friendly error message
      toast.error('Failed to send message', {
        description: 'Please check your connection and try again.',
        duration: 4000,
      });
    } finally {
      setIsTranslating(false);
    }
  }, [newMessage, user, roomId, guestName, language]);

  const handleKeyPress = useCallback((e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  }, [handleSendMessage]);

  const formatTime = (timestamp) => {
    if (timestamp instanceof Date) {
      return timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getLanguageFlag = (langCode) => {
    const flags = {
      'en': '🇺🇸', 'es': '🇪🇸', 'fr': '🇫🇷', 'de': '🇩🇪',
      'it': '🇮🇹', 'pt': '🇵🇹', 'zh': '🇨🇳', 'ja': '🇯🇵',
      'ko': '🇰🇷', 'ar': '🇸🇦', 'hi': '🇮🇳', 'ru': '🇷🇺'
    };
    return flags[langCode] || '🌐';
  };

  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-background via-background to-primary/5">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-background/80 backdrop-blur-sm border-b border-border/50 p-4"
      >
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
              <MessageCircle className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h1 className="font-semibold">Family Chat</h1>
              <p className="text-sm text-muted-foreground">
                Connected as <span className="font-medium">{guestName}</span>
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="gap-1">
              <Globe className="w-3 h-3" />
              {getLanguageFlag(language)}
            </Badge>
            <Badge 
              variant={participantCount >= 4 ? "destructive" : participantCount >= 3 ? "default" : "outline"} 
              className="gap-1"
            >
              <Users className="w-3 h-3" />
              {participantCount}/4
            </Badge>
          </div>
        </div>
      </motion.div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="max-w-4xl mx-auto space-y-4">
          {isLoading ? (
            <div className="flex items-center justify-center h-64">
              <div className="text-center">
                <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-muted-foreground">Loading messages...</p>
              </div>
            </div>
          ) : (
            <AnimatePresence>
              {messages.map((message, index) => {
              if (message.type === 'system') {
                return (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="text-center"
                  >
                    <div className="inline-flex items-center gap-2 px-3 py-1 bg-muted/50 rounded-full text-sm text-muted-foreground">
                      <MessageCircle className="w-3 h-3" />
                      {message.content}
                    </div>
                  </motion.div>
                );
              }

              const isGuest = message.type === 'guest';
              const isHost = message.type === 'host';
              
              // Check if we should show sender name for host messages
              const showSenderName = isHost && (
                index === 0 || messages[index - 1].type !== 'host'
              );
              
              // Get the appropriate message content for the current user's language
              // Since this is GuestChatArea, the current user is always a guest
              const userLanguage = language; // Guest uses their selected language
              const messageContent = getMessageForLanguage(message, userLanguage);
              
              return (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className={cn(
                    "flex gap-3",
                    isGuest ? "justify-end" : "justify-start"
                  )}
                >
                  {!isGuest && (
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="text-xs">
                        {isHost ? 'M' : 'G'}
                      </AvatarFallback>
                    </Avatar>
                  )}
                  
                  <div className="max-w-[70%] space-y-1">
                    {/* Show sender name for host messages */}
                    {showSenderName && (
                      <p className="text-xs text-muted-foreground px-1">
                        {message.sender}
                      </p>
                    )}
                    
                    <div className={cn(
                      "rounded-lg px-4 py-2 chat-message",
                      isGuest 
                        ? "bg-primary text-primary-foreground" 
                        : "bg-muted"
                    )}>
                      <p className="text-sm message-content">{messageContent.content}</p>
                      
                      {/* Translation indicator */}
                      {messageContent.isTranslated && (
                        <div className="mt-1 text-xs opacity-70">
                          <span className="inline-flex items-center gap-1">
                            🌐 Translated from {LANGUAGE_NAMES[messageContent.originalLanguage] || messageContent.originalLanguage}
                          </span>
                        </div>
                      )}
                    </div>
                    
                    <div className={cn(
                      "text-xs",
                      isGuest ? "text-right" : "text-left"
                    )}>
                      <span className={cn(
                        isGuest ? "text-primary-foreground/70" : "text-muted-foreground"
                      )}>
                        {formatTime(message.timestamp)}
                      </span>
                    </div>
                  </div>
                  
                  {isGuest && (
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="text-xs bg-primary text-primary-foreground">
                        {guestName.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  )}
                </motion.div>
              );
            })}
            </AnimatePresence>
          )}

          {/* Typing indicator */}
          {isTyping && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex gap-3 justify-start"
            >
              <Avatar className="h-8 w-8">
                <AvatarFallback className="text-xs">M</AvatarFallback>
              </Avatar>
              <div className="bg-muted rounded-lg px-4 py-2">
                <div className="flex items-center gap-1">
                  <div className="flex gap-1">
                    <motion.div
                      className="w-2 h-2 bg-muted-foreground rounded-full"
                      animate={{ opacity: [0.4, 1, 0.4] }}
                      transition={{ duration: 1.5, repeat: Infinity, delay: 0 }}
                    />
                    <motion.div
                      className="w-2 h-2 bg-muted-foreground rounded-full"
                      animate={{ opacity: [0.4, 1, 0.4] }}
                      transition={{ duration: 1.5, repeat: Infinity, delay: 0.2 }}
                    />
                    <motion.div
                      className="w-2 h-2 bg-muted-foreground rounded-full"
                      animate={{ opacity: [0.4, 1, 0.4] }}
                      transition={{ duration: 1.5, repeat: Infinity, delay: 0.4 }}
                    />
                  </div>
                  <span className="text-xs text-muted-foreground ml-2">Maria is typing...</span>
                </div>
              </div>
            </motion.div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Message Input */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-background/80 backdrop-blur-sm border-t border-border/50 p-4"
      >
        <div className="max-w-4xl mx-auto">
          <div className="flex gap-3">
            <Input
              ref={inputRef}
              placeholder={`Type your message in ${language.toUpperCase()}...`}
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              className="flex-1"
              disabled={isTyping}
              maxLength={100}
            />
            <Button
              onClick={handleSendMessage}
              disabled={!newMessage.trim() || isTyping || isTranslating || newMessage.length > 100}
              variant="outline"
            >
              {isTranslating ? (
                <>
                  <div className="w-4 h-4 border-2 border-current/20 border-t-current rounded-full animate-spin mr-2" />
                  Translating...
                </>
              ) : (
                'Send'
              )}
            </Button>
          </div>
          
          {/* Language indicator and character count */}
          <div className="flex items-center justify-between mt-2">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Globe className="w-3 h-3" />
              <span>Messages will be translated automatically</span>
            </div>
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <span className={newMessage.length > 90 ? "text-orange-500" : newMessage.length > 100 ? "text-red-500" : ""}>
                {newMessage.length}/100
              </span>
              <div className="flex items-center gap-1">
                <span>Your language:</span>
                <Badge variant="outline" className="gap-1">
                  {getLanguageFlag(language)}
                  {language.toUpperCase()}
                </Badge>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
});
