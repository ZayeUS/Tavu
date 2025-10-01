"use client";

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Users, 
  Loader2
} from 'lucide-react';
import { useAnimationVariants } from '@/lib/animation-utils';
import { PaginatedList } from '@/components/ui/Pagination';
import { SecureAvatar } from '@/components/ui/SecureAvatar';
import StatusIndicator from '@/components/ui/StatusIndicator';
import { toast } from 'sonner';
import { auth } from '@/lib/firebase';

export function ConnectionsSection({ isBusinessWorkspace, activeWorkspaceId }) {
  const [connections, setConnections] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const { getVariants, getTransition, getHover, getTap, shouldAnimate } = useAnimationVariants();

  // Fetch connections or team members on component mount
  useEffect(() => {
    if (isBusinessWorkspace) {
      fetchTeamMembers();
    } else {
      fetchConnections();
    }
  }, [isBusinessWorkspace, activeWorkspaceId]);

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

  const fetchTeamMembers = async () => {
    try {
      const token = await auth.currentUser.getIdToken();
      const response = await fetch(`/api/workspace/members?organizationId=${activeWorkspaceId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setConnections(data || []);
      } else {
        toast.error('Failed to fetch team members');
      }
    } catch (error) {
      console.error('Error fetching team members:', error);
      toast.error('Failed to fetch team members');
    } finally {
      setIsLoading(false);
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
        <p className="text-xs text-muted-foreground truncate">@{user.username || 'no-username'}</p>
      </div>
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
      <h3 className="font-semibold mb-2 text-sm text-foreground">
        {isBusinessWorkspace ? 'No team members yet' : 'No connections yet'}
      </h3>
      <p className="text-xs text-muted-foreground max-w-xs leading-relaxed">
        {isBusinessWorkspace 
          ? 'Invite team members to start collaborating in this workspace'
          : 'Connect with people to start conversations and build your network'
        }
      </p>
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
            <UserCard
              key={user.id}
              user={user}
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
