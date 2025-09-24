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
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [activeDialog, setActiveDialog] = useState(null); // 'new-chat', 'group', 'guest'
  const [refreshTrigger, setRefreshTrigger] = useState(0); // Trigger for refreshing conversations
  const conversationsListRef = useRef(null);
  const isMobile = useIsMobile();

  const handleStartConversation = (conversation) => {
    // Set the conversation to open in the chat area
    setSelectedConversation({
      id: conversation.id,
      name: conversation.participants?.recipientUser?.name || 'Direct Chat',
      message: 'Start a conversation...',
      timestamp: 'Now',
      avatar: 'DC',
      isUnread: false,
      isDirectChat: true,
      conversationId: conversation.id,
      url: conversation.url,
      recipientProfileUrl: conversation.participants?.recipientUser?.profile_url,
      recipientName: conversation.participants?.recipientUser?.name
    });
  };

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
      {/* Animated Background - Optimized for mobile */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: isMobile ? 0.5 : 2, ease: "easeOut" }}
          className="absolute inset-0 bg-gradient-radial from-primary/10 via-primary/5 to-transparent"
        />
        
        {/* Simplified floating orbs - disabled on mobile for performance */}
        {!isMobile && (
          <>
            <motion.div
              className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/8 rounded-full blur-3xl"
              animate={{
                scale: [1, 1.1, 1],
                x: [0, 20, 0],
                y: [0, -15, 0],
              }}
              transition={{
                duration: 15,
                ease: "easeInOut",
                repeat: Infinity,
              }}
              style={{ willChange: 'transform' }}
            />
            
            <motion.div
              className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-primary/6 rounded-full blur-3xl"
              animate={{
                scale: [1, 1.08, 1],
                x: [0, -20, 0],
                y: [0, 15, 0],
              }}
              transition={{
                duration: 18,
                ease: "easeInOut",
                repeat: Infinity,
                delay: 2,
              }}
              style={{ willChange: 'transform' }}
            />
          </>
        )}
      </div>


      {/* Main Content */}
      <div className="relative z-10 flex h-full p-3 md:p-6 gap-3 md:gap-6" style={{ transform: 'translateZ(0)' }}>
        {/* Conversations List - Floating Card */}
        <motion.div 
          className={`${selectedConversation ? 'hidden md:block md:w-72' : 'w-full md:w-72'} flex-shrink-0 transition-all duration-300`}
          initial={isMobile ? { opacity: 1 } : { opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={isMobile ? { duration: 0 } : { duration: 0.5, delay: 0.2 }}
        >
        <ConversationsList
          ref={conversationsListRef}
          selectedConversation={selectedConversation}
          onSelectConversation={handleSelectConversation}
          onCreateGuestChat={handleNewChatClick}
          onStartConversation={handleStartConversation}
          refreshTrigger={refreshTrigger}
        />
        </motion.div>
        
        {/* Chat Area - Floating Card */}
        <motion.div 
          className={`${selectedConversation ? 'flex-1' : 'hidden md:flex md:flex-1'} transition-all duration-300`}
          initial={isMobile ? { opacity: 1 } : { opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={isMobile ? { duration: 0 } : { duration: 0.5, delay: 0.4 }}
        >
          <ChatArea 
            selectedConversation={selectedConversation}
            onBackToList={() => setSelectedConversation(null)}
            onCreateGuestChat={handleNewChatClick}
          />
        </motion.div>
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
