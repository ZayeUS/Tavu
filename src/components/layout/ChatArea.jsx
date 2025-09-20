"use client";

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, Globe, Copy, Share2, Users, ArrowLeft, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { sendGuestMessage, subscribeToGuestMessages } from '@/lib/firebase';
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

  // No mock chat data - only guest chats

  // Subscribe to guest chat messages when a guest chat is selected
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
    } else {
      setGuestMessages([]);
    }
  }, [selectedConversation]);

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
        } catch (error) {
        }
      } else {
        // Handle regular conversation message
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
          <div>
            <h3 className="font-medium">
              {selectedConversation.name || `#${selectedConversation.id}`}
            </h3>
            <p className="text-sm text-muted-foreground">
              {selectedConversation.isGuestChat ? 'Guest Chat' : (selectedConversation.name ? 'Customer' : 'Unassigned')}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {selectedConversation.isGuestChat && (
            <>
              <Button 
                variant="outline" 
                size="sm" 
                className="gap-2 hidden sm:flex"
                onClick={() => navigator.clipboard.writeText(selectedConversation.url)}
              >
                <Copy className="h-4 w-4" />
                Copy Link
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                className="gap-2"
                onClick={() => window.open(selectedConversation.url, '_blank')}
              >
                <Share2 className="h-4 w-4" />
                <span className="hidden sm:inline">Open</span>
              </Button>
            </>
          )}
          {!selectedConversation.isGuestChat && (
            <Button variant="outline" size="sm" className="gap-2">
              <CheckCircle className="h-4 w-4" />
              <span className="hidden sm:inline">Mark as Solved</span>
            </Button>
          )}
        </div>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {selectedConversation?.isGuestChat ? (
          // Guest Chat Messages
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
                  const isHost = msg.type === 'host';
                  
                  // Get the appropriate message content for the current user's language
                  // ChatArea is used by hosts, so they should always see messages in English
                  const userLanguage = 'en'; // Host always uses English
                  const messageContent = getMessageForLanguage(msg, userLanguage);
                  
                  return (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className={cn(
                        "flex gap-3",
                        isHost ? "justify-end" : "justify-start"
                      )}
                    >
                      {!isHost && (
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="text-xs">
                            {msg.sender.charAt(0).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                      )}
                      
                      <div className="max-w-[70%] space-y-1">
                        <div className={cn(
                          "rounded-lg px-4 py-2",
                          isHost 
                            ? "bg-primary text-primary-foreground" 
                            : "bg-muted"
                        )}>
                          <p className="text-sm">{messageContent.content}</p>
                          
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
                          isHost ? "text-right" : "text-left"
                        )}>
                          <span className={cn(
                            isHost ? "text-primary-foreground/70" : "text-muted-foreground"
                          )}>
                            {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      </div>
                      
                      {isHost && (
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="text-xs bg-primary text-primary-foreground">
                            You
                          </AvatarFallback>
                        </Avatar>
                      )}
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            ) : (
              <div className="flex items-center justify-center h-32">
                <div className="text-center text-muted-foreground">
                  <Globe className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p className="text-sm">No messages yet</p>
                  <p className="text-xs mt-1">Share the link to start chatting with guests</p>
                </div>
              </div>
            )}
          </div>
        ) : (
          // No regular chat messages - only guest chats
          <div className="flex items-center justify-center h-32">
            <div className="text-center text-muted-foreground">
              <Globe className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p className="text-sm">No guest chat selected</p>
              <p className="text-xs mt-1">Select a guest chat from the sidebar</p>
            </div>
          </div>
        )}
      </div>

      {/* Message Input */}
      <div className="p-4 border-t border-border/50">
        <div className="space-y-3">
          <Input
            placeholder="Enter your message..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            className="w-full"
            maxLength={100}
          />
          
          {/* Character count */}
          <div className="flex justify-end">
            <span className={`text-xs ${message.length > 90 ? "text-orange-500" : message.length > 100 ? "text-red-500" : "text-muted-foreground"}`}>
              {message.length}/100
            </span>
          </div>
          
          {/* Send Button */}
          <div className="flex justify-end">
            <Button 
              onClick={handleSendMessage}
              disabled={!message.trim() || message.length > 100}
              variant="outline"
            >
              Send
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
