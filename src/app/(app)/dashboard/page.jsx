"use client";

import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import useUserStore from '@/lib/stores/useUserStore';
import { ConversationsList } from '@/components/layout/ConversationsList';
import { ChatArea } from '@/components/layout/ChatArea';
import { CreateGuestChatDialog } from '@/components/dialogs/CreateGuestChatDialog';
import { CreateGroupDialog } from '@/components/dialogs/CreateGroupDialog';
import { NewChatDialog } from '@/components/dialogs/NewChatDialog';
import { Button } from '@/components/ui/button';
import { useIsMobile } from '@/hooks/use-mobile';



export default function ConversationsPage() {
  const router = useRouter();
  const user = useUserStore(state => state.user);
  const activeWorkspaceId = useUserStore(state => state.activeWorkspaceId);
  const setActiveWorkspaceId = useUserStore(state => state.setActiveWorkspaceId);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [activeDialog, setActiveDialog] = useState(null); // 'new-chat', 'group', 'guest'
  const [refreshTrigger, setRefreshTrigger] = useState(0); // Trigger for refreshing conversations
  const conversationsListRef = useRef(null);
  const isMobile = useIsMobile();

  // Get active workspace info
  const organizations = user?.organizations || [];
  const activeWorkspace = organizations.find(org => org.id === activeWorkspaceId) || organizations[0];
  const isBusinessWorkspace = activeWorkspace?.type === 'business';


  const handleSelectConversation = (conversation) => {
    // All conversations (including groups) should open in the chat area
    setSelectedConversation(conversation);
  };

  const handleGuestChatCreated = (guestChat) => {
    // Refresh the conversations list when a guest chat is created
    if (conversationsListRef && conversationsListRef.refreshConversations) {
      // Add a small delay to ensure the database has been updated
      setTimeout(() => {
        conversationsListRef.refreshConversations();
      }, 500);
    } else {
      // Fallback: trigger refresh via state change
      setTimeout(() => {
        setRefreshTrigger(prev => prev + 1);
      }, 500);
    }
  };


  const handleCreateGroup = () => {
    setActiveDialog('group');
  };

  const handleNewChatClick = () => {
    setActiveDialog('new-chat');
  };

  const handleGroupCreated = (group) => {
    // Refresh the conversations list when a group is created
    if (conversationsListRef && conversationsListRef.refreshConversations) {
      // Add a small delay to ensure the database has been updated
      setTimeout(() => {
        conversationsListRef.refreshConversations();
      }, 500);
    } else {
      // Fallback: trigger refresh via state change
      setTimeout(() => {
        setRefreshTrigger(prev => prev + 1);
      }, 500);
    }
    setActiveDialog(null);
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center h-full">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="relative h-full overflow-hidden" style={{ transform: 'translateZ(0)' }}>
      {/* Static Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-radial from-primary/10 via-primary/5 to-transparent" />
      </div>

      {/* Main Content */}
      <div className="relative z-10 flex h-full w-full" style={{ transform: 'translateZ(0)' }}>
        {/* Conversations List - Floating Card */}
        <div 
          className={`${selectedConversation ? 'hidden md:block md:w-80' : 'w-full md:w-80'} flex-shrink-0 md:ml-4 md:mr-2 md:mt-4 md:mb-4`}
          style={{ minHeight: '100%' }}
        >
        <ConversationsList
          ref={conversationsListRef}
          selectedConversation={selectedConversation}
          onSelectConversation={handleSelectConversation}
          onCreateGuestChat={handleNewChatClick}
          refreshTrigger={refreshTrigger}
          activeWorkspaceId={activeWorkspaceId}
          isBusinessWorkspace={isBusinessWorkspace}
          activeWorkspace={activeWorkspace}
          setActiveWorkspaceId={setActiveWorkspaceId}
        />
        </div>
        
        {/* Chat Area - Floating Card */}
        <div 
          className={`${selectedConversation ? 'flex-1' : 'hidden md:flex md:flex-1'} h-full md:ml-2 md:mr-4 md:mt-4 md:mb-4`}
          style={{ minHeight: '100%' }}
        >
          <ChatArea 
            selectedConversation={selectedConversation}
            onBackToList={() => setSelectedConversation(null)}
            onCreateGuestChat={handleNewChatClick}
            isBusinessWorkspace={isBusinessWorkspace}
          />
        </div>
      </div>
      
      {/* New Chat Dialog */}
      <NewChatDialog
        isOpen={activeDialog === 'new-chat'}
        onClose={() => setActiveDialog(null)}
        onCreateGroup={handleCreateGroup}
        onCreateGuestChat={() => setActiveDialog('guest')}
      />

      {/* Create Group Dialog */}
      <CreateGroupDialog
        isOpen={activeDialog === 'group'}
        onClose={() => setActiveDialog(null)}
        onGroupCreated={handleGroupCreated}
        activeWorkspaceId={activeWorkspaceId}
      />

      {/* Create Guest Chat Dialog */}
      <CreateGuestChatDialog
        isOpen={activeDialog === 'guest'}
        onClose={() => setActiveDialog(null)}
        onGuestChatCreated={handleGuestChatCreated}
      />
    </div>
  );
}
