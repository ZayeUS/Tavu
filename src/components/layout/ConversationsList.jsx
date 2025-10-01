"use client";

import { useState, useEffect, forwardRef, useImperativeHandle } from 'react';
import { useRouter } from 'next/navigation';
import { Search, MoreHorizontal, CheckCircle, MessageCircle, Users, Globe, Plus, Building2, UserPlus, MessageSquare } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { PaginatedList } from '@/components/ui/Pagination';
import { ConversationItem } from '@/components/ui/ConversationItem';
import { ConversationSkeleton } from '@/components/ui/SkeletonLoaders';
import { PullToRefreshContainer } from '@/components/ui/TouchGestures';
import useUserStore from '@/lib/stores/useUserStore';
import { cn } from '@/lib/utils';
import { ConnectionsSection } from './ConnectionsSection';
import { auth } from '@/lib/firebase';
import { useIsMobile } from '@/hooks/use-mobile';
import { FeedbackDialog } from '@/components/dialogs/FeedbackDialog';

// No mock conversations - only temporary guest chats

export const ConversationsList = forwardRef(({ selectedConversation, onSelectConversation, onCreateGuestChat, refreshTrigger, activeWorkspaceId, isBusinessWorkspace, activeWorkspace, setActiveWorkspaceId }, ref) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [guestChats, setGuestChats] = useState([]);
  const [groups, setGroups] = useState([]);
  const [generalChat, setGeneralChat] = useState(null);
  const [loadingGuestChats, setLoadingGuestChats] = useState(true);
  const [loadingGroups, setLoadingGroups] = useState(true);
  const [loadingGeneralChat, setLoadingGeneralChat] = useState(false);
  const [showFeedbackDialog, setShowFeedbackDialog] = useState(false);
  const user = useUserStore(state => state.user);
  const isMobile = useIsMobile();
  const router = useRouter();

  // Fetch guest chats and groups when user is available
  useEffect(() => {
    if (user?.id && activeWorkspaceId) {
      fetchGuestChats();
      fetchGroups();
      if (isBusinessWorkspace) {
        fetchGeneralChat();
      } else {
        // Clear general chat when switching to personal workspace
        setGeneralChat(null);
        setLoadingGeneralChat(false);
      }
    } else {
      // If no user, stop loading
      setLoadingGuestChats(false);
      setLoadingGroups(false);
      setLoadingGeneralChat(false);
    }
  }, [user?.id, activeWorkspaceId, isBusinessWorkspace]);

  // Respond to refresh trigger from parent
  useEffect(() => {
    if (refreshTrigger > 0 && user?.id && activeWorkspaceId) {
      fetchGuestChats();
      fetchGroups();
      if (isBusinessWorkspace) {
        fetchGeneralChat();
      } else {
        // Clear general chat when refreshing personal workspace
        setGeneralChat(null);
        setLoadingGeneralChat(false);
      }
    }
  }, [refreshTrigger, user?.id, activeWorkspaceId, isBusinessWorkspace]);

  const fetchGuestChats = async () => {
    setLoadingGuestChats(true);
    try {
      const response = await fetch(`/api/guest-chat?userId=${user.id}`);
      if (response.ok) {
        const data = await response.json();
        setGuestChats(data.rooms || []);
      }
    } catch (error) {
      console.error('Error fetching guest chats:', error);
    } finally {
      setLoadingGuestChats(false);
    }
  };

  const fetchGroups = async () => {
    setLoadingGroups(true);
    try {
      const token = await auth.currentUser.getIdToken();
      // Fetch groups from the current workspace only
      const response = await fetch(`/api/groups?workspaceId=${activeWorkspaceId}`, {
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

  const fetchGeneralChat = async () => {
    setLoadingGeneralChat(true);
    try {
      const token = await auth.currentUser.getIdToken();
      const response = await fetch(`/api/workspace/general-chat?workspaceId=${activeWorkspaceId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setGeneralChat(data.group);
      } else {
        // If no general chat found for this workspace, clear it
        setGeneralChat(null);
      }
    } catch (error) {
      console.error('Error fetching general chat:', error);
      setGeneralChat(null);
    } finally {
      setLoadingGeneralChat(false);
    }
  };

  // No mock conversations to filter

  const filteredGuestChats = guestChats.filter(chat =>
    chat.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredGroups = groups.filter(group => {
    // Filter by search query
    const matchesSearch = group.name.toLowerCase().includes(searchQuery.toLowerCase());
    
    // Filter out general chat from current workspace (it's displayed separately)
    const isGeneralChat = group.name.includes('-') && group.name.match(/^.+-\w+$/);
    const isCurrentWorkspaceGeneralChat = isGeneralChat && group.organization_id === activeWorkspaceId;
    
    return matchesSearch && !isCurrentWorkspaceGeneralChat;
  });

  const handleGroupCreated = (newGroup) => {
    setGroups(prev => [newGroup, ...prev]);
  };

  const handleGroupSelect = (group) => {
    // Check if the group belongs to a different workspace
    if (group.organization_id && group.organization_id !== activeWorkspaceId) {
      // Switch to the group's workspace first
      setActiveWorkspaceId(group.organization_id);
      // The conversation will be selected after the workspace switch completes
      // We'll handle this in a useEffect that watches for workspace changes
    }
    
    // Select the conversation
    onSelectConversation({
      id: `group-${group.id}`,
      name: group.name,
      message: `${group.members.length} members`,
      timestamp: new Date(group.created_at).toLocaleDateString(),
      avatar: 'GC',
      isUnread: false,
      isGroupChat: true,
      groupId: group.id,
      groupData: group
    });
  };

  // Expose refresh function to parent component
  useImperativeHandle(ref, () => ({
    refreshConversations: async () => {
      if (user?.id && activeWorkspaceId) {
        const promises = [fetchGuestChats(), fetchGroups()];
        if (isBusinessWorkspace) {
          promises.push(fetchGeneralChat());
        }
        await Promise.all(promises);
      }
    }
  }));

  return (
    <div className="flex flex-col h-full bg-background/50 backdrop-blur-sm md:border md:border-border/50 md:rounded-xl shadow-lg overflow-hidden" style={{ minHeight: '100%' }}>
      {/* Header with Create Button */}
      <div className="py-4 border-b border-border/20 space-y-3 px-4">
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-md bg-gradient-to-br from-primary/10 to-primary/5">
              <MessageCircle className="h-4 w-4 text-primary" />
            </div>
            <h2 className="font-semibold text-lg text-foreground">Conversations</h2>
          </div>
          {!isBusinessWorkspace && (
            <div className="flex gap-2">
              <Button
                onClick={onCreateGuestChat}
                size="sm"
                className="gap-1.5 text-xs bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 rounded-full px-4"
              >
                <Plus className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">New Chat</span>
                <span className="sm:hidden">New</span>
              </Button>
            </div>
          )}
        </div>
        
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            placeholder="Search conversations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 pr-10 h-9 bg-background/20 border-border/20 rounded-lg focus:bg-background/30 focus:border-primary/20 transition-all duration-200 text-sm"
          />
        </div>
      </div>

      {/* Conversations List */}
      <PullToRefreshContainer
        onRefresh={async () => {
          if (user?.id && activeWorkspaceId) {
            const promises = [fetchGuestChats(), fetchGroups()];
            if (isBusinessWorkspace) {
              promises.push(fetchGeneralChat());
            }
            await Promise.all(promises);
          }
        }}
        className="flex-1 overflow-y-auto flex flex-col"
      >
        <div className="flex-1 space-y-6 px-4">
          {/* Personal Section */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="p-1.5 rounded-md bg-primary/10">
                <Users className="h-3.5 w-3.5 text-primary" />
              </div>
              <h3 className="text-sm font-medium text-foreground">
                {isBusinessWorkspace ? 'Team Chats' : 'Personal'}
              </h3>
            </div>
            
            {/* General Chat for Business Workspaces */}
            {isBusinessWorkspace && generalChat && (
              <div className="mb-4">
                <ConversationItem
                  key={`general-${generalChat.id}`}
                  conversation={{
                    id: `general-${generalChat.id}`,
                    name: generalChat.name,
                    subtitle: `${generalChat.members.length} members`,
                    timestamp: new Date(generalChat.created_at).toLocaleDateString(),
                    isActive: true
                  }}
                  isSelected={selectedConversation?.id === `general-${generalChat.id}`}
                  onClick={() => onSelectConversation({
                    id: `general-${generalChat.id}`,
                    name: generalChat.name,
                    message: `${generalChat.members.length} members`,
                    timestamp: new Date(generalChat.created_at).toLocaleDateString(),
                    avatar: 'GC',
                    isUnread: false,
                    isGroupChat: true,
                    groupId: generalChat.id,
                    groupData: generalChat
                  })}
                  type="group"
                  className="h-20 bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 border border-blue-200/50 dark:border-blue-800/50"
                />
              </div>
            )}
            
            {/* Groups within Personal */}
            {filteredGroups.length > 0 && (
              <div>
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
                      onClick={() => handleGroupSelect(group)}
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
              <div>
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

          {/* Connections/Team Section */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="p-1.5 rounded-md bg-purple-500/10">
                  <Users className="h-3.5 w-3.5 text-purple-600" />
                </div>
                <h3 className="text-sm font-medium text-foreground">
                  {isBusinessWorkspace ? 'Team Members' : 'Connections'}
                </h3>
              </div>
              {!isBusinessWorkspace && (
                <Button
                  size="sm"
                  variant="outline"
                  className="gap-1.5 text-xs hover:bg-purple-50 hover:border-purple-200 dark:hover:bg-purple-900/20 dark:hover:border-purple-800"
                  onClick={() => router.push('/connections')}
                >
                  <Users className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Find</span>
                </Button>
              )}
            </div>
            <div>
              <ConnectionsSection 
                isBusinessWorkspace={isBusinessWorkspace}
                activeWorkspaceId={activeWorkspaceId}
              />
            </div>
          </div>


          {/* Loading State with Skeleton */}
          {(loadingGuestChats || loadingGroups || loadingGeneralChat) && (
            <div className="space-y-6">
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-1.5 rounded-md bg-green-500/10">
                    <Globe className="h-3.5 w-3.5 text-green-600" />
                  </div>
                  <h3 className="text-sm font-medium text-foreground">Guest Chats</h3>
                </div>
                <div>
                  <ConversationSkeleton count={3} />
                </div>
              </div>
              
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-1.5 rounded-md bg-purple-500/10">
                    <Users className="h-3.5 w-3.5 text-purple-600" />
                  </div>
                  <h3 className="text-sm font-medium text-foreground">Connections</h3>
                </div>
                <div>
                  <ConversationSkeleton count={2} />
                </div>
              </div>
            </div>
          )}

          {/* Empty State for Personal Section */}
          {!loadingGuestChats && !loadingGroups && !loadingGeneralChat && filteredGuestChats.length === 0 && filteredGroups.length === 0 && (!isBusinessWorkspace || !generalChat) && (
            <div className="flex flex-col items-center justify-center h-64 text-center p-6">
              <div className="text-muted-foreground">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center">
                  <MessageCircle className="h-8 w-8 text-primary/60" />
                </div>
                <h3 className="text-lg font-medium mb-2 text-foreground">
                  {searchQuery ? 'No conversations found' : 'No conversations yet'}
                </h3>
                <p className="text-sm leading-relaxed mb-4">
                  {searchQuery 
                    ? 'Try adjusting your search terms or create a new conversation.' 
                    : 'Create your first conversation to start connecting with people.'
                  }
                </p>
                {!searchQuery && !isBusinessWorkspace && (
                  <div className="flex gap-2">
                    <Button
                      onClick={onCreateGuestChat}
                      size="sm"
                      className="gap-2 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 rounded-full px-6"
                    >
                      <Plus className="h-4 w-4" />
                      New Chat
                    </Button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Give Feedback Section */}
          <div className="py-4 border-t border-border/20 px-4">
            <Button
              onClick={() => setShowFeedbackDialog(true)}
              variant="outline"
              className="w-full gap-2 h-12 bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 border border-blue-200/50 dark:border-blue-800/50 hover:from-blue-100 hover:to-blue-200 dark:hover:from-blue-800/30 dark:hover:to-blue-700/30 transition-all duration-200"
            >
              <div className="p-1.5 rounded-md bg-blue-500/10">
                <MessageSquare className="h-4 w-4 text-blue-600" />
              </div>
              <div className="flex-1 text-left">
                <div className="text-sm font-medium text-blue-900 dark:text-blue-100">
                  Give Feedback
                </div>
                <div className="text-xs text-blue-700 dark:text-blue-300">
                  Help us improve our MVP
                </div>
              </div>
            </Button>
          </div>

        </div>
      </PullToRefreshContainer>

      {/* Feedback Dialog */}
      <FeedbackDialog
        isOpen={showFeedbackDialog}
        onClose={() => setShowFeedbackDialog(false)}
      />
    </div>
  );
});

ConversationsList.displayName = 'ConversationsList';
