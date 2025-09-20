"use client";

import { motion } from 'framer-motion';
import { Users, Globe, MessageCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

export function ConversationItem({ 
  conversation, 
  isSelected, 
  onClick, 
  type = 'group', // 'group', 'guest', 'connection'
  className = ""
}) {
  const getIcon = () => {
    switch (type) {
      case 'group':
        return <Users className="h-5 w-5 text-white" />;
      case 'guest':
        return <Globe className="h-5 w-5 text-white" />;
      case 'connection':
        return <MessageCircle className="h-5 w-5 text-white" />;
      default:
        return <MessageCircle className="h-5 w-5 text-white" />;
    }
  };

  const getGradient = () => {
    switch (type) {
      case 'group':
        return 'from-blue-500 to-blue-600';
      case 'guest':
        return 'from-green-500 to-green-600';
      case 'connection':
        return 'from-purple-500 to-purple-600';
      default:
        return 'from-primary to-primary/80';
    }
  };

  const getStatusColor = () => {
    switch (type) {
      case 'group':
        return 'bg-green-500';
      case 'guest':
        return 'bg-orange-500';
      case 'connection':
        return 'bg-blue-500';
      default:
        return 'bg-green-500';
    }
  };

  return (
    <motion.div
      className={cn(
        "flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-all duration-200 border",
        isSelected
          ? "bg-primary/5 border-primary/20 shadow-sm"
          : "bg-background/30 border-border/20 hover:bg-background/50 hover:border-border/40 hover:shadow-sm"
      )}
      onClick={onClick}
      whileHover={{ scale: 1.01 }}
      whileTap={{ scale: 0.99 }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
    >
      {/* Avatar/Icon */}
      <div className="relative flex-shrink-0">
        <div className={cn(
          "h-10 w-10 rounded-lg bg-gradient-to-br flex items-center justify-center shadow-sm",
          getGradient()
        )}>
          {getIcon()}
        </div>
        {conversation.isActive !== false && (
          <div className={cn(
            "absolute -bottom-0.5 -right-0.5 w-3 h-3 border-2 border-background rounded-full",
            getStatusColor()
          )} />
        )}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-1">
          <h4 className="text-sm font-medium text-foreground truncate">
            {conversation.name}
          </h4>
          {conversation.timestamp && (
            <span className="text-xs text-muted-foreground ml-2 flex-shrink-0">
              {conversation.timestamp}
            </span>
          )}
        </div>
        <p className="text-xs text-muted-foreground truncate">
          {conversation.subtitle || conversation.message}
        </p>
      </div>

      {/* Unread indicator */}
      {conversation.isUnread && (
        <div className="w-2 h-2 bg-primary rounded-full flex-shrink-0" />
      )}
    </motion.div>
  );
}

export function CompactConversationItem({ 
  conversation, 
  isSelected, 
  onClick, 
  type = 'group',
  className = ""
}) {
  const getIcon = () => {
    switch (type) {
      case 'group':
        return <Users className="h-4 w-4 text-white" />;
      case 'guest':
        return <Globe className="h-4 w-4 text-white" />;
      case 'connection':
        return <MessageCircle className="h-4 w-4 text-white" />;
      default:
        return <MessageCircle className="h-4 w-4 text-white" />;
    }
  };

  const getGradient = () => {
    switch (type) {
      case 'group':
        return 'from-blue-500 to-blue-600';
      case 'guest':
        return 'from-green-500 to-green-600';
      case 'connection':
        return 'from-purple-500 to-purple-600';
      default:
        return 'from-primary to-primary/80';
    }
  };

  return (
    <motion.div
      className={cn(
        "flex items-center gap-2 p-2 rounded-md cursor-pointer transition-all duration-200",
        isSelected
          ? "bg-primary/5 border border-primary/20"
          : "hover:bg-background/50"
      )}
      onClick={onClick}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
    >
      {/* Compact Avatar */}
      <div className={cn(
        "h-8 w-8 rounded-md bg-gradient-to-br flex items-center justify-center shadow-sm flex-shrink-0",
        getGradient()
      )}>
        {getIcon()}
      </div>

      {/* Compact Content */}
      <div className="flex-1 min-w-0">
        <h4 className="text-xs font-medium text-foreground truncate">
          {conversation.name}
        </h4>
        <p className="text-xs text-muted-foreground truncate">
          {conversation.subtitle || conversation.message}
        </p>
      </div>

      {/* Unread indicator */}
      {conversation.isUnread && (
        <div className="w-1.5 h-1.5 bg-primary rounded-full flex-shrink-0" />
      )}
    </motion.div>
  );
}
