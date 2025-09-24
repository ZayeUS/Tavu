"use client";

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Copy, Share2, MessageCircle, Users, Globe, X, Link2, UserX, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import useUserStore from '@/lib/stores/useUserStore';
import { createChatDocument } from '@/lib/firebase';
import { cn } from '@/lib/utils';

export function CreateGuestChatDialog({ isOpen, onClose, onGuestChatCreated }) {
  const [chatName, setChatName] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [createdRoom, setCreatedRoom] = useState(null);
  const [copySuccess, setCopySuccess] = useState(false);
  const user = useUserStore(state => state.user);

  const generateRoomId = () => {
    // Generate a secure, URL-friendly room ID
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < 12; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  };

  const handleCreateRoom = async () => {
    if (!chatName.trim() || !user?.id) return;

    setIsCreating(true);
    
    try {
      const response = await fetch('/api/guest-chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: chatName.trim(),
          hostUserId: user.id
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create room');
      }

      const data = await response.json();
      
      // Create the Firestore chat document
      try {
        await createChatDocument(data.room.id, user.id, chatName.trim());
      } catch (firestoreError) {
        console.error('Error creating Firestore document:', firestoreError);
        // Continue anyway - the room was created in PostgreSQL
      }
      
      setCreatedRoom(data.room);
      
      // Notify parent component that a guest chat was created
      if (onGuestChatCreated) {
        onGuestChatCreated(data.room);
      }
    } catch (error) {
      console.error('Error creating room:', error);
      // You could add error handling UI here
      alert(`Error creating room: ${error.message}`);
    } finally {
      setIsCreating(false);
    }
  };

  const handleCopyLink = async () => {
    if (createdRoom) {
      try {
        await navigator.clipboard.writeText(createdRoom.url);
        setCopySuccess(true);
        setTimeout(() => setCopySuccess(false), 2000);
      } catch (err) {
        console.error('Failed to copy link:', err);
        // Fallback for older browsers
        const textArea = document.createElement('textarea');
        textArea.value = createdRoom.url;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        setCopySuccess(true);
        setTimeout(() => setCopySuccess(false), 2000);
      }
    }
  };

  const handleShare = async () => {
    if (createdRoom && navigator.share) {
      try {
        await navigator.share({
          title: `Join ${createdRoom.name} on TavuAl`,
          text: `Join our family chat: ${createdRoom.name}`,
          url: createdRoom.url
        });
      } catch (err) {
        console.error('Failed to share:', err);
      }
    }
  };

  const handleClose = () => {
    setChatName('');
    setCreatedRoom(null);
    setCopySuccess(false);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={handleClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className="w-full max-w-md"
          onClick={(e) => e.stopPropagation()}
        >
          <Card className="bg-background/95 backdrop-blur-sm border-border/50 shadow-2xl">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                    <MessageCircle className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">Create Guest Chat</CardTitle>
                    <CardDescription>
                      Invite family members without accounts
                    </CardDescription>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleClose}
                  className="h-8 w-8 p-0"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>

            <CardContent className="space-y-6">
              {!createdRoom ? (
                <>
                  {/* Chat Name Input */}
                  <div className="space-y-2">
                    <Label htmlFor="chatName">Chat Room Name</Label>
                    <Input
                      id="chatName"
                      placeholder="e.g., Family Chat with Grandma"
                      value={chatName}
                      onChange={(e) => setChatName(e.target.value)}
                      className="w-full"
                      autoFocus
                    />
                  </div>

                  {/* How it works tutorial */}
                  <div className="space-y-4">
                    <Label className="text-sm font-medium">How it works:</Label>
                    <div className="text-sm text-muted-foreground space-y-4">
                      <p>Create a temporary, secure chat room. No sign-up is required for your guests.</p>
                      
                      <ul className="space-y-3">
                        <li className="flex items-center gap-3">
                          <div className="bg-secondary p-2 rounded-full">
                            <Link2 className="h-4 w-4" />
                          </div>
                          <span>
                            <span className="font-semibold text-foreground">1. Get a private link.</span> After creating, you'll receive a unique, shareable link.
                          </span>
                        </li>
                        <li className="flex items-center gap-3">
                          <div className="bg-secondary p-2 rounded-full">
                            <Share2 className="h-4 w-4" />
                          </div>
                          <span>
                            <span className="font-semibold text-foreground">2. Share it with anyone.</span> Send the link to the person you want to chat with.
                          </span>
                        </li>
                        <li className="flex items-center gap-3">
                          <div className="bg-secondary p-2 rounded-full">
                            <UserX className="h-4 w-4" />
                          </div>
                          <span>
                            <span className="font-semibold text-foreground">3. They join instantly.</span> Your guest can join the chat without creating an account.
                          </span>
                        </li>
                      </ul>
                    </div>
                  </div>

                  {/* Create Button */}
                  <Button
                    onClick={handleCreateRoom}
                    disabled={!chatName.trim() || isCreating || !user?.id}
                    className="w-full gap-2"
                    size="lg"
                  >
                    {isCreating ? (
                      <>
                        <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                        Creating...
                      </>
                    ) : (
                      <>
                        <MessageCircle className="w-4 h-4" />
                        Create & Get Link
                      </>
                    )}
                  </Button>
                  
                  {!user?.id && (
                    <p className="text-sm text-muted-foreground text-center">
                      Please log in to create a guest chat room
                    </p>
                  )}
                </>
              ) : (
                <>
                  {/* Success State */}
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center space-y-4"
                  >
                    <div className="w-16 h-16 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto">
                      <MessageCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
                    </div>
                    
                    <div>
                      <h3 className="font-semibold text-lg">Chat Room Created!</h3>
                      <p className="text-sm text-muted-foreground">
                        Share this link with your family members
                      </p>
                    </div>

                    {/* Room Details */}
                    <div className="p-4 bg-muted/30 rounded-lg space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Room Name:</span>
                        <Badge variant="outline">{createdRoom.name}</Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Room ID:</span>
                        <code className="text-xs bg-background px-2 py-1 rounded">
                          {createdRoom.id}
                        </code>
                      </div>
                    </div>

                    {/* Share Link */}
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Share Link:</Label>
                      <div className="flex gap-2">
                        <Input
                          value={createdRoom.url}
                          readOnly
                          className="flex-1 text-xs"
                        />
                        <motion.div
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          <Button
                            onClick={handleCopyLink}
                            variant="outline"
                            size="sm"
                            className={cn(
                              "gap-2 transition-all duration-300 relative overflow-hidden",
                              copySuccess && "bg-green-50 border-green-200 text-green-700 dark:bg-green-900/20 dark:border-green-800 dark:text-green-400"
                            )}
                          >
                            <motion.div
                              className="flex items-center gap-2"
                              key={copySuccess ? 'success' : 'copy'}
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -10 }}
                              transition={{ duration: 0.2 }}
                            >
                              {copySuccess ? (
                                <>
                                  <motion.div
                                    initial={{ scale: 0, rotate: -180 }}
                                    animate={{ scale: 1, rotate: 0 }}
                                    transition={{ 
                                      type: "spring", 
                                      stiffness: 500, 
                                      damping: 25,
                                      delay: 0.1 
                                    }}
                                  >
                                    <Check className="w-3 h-3" />
                                  </motion.div>
                                  <span>Copied!</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3" />
                                  <span>Copy</span>
                                </>
                              )}
                            </motion.div>
                            
                            {/* Success ripple effect */}
                            {copySuccess && (
                              <motion.div
                                className="absolute inset-0 bg-green-100 dark:bg-green-900/30 rounded-md"
                                initial={{ scale: 0, opacity: 0.8 }}
                                animate={{ scale: 1.2, opacity: 0 }}
                                transition={{ duration: 0.6, ease: "easeOut" }}
                              />
                            )}
                          </Button>
                        </motion.div>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-2">
                      <Button
                        onClick={handleShare}
                        variant="outline"
                        className="flex-1 gap-2"
                      >
                        <Share2 className="w-4 h-4" />
                        Share
                      </Button>
                      <Button
                        onClick={() => window.open(createdRoom.url, '_blank')}
                        className="flex-1 gap-2"
                      >
                        <MessageCircle className="w-4 h-4" />
                        Open Chat
                      </Button>
                    </div>
                  </motion.div>
                </>
              )}

              {/* Privacy Notice */}
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="text-xs text-muted-foreground text-center"
              >
                Guest chats are private and secure. Only people with the link can join.
              </motion.p>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
