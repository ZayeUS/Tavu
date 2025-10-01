"use client";

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, X, Plus, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { SecureAvatar } from '@/components/ui/SecureAvatar';
import { ConnectionSearch } from '@/components/ui/ConnectionSearch';
import { AnimatedDialog } from '@/components/ui/AnimatedDialog';
import { toast } from 'sonner';
import { auth } from '@/lib/firebase';
import { useAnimationVariants } from '@/lib/animation-utils';

export function CreateGroupDialog({ isOpen, onClose, onGroupCreated, activeWorkspaceId }) {
  const [groupName, setGroupName] = useState('');
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [isCreating, setIsCreating] = useState(false);
  const { getVariants, getTransition, shouldAnimate } = useAnimationVariants();

  // Reset form when dialog opens/closes
  useEffect(() => {
    if (!isOpen) {
      setGroupName('');
      setSelectedMembers([]);
    }
  }, [isOpen]);

  const handleUserSelect = (user) => {
    // Check if user is already selected
    if (selectedMembers.find(member => member.id === user.id)) {
      return;
    }
    
    setSelectedMembers(prev => [...prev, user]);
  };

  const handleRemoveMember = (userId) => {
    setSelectedMembers(prev => prev.filter(member => member.id !== userId));
  };

  const handleCreateGroup = async () => {
    if (!groupName.trim()) {
      toast.error('Please enter a group name');
      return;
    }

    if (selectedMembers.length === 0) {
      toast.error('Please select at least one member');
      return;
    }

    setIsCreating(true);
    try {
      const token = await auth.currentUser.getIdToken();
      const response = await fetch('/api/groups/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          name: groupName.trim(),
          memberIds: selectedMembers.map(member => member.id),
          organizationId: activeWorkspaceId
        })
      });

      const data = await response.json();

      if (response.ok) {
        toast.success('Group created successfully!');
        onGroupCreated?.(data.group);
        onClose();
      } else {
        toast.error(data.error || 'Failed to create group');
      }
    } catch (error) {
      console.error('Error creating group:', error);
      toast.error('Failed to create group');
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <AnimatedDialog
      isOpen={isOpen}
      onClose={onClose}
      title="Create New Group"
      icon={Users}
      maxWidth="max-w-sm sm:max-w-md"
    >
      <div className="space-y-4">
          {/* Group Name Input */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Group Name</label>
            <Input
              placeholder="Enter group name..."
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              maxLength={100}
              disabled={isCreating}
            />
          </div>

          {/* Member Search */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Add Members</label>
            <ConnectionSearch
              onUserSelect={handleUserSelect}
              placeholder="Search your connections to add..."
            />
            <p className="text-xs text-muted-foreground">
              You can only add people you're already connected with to groups.
            </p>
          </div>

          {/* Selected Members */}
          {selectedMembers.length > 0 && (
            <motion.div 
              className="space-y-2"
              {...getVariants('fadeInUp')}
              transition={getTransition({ duration: 0.3 })}
            >
              <label className="text-sm font-medium">
                Selected Members ({selectedMembers.length})
              </label>
              <div className="space-y-2 max-h-32 overflow-y-auto">
                {selectedMembers.map((member) => (
                  <motion.div
                    key={member.id}
                    initial={shouldAnimate ? { opacity: 0, x: -10 } : { opacity: 1, x: 0 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={getTransition({ duration: 0.2 })}
                    className="flex items-center gap-3 p-2 bg-muted/50 rounded-lg"
                  >
                    <SecureAvatar
                      avatarKey={member.profile_url}
                      fallbackText={member.full_name}
                      className="h-8 w-8"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">
                        {member.full_name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        @{member.username || 'no-username'}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveMember(member.id)}
                      disabled={isCreating}
                      className="h-8 w-8 p-0"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-2 pt-4">
            <Button
              variant="outline"
              onClick={onClose}
              disabled={isCreating}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handleCreateGroup}
              disabled={isCreating || !groupName.trim() || selectedMembers.length === 0}
              className="flex-1 gap-2"
            >
              {isCreating ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" />
                  Create Group
                </>
              )}
            </Button>
          </div>
        </div>
    </AnimatedDialog>
  );
}
