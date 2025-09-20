"use client";

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Users, 
  MessageCircle, 
  Loader2,
  AtSign
} from 'lucide-react';
import { useAnimationVariants } from '@/lib/animation-utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { SecureAvatar } from '@/components/ui/SecureAvatar';
import { toast } from 'sonner';
import { auth } from '@/lib/firebase';

export function ConnectionsSection({ onStartConversation }) {
  const [connections, setConnections] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const { getVariants, getTransition, getHover, getTap, shouldAnimate } = useAnimationVariants();

  // Fetch connections on component mount
  useEffect(() => {
    fetchConnections();
  }, []);

  const fetchConnections = async () => {
    try {
      const token = await auth.currentUser.getIdToken();
      const response = await fetch('/api/connections', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setConnections(data.accepted || []);
      } else {
        toast.error('Failed to fetch connections');
      }
    } catch (error) {
      console.error('Error fetching connections:', error);
      toast.error('Failed to fetch connections');
    } finally {
      setIsLoading(false);
    }
  };

  const startConversation = async (recipientId) => {
    try {
      const token = await auth.currentUser.getIdToken();
      const response = await fetch('/api/conversations/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ recipientId: recipientId })
      });

      const data = await response.json();

      if (response.ok) {
        onStartConversation(data.conversation);
      } else {
        toast.error(data.message || 'Failed to start conversation');
      }
    } catch (error) {
      console.error('Error starting conversation:', error);
      toast.error('Failed to start conversation');
    }
  };

  const UserCard = ({ user }) => (
    <motion.div
      {...getVariants('scaleIn')}
      whileHover={getHover({ 
        y: -4, 
        scale: 1.02,
        transition: { type: "spring", stiffness: 300, damping: 25 }
      })}
      whileTap={getTap({ scale: 0.98 })}
      transition={getTransition({ 
        type: "spring", 
        stiffness: 300, 
        damping: 25 
      })}
      className="flex items-center gap-3 p-3 bg-background/30 backdrop-blur-sm border border-border/30 rounded-xl hover:bg-background/50 hover:border-border/50 transition-all duration-300 shadow-sm hover:shadow-lg"
    >
      <SecureAvatar
        avatarKey={user.profile_url}
        fallbackText={user.full_name}
        className="h-10 w-10 flex-shrink-0"
      />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <h3 className="font-medium truncate text-sm">{user.full_name}</h3>
          <Badge variant="outline" className="text-xs">
            <AtSign className="h-3 w-3 mr-1" />
            {user.username}
          </Badge>
        </div>
        <p className="text-xs text-muted-foreground truncate">@{user.username}</p>
      </div>
      <motion.div
        whileHover={getHover({ scale: 1.05 })}
        whileTap={getTap({ scale: 0.95 })}
        transition={getTransition({ type: "spring", stiffness: 400, damping: 25 })}
      >
        <Button
          size="sm"
          variant="outline"
          onClick={() => startConversation(user.id)}
          className="gap-2 text-xs px-3 transition-all duration-200"
        >
          <MessageCircle className="h-3 w-3" />
          Chat
        </Button>
      </motion.div>
    </motion.div>
  );

  const LoadingState = () => (
    <motion.div 
      className="flex items-center justify-center py-8"
      {...getVariants('fadeInUp')}
      transition={getTransition({ duration: 0.5 })}
    >
      <div className="flex items-center gap-2 text-muted-foreground">
        <Loader2 className={`h-4 w-4 ${shouldAnimate ? 'animate-spin' : ''}`} />
        Loading...
      </div>
    </motion.div>
  );

  const EmptyState = () => (
    <motion.div 
      className="flex flex-col items-center justify-center py-8 text-center"
      {...getVariants('fadeInUp')}
      transition={getTransition({ duration: 0.5 })}
    >
      <div className="w-12 h-12 bg-background/30 backdrop-blur-sm border border-border/30 rounded-full flex items-center justify-center mb-3 shadow-sm">
        <Users className="h-6 w-6 text-muted-foreground" />
      </div>
      <h3 className="font-medium mb-1 text-sm">No connections yet</h3>
      <p className="text-xs text-muted-foreground max-w-xs">Connect with people to start conversations</p>
    </motion.div>
  );

  if (isLoading) {
    return <LoadingState />;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Users className="h-4 w-4 text-primary" />
        <h3 className="text-sm font-medium text-foreground">Connections</h3>
      </div>
      
      {connections.length > 0 ? (
        <div className="space-y-3">
          {connections.map((user) => (
            <UserCard key={user.id} user={user} />
          ))}
        </div>
      ) : (
        <EmptyState />
      )}
    </div>
  );
}
