"use client";

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowLeft, MessageCircle, Send, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SecureAvatar } from '@/components/ui/SecureAvatar';
import StatusIndicator from '@/components/ui/StatusIndicator';
import { sendGuestMessage, subscribeToGuestMessages } from '@/lib/firebase';
import useUserStore from '@/lib/stores/useUserStore';
import { getMessageForLanguage } from '@/lib/translation';
import { LANGUAGE_NAMES } from '@/lib/languages';
import { cn } from '@/lib/utils';
import { auth } from '@/lib/firebase';

export default function DirectChatPage() {
  const params = useParams();
  const router = useRouter();
  const conversationId = params.conversationId;
  const user = useUserStore(state => state.user);
  
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [conversationData, setConversationData] = useState(null);
  const [otherUser, setOtherUser] = useState(null);

  useEffect(() => {
    if (conversationId && user) {
      fetchConversationData();
      subscribeToMessages();
    }
  }, [conversationId, user]);

  const fetchConversationData = async () => {
    try {
      const token = await auth.currentUser.getIdToken();
      const response = await fetch(`/api/conversations/${conversationId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setConversationData(data.conversation);
        setOtherUser(data.otherUser);
      } else {
        router.push('/dashboard');
      }
    } catch (error) {
      console.error('Error fetching conversation data:', error);
      router.push('/dashboard');
    } finally {
      setIsLoading(false);
    }
  };

  const subscribeToMessages = () => {
    if (!conversationId) return;

    const unsubscribe = subscribeToGuestMessages(conversationId, (firebaseMessages) => {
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
      
      setMessages(formattedMessages);
    });

    return () => unsubscribe();
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !user || isSending) return;

    setIsSending(true);
    try {
      const messageData = {
        content: newMessage.trim(),
        senderId: user.id,
        senderName: user.full_name,
        senderType: 'user',
        originalLanguage: user.preferred_language || 'en'
      };

      await sendGuestMessage(conversationId, messageData);
      setNewMessage('');
    } catch (error) {
      console.error('Error sending message:', error);
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="flex items-center gap-2 text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin" />
          Loading conversation...
        </div>
      </div>
    );
  }

  if (!conversationData || !otherUser) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <h2 className="text-lg font-semibold mb-2">Conversation not found</h2>
          <p className="text-muted-foreground mb-4">This conversation may have been deleted or you don't have access to it.</p>
          <Button onClick={() => router.push('/dashboard')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-full overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 2, ease: "easeOut" }}
          className="absolute inset-0 bg-gradient-radial from-primary/10 via-primary/5 to-transparent"
        />
        
        {/* Floating orbs */}
        <motion.div
          className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/8 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.2, 1],
            rotate: [0, 90, 0],
            x: [0, 30, -10, 0],
            y: [0, -20, 15, 0],
          }}
          transition={{
            duration: 20,
            ease: "easeInOut",
            repeat: Infinity,
          }}
        />
        
        <motion.div
          className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-primary/6 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.15, 1],
            rotate: [0, -60, 0],
            x: [0, -25, 10, 0],
            y: [0, 20, -15, 0],
          }}
          transition={{
            duration: 25,
            ease: "easeInOut",
            repeat: Infinity,
            delay: 3,
          }}
        />
      </div>

      {/* Main Content */}
      <div className="relative z-10 flex h-full p-3 md:p-6 gap-3 md:gap-6">
        {/* Chat Area - Floating Card */}
        <motion.div 
          className="flex-1 transition-all duration-300"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <motion.div 
            className="bg-background/50 backdrop-blur-sm border border-border/50 rounded-xl shadow-lg h-full overflow-hidden flex flex-col"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
          >
            {/* Header */}
            <div className="p-4 border-b border-border/50 flex items-center gap-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => router.push('/dashboard')}
                className="md:hidden"
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <div className="relative">
                <SecureAvatar
                  avatarKey={otherUser.profile_url}
                  fallbackText={otherUser.full_name}
                  className="h-8 w-8"
                />
                <StatusIndicator 
                  userId={otherUser.id} 
                  className="absolute -bottom-1 -right-1"
                  size="small"
                />
              </div>
              <div className="flex-1">
                <h1 className="font-semibold">{otherUser.full_name}</h1>
                <p className="text-sm text-muted-foreground">@{otherUser.username || 'no-username'}</p>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <div className="w-16 h-16 bg-muted/50 rounded-full flex items-center justify-center mb-4">
                    <MessageCircle className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <h3 className="font-medium mb-2">Start the conversation</h3>
                  <p className="text-sm text-muted-foreground">Send a message to begin chatting with {otherUser.full_name}</p>
                </div>
              ) : (
                messages.map((message) => {
                  const isOwnMessage = message.senderId === user.id;
                  const displayMessage = getMessageForLanguage(message, user.preferred_language || 'en');
                  
                  return (
                    <motion.div
                      key={message.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={cn(
                        "flex gap-3",
                        isOwnMessage ? "justify-end" : "justify-start"
                      )}
                    >
                      {!isOwnMessage && (
                        <div className="relative">
                          <SecureAvatar
                            avatarKey={otherUser.profile_url}
                            fallbackText={otherUser.full_name}
                            className="h-8 w-8 flex-shrink-0"
                          />
                          <StatusIndicator 
                            userId={otherUser.id} 
                            className="absolute -bottom-1 -right-1"
                            size="small"
                          />
                        </div>
                      )}
                      <div
                        className={cn(
                          "max-w-[70%] rounded-lg px-3 py-2",
                          isOwnMessage
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted"
                        )}
                      >
                        <p className="text-sm">{displayMessage}</p>
                        <p className={cn(
                          "text-xs mt-1",
                          isOwnMessage ? "text-primary-foreground/70" : "text-muted-foreground"
                        )}>
                          {message.timestamp.toLocaleTimeString()}
                        </p>
                      </div>
                      {isOwnMessage && (
                        <SecureAvatar
                          avatarKey={user.profile_url}
                          fallbackText={user.full_name}
                          className="h-8 w-8 flex-shrink-0"
                        />
                      )}
                    </motion.div>
                  );
                })
              )}
            </div>

            {/* Message Input */}
            <div className="p-4 border-t border-border/50">
              <div className="flex gap-2">
                <Input
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder={`Message ${otherUser.full_name}...`}
                  className="flex-1"
                  disabled={isSending}
                />
                <Button
                  onClick={handleSendMessage}
                  disabled={!newMessage.trim() || isSending}
                  size="sm"
                >
                  {isSending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}