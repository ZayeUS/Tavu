"use client";

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import useUserStore from '@/lib/stores/useUserStore';
import { ConversationsList } from '@/components/layout/ConversationsList';
import { ChatArea } from '@/components/layout/ChatArea';
import { CreateGuestChatDialog } from '@/components/dialogs/CreateGuestChatDialog';



export default function ConversationsPage() {
  const user = useUserStore(state => state.user);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [showCreateDialog, setShowCreateDialog] = useState(false);

  if (!user) {
    return (
      <div className="flex items-center justify-center h-full">
        <p>Loading...</p>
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
        
        <motion.div
          className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-primary/5 rounded-full blur-2xl"
          animate={{
            scale: [1, 1.1, 1],
            rotate: [0, 120, 0],
            x: [0, 15, -20, 0],
            y: [0, -25, 10, 0],
          }}
          transition={{
            duration: 18,
            ease: "easeInOut",
            repeat: Infinity,
            delay: 5,
          }}
        />
      </div>

      {/* Main Content */}
      <div className="relative z-10 flex h-full p-3 md:p-6 gap-3 md:gap-6">
        {/* Conversations List - Floating Card */}
        <motion.div 
          className={`${selectedConversation ? 'hidden md:block md:w-72' : 'w-full md:w-72'} flex-shrink-0 transition-all duration-300`}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <ConversationsList 
            selectedConversation={selectedConversation}
            onSelectConversation={setSelectedConversation}
            onCreateGuestChat={() => setShowCreateDialog(true)}
          />
        </motion.div>
        
        {/* Chat Area - Floating Card */}
        <motion.div 
          className={`${selectedConversation ? 'flex-1' : 'hidden md:flex md:flex-1'} transition-all duration-300`}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <ChatArea 
            selectedConversation={selectedConversation}
            onBackToList={() => setSelectedConversation(null)}
            onCreateGuestChat={() => setShowCreateDialog(true)}
          />
        </motion.div>
      </div>
      
      {/* Create Guest Chat Dialog */}
      <CreateGuestChatDialog
        isOpen={showCreateDialog}
        onClose={() => setShowCreateDialog(false)}
      />
    </div>
  );
}
