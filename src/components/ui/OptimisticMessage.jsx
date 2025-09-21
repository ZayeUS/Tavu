"use client";

import { memo, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useOptimisticMessageSender } from '@/hooks/use-optimistic-ui';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Send, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * Optimistic message input component
 * Provides instant UI feedback when sending messages
 */
export const OptimisticMessageInput = memo(function OptimisticMessageInput({
  conversationId,
  placeholder = "Type a message...",
  onSend,
  className = "",
  disabled = false,
  ...props
}) {
  const [message, setMessage] = useState('');
  const { sendMessage, isSending, pendingMessages } = useOptimisticMessageSender(conversationId);

  const handleSend = useCallback(async () => {
    if (message.trim() && !isSending) {
      const messageContent = message.trim();
      setMessage(''); // Clear input immediately
      
      try {
        await sendMessage({
          conversationId,
          content: messageContent,
          timestamp: new Date().toISOString()
        });
        
        if (onSend) {
          onSend(messageContent);
        }
      } catch (error) {
        // Error handling is done in the hook
        console.error('Failed to send message:', error);
      }
    }
  }, [message, isSending, conversationId, sendMessage, onSend]);

  const handleKeyPress = useCallback((e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }, [handleSend]);

  return (
    <div className={cn("flex gap-2 p-4 border-t border-border/50", className)} {...props}>
      <Input
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        onKeyPress={handleKeyPress}
        placeholder={placeholder}
        disabled={disabled || isSending}
        className="flex-1"
      />
      <Button
        onClick={handleSend}
        disabled={!message.trim() || isSending || disabled}
        size="icon"
        className="shrink-0"
      >
        {isSending ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Send className="h-4 w-4" />
        )}
      </Button>
    </div>
  );
});

/**
 * Optimistic message list component
 * Shows pending messages with visual feedback
 */
export const OptimisticMessageList = memo(function OptimisticMessageList({
  messages = [],
  pendingMessages = [],
  className = "",
  renderMessage,
  ...props
}) {
  const allMessages = [...messages, ...pendingMessages];

  return (
    <div className={cn("space-y-4", className)} {...props}>
      <AnimatePresence>
        {allMessages.map((message, index) => {
          const isPending = message.isPending || message.isOptimistic;
          
          return (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              transition={{ duration: 0.2, delay: index * 0.05 }}
              className={cn(
                "flex gap-3",
                message.senderId === message.currentUserId ? "justify-end" : "justify-start"
              )}
            >
              {renderMessage ? (
                renderMessage(message, isPending)
              ) : (
                <div
                  className={cn(
                    "max-w-[70%] rounded-lg px-4 py-2",
                    message.senderId === message.currentUserId
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted",
                    isPending && "opacity-70 animate-pulse"
                  )}
                >
                  <p className="text-sm">{message.content}</p>
                  {isPending && (
                    <div className="flex items-center gap-1 mt-1">
                      <Loader2 className="h-3 w-3 animate-spin" />
                      <span className="text-xs opacity-70">Sending...</span>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
});

/**
 * Optimistic action button component
 * Provides instant feedback for actions
 */
export const OptimisticActionButton = memo(function OptimisticActionButton({
  onClick,
  children,
  loadingText = "Loading...",
  successText = "Success!",
  errorText = "Failed",
  className = "",
  disabled = false,
  ...props
}) {
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState(null); // 'success', 'error', null

  const handleClick = useCallback(async () => {
    if (isLoading || disabled) return;

    setIsLoading(true);
    setStatus(null);

    try {
      await onClick();
      setStatus('success');
      setTimeout(() => setStatus(null), 2000);
    } catch (error) {
      setStatus('error');
      setTimeout(() => setStatus(null), 3000);
    } finally {
      setIsLoading(false);
    }
  }, [onClick, isLoading, disabled]);

  const getButtonContent = () => {
    if (isLoading) return loadingText;
    if (status === 'success') return successText;
    if (status === 'error') return errorText;
    return children;
  };

  const getButtonVariant = () => {
    if (status === 'success') return 'default';
    if (status === 'error') return 'destructive';
    return 'default';
  };

  return (
    <Button
      onClick={handleClick}
      disabled={disabled}
      variant={getButtonVariant()}
      className={cn(
        "transition-all duration-200",
        status === 'success' && "bg-green-600 hover:bg-green-700",
        status === 'error' && "bg-red-600 hover:bg-red-700",
        className
      )}
      {...props}
    >
      {isLoading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
      {getButtonContent()}
    </Button>
  );
});

/**
 * Optimistic connection request component
 */
export const OptimisticConnectionRequest = memo(function OptimisticConnectionRequest({
  userId,
  onSuccess,
  onError,
  className = "",
  ...props
}) {
  const [isRequesting, setIsRequesting] = useState(false);
  const [status, setStatus] = useState(null);

  const handleRequest = useCallback(async () => {
    if (isRequesting) return;

    setIsRequesting(true);
    setStatus('pending');

    try {
      const response = await fetch('/api/connections/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ recipientId: userId })
      });

      if (!response.ok) {
        throw new Error('Failed to send connection request');
      }

      setStatus('success');
      if (onSuccess) onSuccess();
    } catch (error) {
      setStatus('error');
      if (onError) onError(error);
    } finally {
      setIsRequesting(false);
    }
  }, [userId, isRequesting, onSuccess, onError]);

  const getButtonText = () => {
    switch (status) {
      case 'pending': return 'Sending...';
      case 'success': return 'Request Sent!';
      case 'error': return 'Failed';
      default: return 'Connect';
    }
  };

  const getButtonVariant = () => {
    switch (status) {
      case 'success': return 'default';
      case 'error': return 'destructive';
      default: return 'outline';
    }
  };

  return (
    <Button
      onClick={handleRequest}
      disabled={isRequesting || status === 'success'}
      variant={getButtonVariant()}
      size="sm"
      className={cn(
        "transition-all duration-200",
        status === 'success' && "bg-green-600 hover:bg-green-700 text-white",
        status === 'error' && "bg-red-600 hover:bg-red-700 text-white",
        className
      )}
      {...props}
    >
      {isRequesting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
      {getButtonText()}
    </Button>
  );
});
