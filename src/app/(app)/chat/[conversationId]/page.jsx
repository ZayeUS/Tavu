"use client";

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useParams } from 'next/navigation';
import useUserStore from '@/lib/stores/useUserStore';
import { ChatArea } from '@/components/layout/ChatArea';
import { signInAsGuest } from '@/lib/firebase';

export default function GuestChatPage() {
  const params = useParams();
  const user = useUserStore(state => state.user);
  const [selectedConversation, setSelectedConversation] = useState(null);

  // No mock conversation - this page is for guest chats only

  useEffect(() => {
    // Auto-sign in as guest if no user is authenticated
    if (!user) {
      const handleGuestSignIn = async () => {
        try {
          await signInAsGuest();
        } catch (error) {
        }
      };
      
      handleGuestSignIn();
    }
  }, [user]);

  // Redirect if not a guest user
  if (user && !user.isGuest && !user.isAnonymous) {
    return (
      <div className="flex items-center justify-center h-full">
        <p>This page is only for guest users.</p>
      </div>
    );
  }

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
      </div>

      {/* Main Content - Full width for guests */}
      <div className="relative z-10 flex h-full p-6">
        {/* Chat Area - Full width for guests */}
        <motion.div 
          className="w-full"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <ChatArea selectedConversation={selectedConversation} />
        </motion.div>
      </div>
    </div>
  );
}
