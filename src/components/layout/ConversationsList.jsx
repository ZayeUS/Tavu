"use client";

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, MoreHorizontal, CheckCircle, MessageCircle, Users, Globe, Plus, Building2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import useUserStore from '@/lib/stores/useUserStore';
import { cn } from '@/lib/utils';
import { ConnectionsSection } from './ConnectionsSection';

// No mock conversations - only temporary guest chats

export function ConversationsList({ selectedConversation, onSelectConversation, onCreateGuestChat, onStartConversation }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [guestChats, setGuestChats] = useState([]);
  const [loadingGuestChats, setLoadingGuestChats] = useState(true);
  const user = useUserStore(state => state.user);

  // Fetch guest chats when user is available
  useEffect(() => {
    if (user?.id) {
      fetchGuestChats();
    } else {
      // If no user, stop loading
      setLoadingGuestChats(false);
    }
  }, [user?.id]);

  const fetchGuestChats = async () => {
    setLoadingGuestChats(true);
    try {
      const response = await fetch(`/api/guest-chat?userId=${user.id}`);
      if (response.ok) {
        const data = await response.json();
        setGuestChats(data.rooms || []);
      }
    } catch (error) {
    } finally {
      setLoadingGuestChats(false);
    }
  };

  // No mock conversations to filter

  const filteredGuestChats = guestChats.filter(chat =>
    chat.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full bg-background/50 backdrop-blur-sm border border-border/50 rounded-xl shadow-lg">
      {/* Header with Create Button */}
      <div className="p-3 md:p-4 border-b border-border/50 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-lg">Conversations</h2>
          <Button
            onClick={onCreateGuestChat}
            size="sm"
            className="gap-2"
          >
            <MessageCircle className="h-4 w-4" />
            <span className="hidden sm:inline">Guest Chat</span>
            <span className="sm:hidden">New</span>
          </Button>
        </div>
        
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search conversations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 pr-10 bg-background/50 border-border/50"
          />
          <Button
            variant="ghost"
            size="sm"
            className="absolute right-1 top-1/2 transform -translate-y-1/2 h-8 w-8 p-0"
          >
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Conversations List */}
      <div className="flex-1 overflow-y-auto p-3 md:p-4">
        <div className="space-y-6">
          {/* Personal Section */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Users className="h-4 w-4 text-primary" />
              <h3 className="text-sm font-medium text-foreground">Personal</h3>
            </div>
            
            {/* Guest Chats within Personal */}
            {filteredGuestChats.length > 0 && (
              <div className="ml-6">
                <div className="flex items-center gap-2 mb-3">
                  <Globe className="h-4 w-4 text-muted-foreground" />
                  <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Guest Chats</h4>
                </div>
              <div className="space-y-2">
                {filteredGuestChats.map((chat) => (
                  <motion.div
                    key={`guest-${chat.id}`}
                    className={cn(
                      "flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-all duration-200",
                      selectedConversation?.id === `guest-${chat.id}`
                        ? "bg-primary/10 border border-primary/20 shadow-sm"
                        : "hover:bg-muted/50 hover:shadow-sm"
                    )}
                    onClick={() => onSelectConversation({
                      id: `guest-${chat.id}`,
                      name: chat.name,
                      message: chat.messageCount > 0 ? `${chat.messageCount} messages` : 'No messages yet',
                      timestamp: chat.lastMessageAt ? new Date(chat.lastMessageAt).toLocaleDateString() : 'No messages',
                      avatar: 'GC',
                      isUnread: false,
                      isGuestChat: true,
                      guestChatId: chat.id,
                      url: chat.url
                    })}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    transition={{ type: "spring", stiffness: 400, damping: 25 }}
                  >
                    <Avatar className="h-10 w-10">
                      <AvatarFallback className="text-xs bg-green-100 text-green-600 dark:bg-green-900/20 dark:text-green-400">
                        <Globe className="h-4 w-4" />
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">
                          {chat.name}
                        </span>
                        <Badge variant="outline" className="text-xs">
                          Guest
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground truncate">
                        {chat.messageCount} messages
                      </p>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {chat.lastMessageAt ? new Date(chat.lastMessageAt).toLocaleDateString() : 'New'}
                    </span>
                  </motion.div>
                ))}
                </div>
              </div>
            )}
          </div>

          {/* Connections Section */}
          <div>
            <ConnectionsSection onStartConversation={onStartConversation} />
          </div>

          {/* Workspaces Section (Coming Soon) */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Building2 className="h-4 w-4 text-muted-foreground" />
              <h3 className="text-sm font-medium text-muted-foreground">Workspaces</h3>
            </div>
            
            <div className="ml-6">
              <motion.div
                className="flex items-center gap-3 p-3 rounded-lg cursor-not-allowed opacity-60 transition-all duration-200"
                whileHover={{ scale: 1.01 }}
                transition={{ type: "spring", stiffness: 400, damping: 25 }}
              >
                <div className="h-10 w-10 rounded-lg bg-muted/50 flex items-center justify-center">
                  <Plus className="h-4 w-4 text-muted-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-muted-foreground">
                      Create a Workspace
                    </span>
                    <Badge variant="secondary" className="text-xs bg-orange-100 text-orange-600 dark:bg-orange-900/20 dark:text-orange-400">
                      Coming Soon
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Organize team conversations and collaborate
                  </p>
                </div>
              </motion.div>
            </div>
          </div>

          {/* Loading State */}
          {loadingGuestChats && (
            <div className="flex flex-col items-center justify-center h-64 text-center p-6">
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="text-muted-foreground"
              >
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  >
                    <MessageCircle className="h-8 w-8 text-primary/60" />
                  </motion.div>
                </div>
                <h3 className="text-lg font-medium mb-2 text-foreground">
                  Loading conversations...
                </h3>
                <p className="text-sm leading-relaxed">
                  Please wait while we fetch your conversations.
                </p>
              </motion.div>
            </div>
          )}

          {/* Empty State for Personal Section */}
          {!loadingGuestChats && filteredGuestChats.length === 0 && (
            <div className="flex flex-col items-center justify-center h-64 text-center p-6">
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="text-muted-foreground"
              >
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center">
                  <MessageCircle className="h-8 w-8 text-primary/60" />
                </div>
                <h3 className="text-lg font-medium mb-2 text-foreground">
                  {searchQuery ? 'No conversations found' : 'No conversations yet'}
                </h3>
                <p className="text-sm leading-relaxed mb-4">
                  {searchQuery 
                    ? 'Try adjusting your search terms or create a new guest chat.' 
                    : 'Create your first guest chat to start connecting with people.'
                  }
                </p>
                {!searchQuery && (
                  <Button
                    onClick={onCreateGuestChat}
                    size="sm"
                    className="gap-2"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Create Guest Chat
                  </Button>
                )}
              </motion.div>
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
