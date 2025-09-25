"use client";

import { useState, useEffect, useRef, useCallback, useMemo, memo } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { CheckCircle, Globe, Copy, Share2, Users, ArrowLeft, MessageCircle, Check, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { SecureAvatar } from '@/components/ui/SecureAvatar';
import StatusIndicator from '@/components/ui/StatusIndicator';
import { Badge } from '@/components/ui/badge';
import { sendGuestMessage, subscribeToGuestMessages, sendGroupMessage, onGroupMessagesSnapshot, getChatParticipantCount, subscribeToChatParticipantCount } from '@/lib/firebase';
import useUserStore from '@/lib/stores/useUserStore';
import { getMessageForLanguage } from '@/lib/translation';
import { LANGUAGE_NAMES } from '@/lib/languages';
import { cn } from '@/lib/utils';
import { useIsMobile } from '@/hooks/use-mobile';
import { usePerformanceOptimizations } from '@/hooks/use-performance-optimizations';
import { MessageSkeleton, GuestChatSkeleton } from '@/components/ui/SkeletonLoaders';
import { SwipeToReplyMessage } from '@/components/ui/TouchGestures';
import { useOptimisticMessageSender } from '@/hooks/use-optimistic-ui';
import { toast } from 'sonner';

// No mock chat data - only guest chats

export const ChatArea = memo(function ChatArea({ selectedConversation, onBackToList, onCreateGuestChat }) {
  const [message, setMessage] = useState('');
  const [guestMessages, setGuestMessages] = useState([]);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [participantCount, setParticipantCount] = useState(0);
  const [copySuccess, setCopySuccess] = useState(false);
  const user = useUserStore(state => state.user);
  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const isMobile = useIsMobile();
  const { createScrollHandler, performanceSettings } = usePerformanceOptimizations();
  
  // Optimistic message sending
  const { sendMessage: optimisticSendMessage, isSending, pendingMessages } = useOptimisticMessageSender(
    selectedConversation?.id
  );

  // Copy link function with animation - optimized with useCallback
  const handleCopyLink = useCallback(async () => {
    if (selectedConversation?.url) {
      try {
        await navigator.clipboard.writeText(selectedConversation.url);
        setCopySuccess(true);
        setTimeout(() => setCopySuccess(false), 2000);
      } catch (err) {
        // Fallback for older browsers
        const textArea = document.createElement('textarea');
        textArea.value = selectedConversation.url;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        setCopySuccess(true);
        setTimeout(() => setCopySuccess(false), 2000);
      }
    }
  }, [selectedConversation?.url]);

  // No mock chat data - only guest chats

  // Subscribe to participant count for guest chats
  useEffect(() => {
    let unsubscribe = null;
    
    if (selectedConversation?.isGuestChat && selectedConversation.guestChatId) {
      unsubscribe = subscribeToChatParticipantCount(selectedConversation.guestChatId, (count) => {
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
  }, [selectedConversation]);

  // Subscribe to messages when a conversation is selected
  useEffect(() => {
    if (selectedConversation?.isGuestChat && selectedConversation.guestChatId) {
      setIsLoadingMessages(true);
      
      const unsubscribe = subscribeToGuestMessages(selectedConversation.guestChatId, (firebaseMessages) => {
        const formattedMessages = firebaseMessages.map(msg => ({
          id: msg.id,
          type: msg.senderType,
          content: msg.content,
          timestamp: msg.createdAt?.toDate() || new Date(),
          sender: msg.senderName,
          originalLanguage: msg.originalLanguage,
          translations: msg.translations || {}
        }));
        
        setGuestMessages(formattedMessages);
        setIsLoadingMessages(false);
      });

      return () => unsubscribe();
    } else if (selectedConversation?.isDirectChat && selectedConversation.conversationId) {
      setIsLoadingMessages(true);
      
      const unsubscribe = subscribeToGuestMessages(selectedConversation.conversationId, (firebaseMessages) => {
        const formattedMessages = firebaseMessages.map(msg => ({
          id: msg.id,
          type: msg.senderType,
          content: msg.content,
          timestamp: msg.createdAt?.toDate() || new Date(),
          sender: msg.senderName,
          senderId: msg.senderId,
          originalLanguage: msg.originalLanguage,
          translations: msg.translations || {}
        }));
        
        setGuestMessages(formattedMessages);
        setIsLoadingMessages(false);
      });

      return () => unsubscribe();
    } else if (selectedConversation?.isGroupChat && selectedConversation.groupId) {
      setIsLoadingMessages(true);
      
      const unsubscribe = onGroupMessagesSnapshot(selectedConversation.groupId, (firebaseMessages) => {
        const formattedMessages = firebaseMessages.map(msg => ({
          id: msg.id,
          type: 'user',
          content: msg.content,
          timestamp: msg.createdAt?.toDate() || new Date(),
          senderId: msg.senderId,
          sender: selectedConversation.groupData?.members?.find(m => m.id === msg.senderId)?.full_name || 'Unknown',
          originalLanguage: msg.originalLanguage || 'en',
          translations: msg.translations || {}
        }));
        
        setGuestMessages(formattedMessages);
        setIsLoadingMessages(false);
      });

      return () => unsubscribe();
    } else {
      setGuestMessages([]);
    }
  }, [selectedConversation]);

  // Optimized auto-scroll to bottom when new messages arrive
  const scrollToBottom = useCallback(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ 
        behavior: isMobile ? 'auto' : 'smooth',
        block: 'end'
      });
    }
  }, [isMobile]);

  const throttledScrollToBottom = useMemo(
    () => createScrollHandler(scrollToBottom, 100),
    [scrollToBottom, createScrollHandler]
  );

  useEffect(() => {
    throttledScrollToBottom();
  }, [guestMessages, throttledScrollToBottom]);


  const handleSendMessage = useCallback(async () => {
    if (message.trim()) {
      if (selectedConversation?.isGuestChat && selectedConversation.guestChatId && user) {
        // Send message to guest chat
        try {
          // Fetch room languages for translation with better error handling
          let roomLanguages = [];
          try {
            // Create a timeout controller for better browser compatibility
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 5000);
            
            const response = await fetch(`/api/guest-chat?roomId=${selectedConversation.guestChatId}`, {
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

          await sendGuestMessage(selectedConversation.guestChatId, {
            senderType: 'host',
            senderName: user.full_name || 'Host',
            senderUid: user.id,
            content: message.trim(),
            originalLanguage: user.preferred_language || 'en',
            userLanguage: user.preferred_language || 'en'
          }, roomLanguages);
          setMessage('');
          // Smooth scroll to bottom after sending
          setTimeout(scrollToBottom, 100);
        } catch (error) {
          console.error('Error sending guest chat message:', error);
          toast.error('Failed to send message', {
            description: 'Please check your connection and try again.',
            duration: 4000,
          });
        }
      } else if (selectedConversation?.isDirectChat && selectedConversation.conversationId && user) {
        // Handle direct conversation message
        try {
          // For direct chats, we need to get both users' languages
          const directChatLanguages = [
            user.preferred_language || 'en',
            selectedConversation.recipientLanguage || 'en'
          ].filter((lang, index, arr) => arr.indexOf(lang) === index); // Remove duplicates

          await sendGuestMessage(selectedConversation.conversationId, {
            senderType: 'user',
            senderName: user.full_name || 'User',
            senderId: user.id,
            content: message.trim(),
            originalLanguage: user.preferred_language || 'en',
            userLanguage: user.preferred_language || 'en'
          }, directChatLanguages);
          setMessage('');
          // Smooth scroll to bottom after sending
          setTimeout(scrollToBottom, 100);
        } catch (error) {
          console.error('Error sending direct message:', error);
          toast.error('Failed to send message', {
            description: 'Please check your connection and try again.',
            duration: 4000,
          });
        }
      } else if (selectedConversation?.isGroupChat && selectedConversation.groupId && user) {
        // Handle group chat message with automatic translation
        try {
          const senderLanguage = user.preferred_language || 'en';
          const groupMembers = selectedConversation.groupData?.members || [];
          await sendGroupMessage(
            selectedConversation.groupId, 
            user.id, 
            message.trim(), 
            senderLanguage, 
            groupMembers
          );
          setMessage('');
          // Smooth scroll to bottom after sending
          setTimeout(scrollToBottom, 100);
        } catch (error) {
          console.error('Error sending group message:', error);
          toast.error('Failed to send message', {
            description: 'Please check your connection and try again.',
            duration: 4000,
          });
        }
      } else {
        // Handle other conversation types
        setMessage('');
      }
    }
  }, [message, selectedConversation, user, scrollToBottom]);

  const handleKeyPress = useCallback((e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  }, [handleSendMessage]);

  if (!selectedConversation) {
    return (
      <div className="flex flex-col h-full w-full bg-background/50 backdrop-blur-sm border border-border/50 rounded-xl shadow-lg" style={{ minHeight: '100%' }}>
        <div className="flex-1 flex items-center justify-center p-8 w-full h-full">
          <div className="text-center text-muted-foreground w-full max-w-md">
            <div className="mb-6">
              <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center">
                <MessageCircle className="w-12 h-12 text-primary/60" />
              </div>
            </div>
            <div>
              <h3 className="text-xl font-semibold mb-3 text-foreground">Welcome to Tavu</h3>
              <p className="text-sm leading-relaxed mb-6">
                Select a conversation from the sidebar to start chatting, or create a new guest chat to begin.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Button
                  size="sm"
                  className="gap-2 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 rounded-full px-6"
                  onClick={onCreateGuestChat}
                >
                  <Plus className="w-4 h-4" />
                  New Chat
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-background/50 backdrop-blur-sm border border-border/50 rounded-xl shadow-lg" style={{ minHeight: '100%' }}>
      {/* Chat Header */}
      <div className="flex items-center justify-between p-4 border-b border-border/50">
        <div className="flex items-center gap-3">
          {/* Mobile Back Button */}
          <Button
            variant="ghost"
            size="icon"
            onClick={onBackToList}
            className="md:hidden h-8 w-8"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="sr-only">Back to conversations</span>
          </Button>
          
          {selectedConversation.isDirectChat && selectedConversation.recipientProfileUrl ? (
            <div className="relative">
              <SecureAvatar
                avatarKey={selectedConversation.recipientProfileUrl}
                fallbackText={selectedConversation.recipientName}
                className="h-10 w-10"
              />
              <StatusIndicator 
                userId={selectedConversation.recipientId} 
                className="absolute -bottom-1 -right-1"
                size="small"
              />
            </div>
          ) : selectedConversation.isGroupChat ? (
            <div className="h-10 w-10 rounded-lg bg-blue-100 dark:bg-blue-900/20 flex items-center justify-center">
              <Users className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
          ) : (
            <Avatar className="h-10 w-10">
              <AvatarFallback className={cn(
                "text-xs",
                selectedConversation.isGuestChat 
                  ? "bg-green-100 text-green-600 dark:bg-green-900/20 dark:text-green-400"
                  : "bg-primary/10 text-primary"
              )}>
                {selectedConversation.isGuestChat ? (
                  <Globe className="h-4 w-4" />
                ) : (
                  selectedConversation.avatar
                )}
              </AvatarFallback>
            </Avatar>
          )}
          <div>
            <h3 className="font-medium">
              {selectedConversation.name || `#${selectedConversation.id}`}
            </h3>
            <div className="flex items-center gap-2">
              <p className="text-sm text-muted-foreground">
                {selectedConversation.isGuestChat ? 'Guest Chat' : 
                 selectedConversation.isGroupChat ? 'Group Chat' :
                 selectedConversation.isDirectChat ? 'Direct Chat' : 'Unassigned'}
              </p>
              {selectedConversation.isGuestChat && participantCount > 0 && (
                <Badge 
                  variant={participantCount >= 4 ? "destructive" : participantCount >= 3 ? "default" : "secondary"} 
                  className="text-xs"
                >
                  <Users className="w-3 h-3 mr-1" />
                  {participantCount}/4
                </Badge>
              )}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {selectedConversation.isGuestChat && (
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Button 
                variant="outline" 
                size="sm" 
                className={cn(
                  "gap-2 hidden sm:flex transition-all duration-300 relative overflow-hidden",
                  copySuccess && "bg-green-50 border-green-200 text-green-700 dark:bg-green-900/20 dark:border-green-800 dark:text-green-400"
                )}
                onClick={handleCopyLink}
              >
                <motion.div
                  className="flex items-center gap-2"
                  key={copySuccess ? 'success' : 'copy'}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  transition={{ duration: 0.2 }}
                >
                  {copySuccess ? (
                    <>
                      <motion.div
                        initial={{ scale: 0, rotate: -180 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ 
                          type: "spring", 
                          stiffness: 500, 
                          damping: 25,
                          delay: 0.1 
                        }}
                      >
                        <Check className="h-4 w-4" />
                      </motion.div>
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      <span>Copy Link</span>
                    </>
                  )}
                </motion.div>
                
                {/* Success ripple effect */}
                {copySuccess && (
                  <motion.div
                    className="absolute inset-0 bg-green-100 dark:bg-green-900/30 rounded-md"
                    initial={{ scale: 0, opacity: 0.8 }}
                    animate={{ scale: 1.2, opacity: 0 }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                  />
                )}
              </Button>
            </motion.div>
          )}
        </div>
      </div>

      {/* Chat Messages */}
      <div 
        ref={messagesContainerRef}
        className="flex-1 overflow-y-auto p-4 space-y-4 scroll-smooth"
        style={{ scrollBehavior: 'smooth' }}
      >
        {(selectedConversation?.isGuestChat || selectedConversation?.isDirectChat || selectedConversation?.isGroupChat) ? (
          // Chat Messages (Guest or Direct)
          <div>
            {isLoadingMessages ? (
              <div className="p-4">
                <MessageSkeleton count={4} />
              </div>
            ) : guestMessages.length > 0 ? (
              <AnimatePresence>
                {guestMessages.map((msg, index) => {
                  const isCurrentUser = selectedConversation.isDirectChat 
                    ? msg.senderId === user?.id 
                    : selectedConversation.isGroupChat
                    ? msg.senderId === user?.id
                    : msg.type === 'host';
                  
                  // For group chats and guest chats, check if we should show sender name
                  const showSenderName = (selectedConversation.isGroupChat || selectedConversation.isGuestChat) && !isCurrentUser && (
                    index === 0 || guestMessages[index - 1].senderId !== msg.senderId
                  );
                  
                  // Get the appropriate message content for the current user's language
                  const userLanguage = user?.preferred_language || 'en';
                  const messageContent = getMessageForLanguage(msg, userLanguage);
                  
                  return (
                    <SwipeToReplyMessage
                      key={msg.id}
                      onReply={() => {
                        // Set the message as a reply
                        setMessage(`Replying to: ${messageContent.content.substring(0, 50)}... `);
                      }}
                    >
                      <motion.div
                        initial={isMobile ? { opacity: 1 } : { opacity: 0, y: 20, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={isMobile ? { duration: 0 } : { 
                          type: "spring",
                          stiffness: 300,
                          damping: 25,
                          delay: index * 0.05
                        }}
                        className={cn(
                          "flex gap-3",
                          isCurrentUser ? "justify-end" : "justify-start"
                        )}
                      >
                      {!isCurrentUser && (
                        <div className="flex flex-col items-center">
                          {showSenderName ? (
                            <SecureAvatar
                              avatarKey={selectedConversation.isGroupChat ? 
                                selectedConversation.groupData?.members?.find(m => m.id === msg.senderId)?.profile_url : 
                                undefined
                              }
                              fallbackText={msg.sender}
                              className="h-8 w-8 flex-shrink-0"
                            />
                          ) : (
                            <div className="w-8 h-8" /> // Spacer for alignment
                          )}
                        </div>
                      )}
                      
                      <div className="max-w-[70%] space-y-1">
                        {/* Show sender name for group chats and guest chats */}
                        {showSenderName && (
                          <p className="text-xs text-muted-foreground px-1">
                            {msg.sender}
                          </p>
                        )}
                        
                        <motion.div 
                          className={cn(
                            "rounded-lg px-4 py-2 chat-message",
                            isCurrentUser 
                              ? "bg-primary text-primary-foreground" 
                              : "bg-muted"
                          )}
                          whileHover={isMobile ? {} : { scale: 1.02 }}
                          transition={isMobile ? { duration: 0 } : { type: "spring", stiffness: 400, damping: 25 }}
                        >
                          <p className="text-sm message-content">{messageContent.content}</p>
                          
                          {/* Translation indicator */}
                          {messageContent.isTranslated && (
                            <div className="mt-1 text-xs opacity-70">
                              <span className="inline-flex items-center gap-1">
                                🌐 Translated from {LANGUAGE_NAMES[messageContent.originalLanguage] || messageContent.originalLanguage}
                              </span>
                            </div>
                          )}
                        </motion.div>
                        
                        <div className={cn(
                          "text-xs",
                          isCurrentUser ? "text-right" : "text-left"
                        )}>
                          <span className={cn(
                            isCurrentUser ? "text-primary-foreground/70" : "text-muted-foreground"
                          )}>
                            {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      </div>
                      
                      {isCurrentUser && (
                        <div className="flex flex-col items-center">
                          <SecureAvatar
                            avatarKey={user.profile_url}
                            fallbackText={user.full_name}
                            className="h-8 w-8 flex-shrink-0"
                          />
                        </div>
                      )}
                      </motion.div>
                    </SwipeToReplyMessage>
                  );
                })}
                {/* Scroll anchor */}
                <div ref={messagesEndRef} />
              </AnimatePresence>
            ) : (
              <div className="flex items-center justify-center h-32">
                <div className="text-center text-muted-foreground">
                  {selectedConversation.isDirectChat ? (
                    <>
                      <MessageCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p className="text-sm">Start a conversation</p>
                      <p className="text-xs mt-1">Send a message to begin chatting with {selectedConversation.name}</p>
                    </>
                  ) : selectedConversation.isGroupChat ? (
                    <>
                      <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p className="text-sm">No messages yet</p>
                      <p className="text-xs mt-1">Start the conversation in {selectedConversation.name}</p>
                    </>
                  ) : (
                    <>
                      <Globe className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p className="text-sm">No messages yet</p>
                      <p className="text-xs mt-1">Share the link to start chatting with guests</p>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        ) : (
          // No conversation selected
          <div className="flex items-center justify-center h-32">
            <div className="text-center text-muted-foreground">
              <Globe className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p className="text-sm">No conversation selected</p>
              <p className="text-xs mt-1">Select a conversation from the sidebar</p>
            </div>
          </div>
        )}
      </div>

      {/* Message Input */}
      <motion.div 
        className="p-4 border-t border-border/50"
        initial={isMobile ? { opacity: 1 } : { opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={isMobile ? { duration: 0 } : { type: "spring", stiffness: 300, damping: 25 }}
      >
        <div className="space-y-1">
          <motion.div
            whileFocus={isMobile ? {} : { scale: 1.01 }}
            transition={isMobile ? { duration: 0 } : { type: "spring", stiffness: 400, damping: 25 }}
            className="flex gap-3 items-end"
          >
            <textarea
              placeholder="Enter your message..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              className="flex-1 min-h-[40px] max-h-[120px] px-3 py-2 text-sm bg-background/50 border border-border/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/30 transition-all duration-200 resize-none"
              maxLength={100}
              rows={1}
              style={{
                height: 'auto',
                overflow: 'hidden'
              }}
              onInput={(e) => {
                e.target.style.height = 'auto';
                e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px';
              }}
            />
            <motion.div
              whileHover={isMobile ? {} : { scale: 1.05 }}
              whileTap={isMobile ? {} : { scale: 0.95 }}
              transition={isMobile ? { duration: 0 } : { type: "spring", stiffness: 400, damping: 25 }}
            >
              <Button 
                onClick={handleSendMessage}
                disabled={!message.trim() || message.length > 100}
                variant="outline"
                className="transition-all duration-200 h-10 px-4"
              >
                Send
              </Button>
            </motion.div>
          </motion.div>
          
          {/* Character count */}
          <div className="flex justify-end -mt-1">
            <span className={`text-xs ${message.length > 90 ? "text-orange-500" : message.length > 100 ? "text-red-500" : "text-muted-foreground"}`}>
              {message.length}/100
            </span>
          </div>
        </div>
      </motion.div>
    </div>
  );
});