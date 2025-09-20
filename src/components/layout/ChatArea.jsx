"use client";

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { CheckCircle, Globe, Copy, Share2, Users, ArrowLeft, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { SecureAvatar } from '@/components/ui/SecureAvatar';
import StatusIndicator from '@/components/ui/StatusIndicator';
import { Badge } from '@/components/ui/badge';
import { sendGuestMessage, subscribeToGuestMessages, sendGroupMessage, onGroupMessagesSnapshot } from '@/lib/firebase';
import useUserStore from '@/lib/stores/useUserStore';
import { getMessageForLanguage } from '@/lib/translation';
import { LANGUAGE_NAMES } from '@/lib/languages';
import { cn } from '@/lib/utils';

// No mock chat data - only guest chats

export function ChatArea({ selectedConversation, onBackToList, onCreateGuestChat }) {
  const [message, setMessage] = useState('');
  const [guestMessages, setGuestMessages] = useState([]);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const user = useUserStore(state => state.user);
  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);

  // No mock chat data - only guest chats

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
          sender: selectedConversation.groupData?.members?.find(m => m.id === msg.senderId)?.full_name || 'Unknown'
        }));
        
        setGuestMessages(formattedMessages);
        setIsLoadingMessages(false);
      });

      return () => unsubscribe();
    } else {
      setGuestMessages([]);
    }
  }, [selectedConversation]);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ 
        behavior: 'smooth',
        block: 'end'
      });
    }
  }, [guestMessages]);

  // Smooth scroll to bottom function
  const scrollToBottom = () => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ 
        behavior: 'smooth',
        block: 'end'
      });
    }
  };

  const handleSendMessage = async () => {
    if (message.trim()) {
      if (selectedConversation?.isGuestChat && selectedConversation.guestChatId && user) {
        // Send message to guest chat
        try {
          await sendGuestMessage(selectedConversation.guestChatId, {
            senderType: 'host',
            senderName: user.full_name || 'Host',
            senderUid: user.id,
            content: message.trim(),
            originalLanguage: 'en'
          });
          setMessage('');
          // Smooth scroll to bottom after sending
          setTimeout(scrollToBottom, 100);
        } catch (error) {
        }
      } else if (selectedConversation?.isDirectChat && selectedConversation.conversationId && user) {
        // Handle direct conversation message
        try {
          await sendGuestMessage(selectedConversation.conversationId, {
            senderType: 'user',
            senderName: user.full_name || 'User',
            senderId: user.id,
            content: message.trim(),
            originalLanguage: user.preferred_language || 'en'
          });
          setMessage('');
          // Smooth scroll to bottom after sending
          setTimeout(scrollToBottom, 100);
        } catch (error) {
          console.error('Error sending direct message:', error);
        }
      } else if (selectedConversation?.isGroupChat && selectedConversation.groupId && user) {
        // Handle group chat message
        try {
          await sendGroupMessage(selectedConversation.groupId, user.id, message.trim());
          setMessage('');
          // Smooth scroll to bottom after sending
          setTimeout(scrollToBottom, 100);
        } catch (error) {
          console.error('Error sending group message:', error);
        }
      } else {
        // Handle other conversation types
        setMessage('');
      }
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  if (!selectedConversation) {
    return (
      <div className="flex flex-col h-full bg-background/50 backdrop-blur-sm border border-border/50 rounded-xl shadow-lg">
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="text-center text-muted-foreground max-w-md">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="mb-6"
            >
              <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center">
                <MessageCircle className="w-12 h-12 text-primary/60" />
              </div>
            </motion.div>
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.2, ease: "easeOut" }}
            >
              <h3 className="text-xl font-semibold mb-3 text-foreground">Welcome to Tavu</h3>
              <p className="text-sm leading-relaxed mb-6">
                Select a conversation from the sidebar to start chatting, or create a new guest chat to begin.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-2"
                  onClick={onCreateGuestChat}
                >
                  <MessageCircle className="w-4 h-4" />
                  Create Guest Chat
                </Button>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-background/50 backdrop-blur-sm border border-border/50 rounded-xl shadow-lg">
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
            <p className="text-sm text-muted-foreground">
              {selectedConversation.isGuestChat ? 'Guest Chat' : 
               selectedConversation.isGroupChat ? 'Group Chat' :
               selectedConversation.isDirectChat ? 'Direct Chat' : 'Unassigned'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {selectedConversation.isGuestChat && (
            <Button 
              variant="outline" 
              size="sm" 
              className="gap-2 hidden sm:flex"
              onClick={() => navigator.clipboard.writeText(selectedConversation.url)}
            >
              <Copy className="h-4 w-4" />
              Copy Link
            </Button>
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
              <div className="flex items-center justify-center h-32">
                <div className="text-center">
                  <div className="w-6 h-6 border-2 border-primary/20 border-t-primary rounded-full animate-spin mx-auto mb-2"></div>
                  <p className="text-sm text-muted-foreground">Loading messages...</p>
                </div>
              </div>
            ) : guestMessages.length > 0 ? (
              <AnimatePresence>
                {guestMessages.map((msg, index) => {
                  const isCurrentUser = selectedConversation.isDirectChat 
                    ? msg.senderId === user?.id 
                    : selectedConversation.isGroupChat
                    ? msg.senderId === user?.id
                    : msg.type === 'host';
                  
                  // For group chats, check if we should show sender name
                  const showSenderName = selectedConversation.isGroupChat && !isCurrentUser && (
                    index === 0 || guestMessages[index - 1].senderId !== msg.senderId
                  );
                  
                  // Get the appropriate message content for the current user's language
                  const userLanguage = user?.preferred_language || 'en';
                  const messageContent = getMessageForLanguage(msg, userLanguage);
                  
                  return (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, y: 20, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ 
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
                        {/* Show sender name for group chats */}
                        {showSenderName && (
                          <p className="text-xs text-muted-foreground px-1">
                            {msg.sender}
                          </p>
                        )}
                        
                        <motion.div 
                          className={cn(
                            "rounded-lg px-4 py-2",
                            isCurrentUser 
                              ? "bg-primary text-primary-foreground" 
                              : "bg-muted"
                          )}
                          whileHover={{ scale: 1.02 }}
                          transition={{ type: "spring", stiffness: 400, damping: 25 }}
                        >
                          <p className="text-sm">{messageContent.content}</p>
                          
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
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 25 }}
      >
        <div className="space-y-3">
          <motion.div
            whileFocus={{ scale: 1.01 }}
            transition={{ type: "spring", stiffness: 400, damping: 25 }}
          >
            <Input
              placeholder="Enter your message..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              className="w-full transition-all duration-200"
              maxLength={100}
            />
          </motion.div>
          
          {/* Character count */}
          <div className="flex justify-end">
            <span className={`text-xs ${message.length > 90 ? "text-orange-500" : message.length > 100 ? "text-red-500" : "text-muted-foreground"}`}>
              {message.length}/100
            </span>
          </div>
          
          {/* Send Button */}
          <div className="flex justify-end">
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              transition={{ type: "spring", stiffness: 400, damping: 25 }}
            >
              <Button 
                onClick={handleSendMessage}
                disabled={!message.trim() || message.length > 100}
                variant="outline"
                className="transition-all duration-200"
              >
                Send
              </Button>
            </motion.div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}


//sdadsadsa