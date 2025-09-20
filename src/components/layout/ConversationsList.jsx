"use client";

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, MoreHorizontal, CheckCircle, MessageCircle, Users, Globe, Plus, Building2, UserPlus } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { PaginatedList } from '@/components/ui/Pagination';
import { ConversationItem } from '@/components/ui/ConversationItem';
import useUserStore from '@/lib/stores/useUserStore';
import { cn } from '@/lib/utils';
import { ConnectionsSection } from './ConnectionsSection';
import { CreateGroupDialog } from '@/components/dialogs/CreateGroupDialog';
import { auth } from '@/lib/firebase';

// No mock conversations - only temporary guest chats

export function ConversationsList({ selectedConversation, onSelectConversation, onCreateGuestChat, onStartConversation }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [guestChats, setGuestChats] = useState([]);
  const [groups, setGroups] = useState([]);
  const [loadingGuestChats, setLoadingGuestChats] = useState(true);
  const [loadingGroups, setLoadingGroups] = useState(true);
  const [showCreateGroupDialog, setShowCreateGroupDialog] = useState(false);
  const user = useUserStore(state => state.user);

  // Fetch guest chats and groups when user is available
  useEffect(() => {
    if (user?.id) {
      fetchGuestChats();
      fetchGroups();
    } else {
      // If no user, stop loading
      setLoadingGuestChats(false);
      setLoadingGroups(false);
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

  const fetchGroups = async () => {
    setLoadingGroups(true);
    try {
      const token = await auth.currentUser.getIdToken();
      const response = await fetch('/api/groups', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setGroups(data.groups || []);
      }
    } catch (error) {
      console.error('Error fetching groups:', error);
    } finally {
      setLoadingGroups(false);
    }
  };

  // No mock conversations to filter

  const filteredGuestChats = guestChats.filter(chat =>
    chat.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredGroups = groups.filter(group =>
    group.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleGroupCreated = (newGroup) => {
    setGroups(prev => [newGroup, ...prev]);
  };

  return (
    <div className="flex flex-col h-full bg-background/50 backdrop-blur-sm border border-border/50 rounded-xl shadow-lg">
      {/* Header with Create Button */}
      <div className="p-6 border-b border-border/30 space-y-4">
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-gradient-to-br from-primary/10 to-primary/5">
              <MessageCircle className="h-5 w-5 text-primary" />
            </div>
            <h2 className="font-bold text-xl text-foreground">Conversations</h2>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={() => setShowCreateGroupDialog(true)}
              size="sm"
              variant="outline"
              className="gap-2 hover:bg-blue-50 hover:border-blue-200 dark:hover:bg-blue-900/20 dark:hover:border-blue-800"
            >
              <UserPlus className="h-4 w-4" />
              <span className="hidden sm:inline">Group</span>
            </Button>
            <Button
              onClick={onCreateGuestChat}
              size="sm"
              className="gap-2 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70"
            >
              <MessageCircle className="h-4 w-4" />
              <span className="hidden sm:inline">Guest Chat</span>
              <span className="sm:hidden">New</span>
            </Button>
          </div>
        </div>
        
        <div className="relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search conversations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-12 pr-12 h-11 bg-background/30 border-border/30 rounded-xl focus:bg-background/50 focus:border-primary/30 transition-all duration-200"
          />
          <Button
            variant="ghost"
            size="sm"
            className="absolute right-2 top-1/2 transform -translate-y-1/2 h-7 w-7 p-0 hover:bg-muted/50"
          >
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Conversations List */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="space-y-8">
          {/* Personal Section */}
          <div>
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 rounded-lg bg-primary/10">
                <Users className="h-4 w-4 text-primary" />
              </div>
              <h3 className="text-base font-semibold text-foreground">Personal</h3>
            </div>
            
            {/* Groups within Personal */}
            {filteredGroups.length > 0 && (
              <div className="ml-4">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-1 h-4 bg-gradient-to-b from-blue-500 to-blue-600 rounded-full"></div>
                    <h4 className="text-sm font-medium text-muted-foreground">Groups</h4>
                    <Badge variant="secondary" className="text-xs bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                      {filteredGroups.length}
                    </Badge>
                  </div>
                  <div className="flex-1 h-px bg-border/30 ml-2"></div>
                </div>
                <PaginatedList
                  items={filteredGroups}
                  itemsPerPage={5}
                  renderItem={(group, index) => (
                    <ConversationItem
                      key={`group-${group.id}`}
                      conversation={{
                        id: `group-${group.id}`,
                        name: group.name,
                        subtitle: `${group.members.length} members`,
                        timestamp: new Date(group.created_at).toLocaleDateString(),
                        isActive: true
                      }}
                      isSelected={selectedConversation?.id === `group-${group.id}`}
                      onClick={() => onSelectConversation({
                        id: `group-${group.id}`,
                        name: group.name,
                        message: `${group.members.length} members`,
                        timestamp: new Date(group.created_at).toLocaleDateString(),
                        avatar: 'GC',
                        isUnread: false,
                        isGroupChat: true,
                        groupId: group.id,
                        groupData: group
                      })}
                      type="group"
                      className="h-20"
                    />
                  )}
                  emptyMessage="No groups found"
                />
              </div>
            )}

            {/* Guest Chats within Personal */}
            {filteredGuestChats.length > 0 && (
              <div className="ml-4">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-1 h-4 bg-gradient-to-b from-green-500 to-green-600 rounded-full"></div>
                    <h4 className="text-sm font-medium text-muted-foreground">Guest Chats</h4>
                    <Badge variant="secondary" className="text-xs bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300">
                      {filteredGuestChats.length}
                    </Badge>
                  </div>
                  <div className="flex-1 h-px bg-border/30 ml-2"></div>
                </div>
                <PaginatedList
                  items={filteredGuestChats}
                  itemsPerPage={5}
                  renderItem={(chat, index) => (
                    <ConversationItem
                      key={`guest-${chat.id}`}
                      conversation={{
                        id: `guest-${chat.id}`,
                        name: chat.name,
                        subtitle: chat.messageCount > 0 ? `${chat.messageCount} messages` : 'No messages yet',
                        timestamp: chat.lastMessageAt ? new Date(chat.lastMessageAt).toLocaleDateString() : 'New',
                        isActive: true
                      }}
                      isSelected={selectedConversation?.id === `guest-${chat.id}`}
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
                      type="guest"
                      className="h-20"
                    />
                  )}
                  emptyMessage="No guest chats found"
                />
              </div>
            )}
          </div>

          {/* Connections Section */}
          <div>
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 rounded-lg bg-purple-500/10">
                <Users className="h-4 w-4 text-purple-600" />
              </div>
              <h3 className="text-base font-semibold text-foreground">Connections</h3>
            </div>
            <div className="ml-4">
              <ConnectionsSection onStartConversation={onStartConversation} />
            </div>
          </div>

          {/* Workspaces Section (Coming Soon) */}
          <div>
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 rounded-lg bg-orange-500/10">
                <Building2 className="h-4 w-4 text-orange-600" />
              </div>
              <h3 className="text-base font-semibold text-foreground">Workspaces</h3>
            </div>
            
            <div className="ml-4">
              <motion.div
                className="flex items-center gap-4 p-4 rounded-xl cursor-not-allowed opacity-60 transition-all duration-300 border border-border/20 bg-background/20"
                whileHover={{ scale: 1.01 }}
                transition={{ type: "spring", stiffness: 400, damping: 25 }}
              >
                <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center shadow-lg">
                  <Plus className="h-6 w-6 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-semibold text-muted-foreground">
                      Create a Workspace
                    </span>
                    <Badge variant="secondary" className="text-xs bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300">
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
          {(loadingGuestChats || loadingGroups) && (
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
          {!loadingGuestChats && !loadingGroups && filteredGuestChats.length === 0 && filteredGroups.length === 0 && (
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
                    ? 'Try adjusting your search terms or create a new conversation.' 
                    : 'Create your first group or guest chat to start connecting with people.'
                  }
                </p>
                {!searchQuery && (
                  <div className="flex gap-2">
                    <Button
                      onClick={() => setShowCreateGroupDialog(true)}
                      size="sm"
                      variant="outline"
                      className="gap-2"
                    >
                      <UserPlus className="h-4 w-4" />
                      Create Group
                    </Button>
                    <Button
                      onClick={onCreateGuestChat}
                      size="sm"
                      className="gap-2"
                    >
                      <MessageCircle className="h-4 w-4" />
                      Guest Chat
                    </Button>
                  </div>
                )}
              </motion.div>
            </div>
          )}
        </div>
      </div>

      {/* Create Group Dialog */}
      <CreateGroupDialog
        isOpen={showCreateGroupDialog}
        onClose={() => setShowCreateGroupDialog(false)}
        onGroupCreated={handleGroupCreated}
      />
    </div>
  );
}
