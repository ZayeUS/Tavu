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
import { PaginatedList } from '@/components/ui/Pagination';
import { ConversationItem } from '@/components/ui/ConversationItem';
import { SecureAvatar } from '@/components/ui/SecureAvatar';
import StatusIndicator from '@/components/ui/StatusIndicator';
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
        y: -2, 
        scale: 1.01,
        transition: { type: "spring", stiffness: 300, damping: 25 }
      })}
      whileTap={getTap({ scale: 0.98 })}
      transition={getTransition({ 
        type: "spring", 
        stiffness: 300, 
        damping: 25 
      })}
      className="flex items-center gap-4 p-4 bg-background/30 backdrop-blur-sm border border-border/20 rounded-xl hover:bg-background/50 hover:border-border/40 transition-all duration-300 shadow-sm hover:shadow-md"
    >
      <div className="relative">
        <SecureAvatar
          avatarKey={user.profile_url}
          fallbackText={user.full_name}
          className="h-12 w-12 flex-shrink-0"
        />
        <StatusIndicator 
          userId={user.id} 
          className="absolute -bottom-1 -right-1"
          size="small"
        />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <h3 className="font-semibold truncate text-sm text-foreground">{user.full_name}</h3>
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
          className="gap-2 text-xs px-4 py-2 transition-all duration-200 hover:bg-primary hover:text-primary-foreground"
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
      <div className="w-16 h-16 bg-gradient-to-br from-purple-500/10 to-purple-600/10 backdrop-blur-sm border border-purple-200/20 rounded-2xl flex items-center justify-center mb-4 shadow-lg">
        <Users className="h-8 w-8 text-purple-600" />
      </div>
      <h3 className="font-semibold mb-2 text-sm text-foreground">No connections yet</h3>
      <p className="text-xs text-muted-foreground max-w-xs leading-relaxed">Connect with people to start conversations and build your network</p>
    </motion.div>
  );

  if (isLoading) {
    return <LoadingState />;
  }

  return (
    <div className="space-y-4">
      {connections.length > 0 ? (
        <PaginatedList
          items={connections}
          itemsPerPage={5}
          renderItem={(user, index) => (
            <ConversationItem
              key={user.id}
              conversation={{
                id: user.id,
                name: user.full_name,
                subtitle: `@${user.username}`,
                isActive: true
              }}
              isSelected={false}
              onClick={() => startConversation(user.id)}
              type="connection"
              className="h-20"
            />
          )}
          emptyMessage="No connections found"
        />
      ) : (
        <EmptyState />
      )}
    </div>
  );
}
