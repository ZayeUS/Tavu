"use client";

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useParams, useRouter } from 'next/navigation';
import { signInAsGuest, auth, addGuestToChat } from '@/lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Globe, MessageCircle, Users, ArrowRight } from 'lucide-react';
import { GuestChatArea } from '@/components/layout/GuestChatArea';
import { LANGUAGES } from '@/lib/languages';

export default function GuestChatPage() {
  const params = useParams();
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [guestName, setGuestName] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('en');
  const [showChat, setShowChat] = useState(false);
  const [roomData, setRoomData] = useState(null);
  const [joinError, setJoinError] = useState('');
  const [isJoining, setIsJoining] = useState(false);

  // Load saved guest preferences from localStorage
  useEffect(() => {
    const savedName = localStorage.getItem('guestName');
    const savedLanguage = localStorage.getItem('guestLanguage');
    const hasJoinedThisRoom = localStorage.getItem(`joinedRoom_${params.roomId}`);
    
    if (savedName) setGuestName(savedName);
    if (savedLanguage) setSelectedLanguage(savedLanguage);
    
    // Auto-join if guest has joined this room before
    if (hasJoinedThisRoom && savedName && savedLanguage) {
      console.log('Guest has joined this room before, auto-joining...');
      // We'll handle auto-join after user authentication
    }
  }, [params.roomId]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      console.log('Auth state changed:', firebaseUser);
      if (firebaseUser) {
        setUser(firebaseUser);
        // Fetch room data for any authenticated user (anonymous or regular)
        console.log('User detected, fetching room data...');
        await fetchRoomData();
        
        // Check if guest should auto-join
        const hasJoinedThisRoom = localStorage.getItem(`joinedRoom_${params.roomId}`);
        const savedName = localStorage.getItem('guestName');
        const savedLanguage = localStorage.getItem('guestLanguage');
        
        if (hasJoinedThisRoom && savedName && savedLanguage) {
          console.log('Auto-joining guest to chat...');
          try {
            await addGuestToChat(params.roomId, firebaseUser.uid);
            
            // Add the guest's language to the room
            try {
              await fetch('/api/guest-chat/add-language', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                  roomId: params.roomId,
                  language: savedLanguage
                })
              });
              console.log('Successfully added guest language to room (auto-join)');
            } catch (langError) {
              console.error('Error adding language to room (auto-join):', langError);
            }
            
            setShowChat(true);
          } catch (error) {
            console.error('Error auto-joining chat:', error);
          }
        }
      } else {
        // No user, try to sign in anonymously
        console.log('No user detected, signing in as guest...');
        try {
          await signInAsGuest();
        } catch (error) {
          console.error('Failed to sign in as guest:', error);
          setLoading(false);
        }
      }
    });

    return () => unsubscribe();
  }, []);

  const fetchRoomData = async () => {
    try {
      const response = await fetch(`/api/guest-chat?roomId=${params.roomId}`);
      
      if (!response.ok) {
        if (response.status === 404) {
          setRoomData(null);
        } else {
          throw new Error('Failed to fetch room data');
        }
      } else {
        const data = await response.json();
        setRoomData({
          id: data.room.id,
          name: data.room.name,
          hostName: data.room.hostName,
          isActive: data.room.isActive
        });
      }
    } catch (error) {
      console.error('Failed to fetch room data:', error);
      setRoomData(null);
    } finally {
      setLoading(false);
    }
  };

  const handleJoinChat = async () => {
    console.log('Join chat clicked:', { guestName, selectedLanguage, user });
    
    if (guestName.trim() && selectedLanguage) {
      if (!user) {
        console.error('User not authenticated');
        return;
      }
      
      setIsJoining(true);
      setJoinError('');
      
      // Save guest preferences to localStorage for future visits
      localStorage.setItem('guestName', guestName.trim());
      localStorage.setItem('guestLanguage', selectedLanguage);
      localStorage.setItem(`joinedRoom_${params.roomId}`, 'true');
      
      console.log('Adding guest to chat:', params.roomId, user.uid);
      try {
        // Add the guest to the chat in Firestore
        const result = await addGuestToChat(params.roomId, user.uid);
        
        // Add the guest's language to the room
        try {
          await fetch('/api/guest-chat/add-language', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              roomId: params.roomId,
              language: selectedLanguage
            })
          });
          console.log('Successfully added guest language to room');
        } catch (langError) {
          console.error('Error adding language to room:', langError);
          // Don't fail the join process if language addition fails
        }
        
        console.log('Successfully added guest to chat, showing chat...');
        setShowChat(true);
      } catch (error) {
        console.error('Error joining chat:', error);
        if (error.message.includes('Chat is full')) {
          setJoinError('This chat is full. Maximum 4 participants allowed.');
        } else {
          setJoinError('Failed to join chat. Please try again.');
        }
        // Don't show chat if there's an error
      } finally {
        setIsJoining(false);
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <div className="w-16 h-16 border-4 border-primary/20 border-t-primary rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Connecting to chat...</p>
        </motion.div>
      </div>
    );
  }

  if (!roomData || !roomData.isActive) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center max-w-md"
        >
          <div className="text-6xl mb-4">🔒</div>
          <h1 className="text-2xl font-bold mb-2">Chat Room Not Found</h1>
          <p className="text-muted-foreground mb-6">
            This chat room doesn't exist or has been closed. Please check the link and try again.
          </p>
          <Button onClick={() => router.push('/')} variant="outline">
            Go to Homepage
          </Button>
        </motion.div>
      </div>
    );
  }

  if (showChat && user) {
    return (
      <GuestChatArea 
        roomId={params.roomId}
        guestName={guestName}
        language={selectedLanguage}
        user={user}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 flex items-center justify-center p-4">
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

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 w-full max-w-md"
      >
        <Card className="bg-background/80 backdrop-blur-sm border-border/50 shadow-xl">
          <CardHeader className="text-center pb-4">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
              className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4"
            >
              <MessageCircle className="w-8 h-8 text-primary" />
            </motion.div>
            <CardTitle className="text-2xl">
              {user?.isAnonymous ? 'Join the Conversation' : 'Join as Guest'}
            </CardTitle>
            <CardDescription>
              {user?.isAnonymous ? (
                <>You've been invited to chat with <span className="font-medium text-foreground">{roomData.hostName}</span></>
              ) : (
                <>You're joining as a guest in <span className="font-medium text-foreground">{roomData.hostName}</span>'s chat</>
              )}
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-6">
            {/* Guest Name Input */}
            <div className="space-y-2">
              <Label htmlFor="guestName">
                {user?.isAnonymous ? "What's your name?" : "How should others see you?"}
              </Label>
              <Input
                id="guestName"
                placeholder={user?.isAnonymous ? "Enter your name" : "Enter your display name"}
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                className="w-full"
                autoFocus
              />
            </div>

            {/* Language Selection */}
            <div className="space-y-3">
              <Label className="flex items-center gap-2">
                <Globe className="w-4 h-4" />
                What's your preferred language?
              </Label>
              <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto">
                {LANGUAGES.map((lang) => (
                  <motion.button
                    key={lang.code}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.2, ease: "easeOut" }}
                    onClick={() => setSelectedLanguage(lang.code)}
                    className={`p-3 rounded-lg border text-left transition-colors duration-150 ${
                      selectedLanguage === lang.code
                        ? 'border-primary bg-primary/10 text-primary'
                        : 'border-border hover:border-primary/50 hover:bg-accent/50'
                    }`}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{lang.flag}</span>
                      <span className="text-sm font-medium">{lang.name}</span>
                    </div>
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Join Button */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="space-y-3"
            >
              <Button
                onClick={handleJoinChat}
                disabled={!guestName.trim() || !selectedLanguage || isJoining}
                className="w-full gap-2"
                size="lg"
              >
                {isJoining ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                    Joining...
                  </>
                ) : (
                  <>
                    <Users className="w-4 h-4" />
                    Join Chat
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </Button>
              
              {joinError && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg"
                >
                  <p className="text-sm text-red-600 dark:text-red-400 text-center">
                    {joinError}
                  </p>
                </motion.div>
              )}
            </motion.div>

            {/* Privacy Notice */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
              className="text-xs text-muted-foreground text-center"
            >
              {user?.isAnonymous ? (
                <>No account required • Your messages are private to this chat</>
              ) : (
                <>Joining as guest • Your messages are private to this chat</>
              )}
            </motion.p>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
