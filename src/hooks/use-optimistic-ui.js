import { useState, useCallback, useRef } from 'react';
import { mutate } from 'swr';
import { 
  createOptimisticUpdate, 
  optimisticUIState,
  createOptimisticMessageSender,
  createOptimisticConnectionRequest,
  createOptimisticProfileUpdate,
  createOptimisticGuestChat,
  createOptimisticGroupCreation,
  createOptimisticWorkspaceInvitation
} from '@/lib/optimistic-ui';
import { toast } from 'sonner';

/**
 * Hook for optimistic UI updates
 */
export function useOptimisticUI() {
  const [isUpdating, setIsUpdating] = useState(false);
  const [pendingUpdates, setPendingUpdates] = useState(new Set());
  const updateIdRef = useRef(0);

  const generateUpdateId = useCallback(() => {
    return `update_${Date.now()}_${++updateIdRef.current}`;
  }, []);

  const createOptimisticAction = useCallback(({
    key,
    updateFn,
    optimisticData,
    rollbackData,
    onSuccess,
    onError,
    showError = true
  }) => {
    return async (data) => {
      const updateId = generateUpdateId();
      setIsUpdating(true);
      setPendingUpdates(prev => new Set(prev).add(updateId));

      try {
        // Apply optimistic update
        if (optimisticData) {
          await mutate(key, optimisticData, false);
          optimisticUIState.addPendingUpdate(key, updateId, optimisticData, rollbackData);
        }

        // Perform actual update
        const result = await updateFn(data);
        
        // Revalidate with server data
        await mutate(key);
        
        // Clean up
        optimisticUIState.removePendingUpdate(updateId);
        setPendingUpdates(prev => {
          const newSet = new Set(prev);
          newSet.delete(updateId);
          return newSet;
        });

        // Success callback
        if (onSuccess) {
          onSuccess(result);
        }

        return result;
      } catch (error) {
        // Rollback on error
        optimisticUIState.rollbackUpdate(updateId);
        setPendingUpdates(prev => {
          const newSet = new Set(prev);
          newSet.delete(updateId);
          return newSet;
        });

        // Error callback
        if (onError) {
          onError(error);
        }

        // Show error
        if (showError) {
          toast.error('Action failed. Please try again.');
        }

        throw error;
      } finally {
        setIsUpdating(false);
      }
    };
  }, [generateUpdateId]);

  const rollbackAll = useCallback(() => {
    optimisticUIState.rollbackAll();
    setPendingUpdates(new Set());
  }, []);

  return {
    createOptimisticAction,
    isUpdating,
    pendingUpdates: Array.from(pendingUpdates),
    rollbackAll
  };
}

/**
 * Hook for optimistic message sending
 */
export function useOptimisticMessageSender(conversationId) {
  const [isSending, setIsSending] = useState(false);
  const [pendingMessages, setPendingMessages] = useState(new Map());

  const sendMessage = useCallback(async (messageData) => {
    const messageId = `temp_${Date.now()}_${Math.random()}`;
    const tempMessage = {
      id: messageId,
      ...messageData,
      timestamp: new Date(),
      isPending: true,
      isOptimistic: true
    };

    setIsSending(true);
    setPendingMessages(prev => new Map(prev).set(messageId, tempMessage));

    // Optimistically add message to conversation
    const conversationKey = `/api/conversations/${conversationId}/messages`;
    const currentMessages = await getCurrentMessages(conversationKey);
    const optimisticMessages = [...(currentMessages || []), tempMessage];
    
    await mutate(conversationKey, optimisticMessages, false);

    try {
      const response = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(messageData)
      });

      if (!response.ok) {
        throw new Error('Failed to send message');
      }

      const result = await response.json();
      
      // Remove pending message and revalidate
      setPendingMessages(prev => {
        const newMap = new Map(prev);
        newMap.delete(messageId);
        return newMap;
      });
      
      await mutate(conversationKey);
      
      toast.success('Message sent');
      return result;
    } catch (error) {
      // Rollback optimistic update
      await mutate(conversationKey, currentMessages, false);
      setPendingMessages(prev => {
        const newMap = new Map(prev);
        newMap.delete(messageId);
        return newMap;
      });
      
      toast.error('Failed to send message');
      throw error;
    } finally {
      setIsSending(false);
    }
  }, [conversationId]);

  return {
    sendMessage,
    isSending,
    pendingMessages: Array.from(pendingMessages.values())
  };
}

/**
 * Hook for optimistic connection requests
 */
export function useOptimisticConnectionRequest() {
  const [isRequesting, setIsRequesting] = useState(false);
  const [pendingRequests, setPendingRequests] = useState(new Set());

  const sendConnectionRequest = useCallback(async (connectionData) => {
    const requestId = `temp_${Date.now()}_${Math.random()}`;
    const tempRequest = {
      id: requestId,
      ...connectionData,
      status: 'pending_sent',
      isPending: true,
      isOptimistic: true
    };

    setIsRequesting(true);
    setPendingRequests(prev => new Set(prev).add(requestId));

    // Optimistically add to connections
    const connectionsKey = '/api/connections';
    const currentConnections = await getCurrentConnections(connectionsKey);
    const optimisticConnections = {
      ...currentConnections,
      pending_sent: [...(currentConnections?.pending_sent || []), tempRequest]
    };
    
    await mutate(connectionsKey, optimisticConnections, false);

    try {
      const response = await fetch('/api/connections/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(connectionData)
      });

      if (!response.ok) {
        throw new Error('Failed to send connection request');
      }

      const result = await response.json();
      
      // Remove pending request and revalidate
      setPendingRequests(prev => {
        const newSet = new Set(prev);
        newSet.delete(requestId);
        return newSet;
      });
      
      await mutate(connectionsKey);
      
      toast.success('Connection request sent');
      return result;
    } catch (error) {
      // Rollback optimistic update
      await mutate(connectionsKey, currentConnections, false);
      setPendingRequests(prev => {
        const newSet = new Set(prev);
        newSet.delete(requestId);
        return newSet;
      });
      
      toast.error('Failed to send connection request');
      throw error;
    } finally {
      setIsRequesting(false);
    }
  }, []);

  return {
    sendConnectionRequest,
    isRequesting,
    pendingRequests: Array.from(pendingRequests)
  };
}

/**
 * Hook for optimistic profile updates
 */
export function useOptimisticProfileUpdate() {
  const [isUpdating, setIsUpdating] = useState(false);

  const updateProfile = useCallback(async (profileData) => {
    const profileKey = '/api/profile';
    const currentProfile = await getCurrentProfile(profileKey);
    const optimisticProfile = { ...currentProfile, ...profileData };
    
    setIsUpdating(true);
    await mutate(profileKey, optimisticProfile, false);

    try {
      const response = await fetch('/api/profile/update', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profileData)
      });

      if (!response.ok) {
        throw new Error('Failed to update profile');
      }

      const result = await response.json();
      await mutate(profileKey);
      
      toast.success('Profile updated');
      return result;
    } catch (error) {
      // Rollback optimistic update
      await mutate(profileKey, currentProfile, false);
      toast.error('Failed to update profile');
      throw error;
    } finally {
      setIsUpdating(false);
    }
  }, []);

  return {
    updateProfile,
    isUpdating
  };
}

/**
 * Hook for optimistic guest chat creation
 */
export function useOptimisticGuestChatCreation() {
  const [isCreating, setIsCreating] = useState(false);

  const createGuestChat = useCallback(async (chatData) => {
    const guestChatsKey = '/api/guest-chat';
    const currentChats = await getCurrentGuestChats(guestChatsKey);
    const tempChat = {
      id: `temp_${Date.now()}_${Math.random()}`,
      ...chatData,
      isPending: true,
      isOptimistic: true,
      created_at: new Date().toISOString()
    };
    const optimisticChats = [...(currentChats || []), tempChat];
    
    setIsCreating(true);
    await mutate(guestChatsKey, optimisticChats, false);

    try {
      const response = await fetch('/api/guest-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(chatData)
      });

      if (!response.ok) {
        throw new Error('Failed to create guest chat');
      }

      const result = await response.json();
      await mutate(guestChatsKey);
      
      toast.success('Guest chat created');
      return result;
    } catch (error) {
      // Rollback optimistic update
      await mutate(guestChatsKey, currentChats, false);
      toast.error('Failed to create guest chat');
      throw error;
    } finally {
      setIsCreating(false);
    }
  }, []);

  return {
    createGuestChat,
    isCreating
  };
}

/**
 * Hook for optimistic group creation
 */
export function useOptimisticGroupCreation() {
  const [isCreating, setIsCreating] = useState(false);

  const createGroup = useCallback(async (groupData) => {
    const groupsKey = '/api/groups';
    const currentGroups = await getCurrentGroups(groupsKey);
    const tempGroup = {
      id: `temp_${Date.now()}_${Math.random()}`,
      ...groupData,
      isPending: true,
      isOptimistic: true,
      created_at: new Date().toISOString()
    };
    const optimisticGroups = [...(currentGroups || []), tempGroup];
    
    setIsCreating(true);
    await mutate(groupsKey, optimisticGroups, false);

    try {
      const response = await fetch('/api/groups/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(groupData)
      });

      if (!response.ok) {
        throw new Error('Failed to create group');
      }

      const result = await response.json();
      await mutate(groupsKey);
      
      toast.success('Group created');
      return result;
    } catch (error) {
      // Rollback optimistic update
      await mutate(groupsKey, currentGroups, false);
      toast.error('Failed to create group');
      throw error;
    } finally {
      setIsCreating(false);
    }
  }, []);

  return {
    createGroup,
    isCreating
  };
}

/**
 * Hook for optimistic workspace invitations
 */
export function useOptimisticWorkspaceInvitation() {
  const [isInviting, setIsInviting] = useState(false);

  const sendInvitation = useCallback(async (invitationData) => {
    const invitationsKey = '/api/workspace/invitations';
    const currentInvitations = await getCurrentInvitations(invitationsKey);
    const tempInvitation = {
      id: `temp_${Date.now()}_${Math.random()}`,
      ...invitationData,
      status: 'pending',
      isPending: true,
      isOptimistic: true,
      created_at: new Date().toISOString()
    };
    const optimisticInvitations = [...(currentInvitations || []), tempInvitation];
    
    setIsInviting(true);
    await mutate(invitationsKey, optimisticInvitations, false);

    try {
      const response = await fetch('/api/workspace/invite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(invitationData)
      });

      if (!response.ok) {
        throw new Error('Failed to send invitation');
      }

      const result = await response.json();
      await mutate(invitationsKey);
      
      toast.success('Invitation sent');
      return result;
    } catch (error) {
      // Rollback optimistic update
      await mutate(invitationsKey, currentInvitations, false);
      toast.error('Failed to send invitation');
      throw error;
    } finally {
      setIsInviting(false);
    }
  }, []);

  return {
    sendInvitation,
    isInviting
  };
}

// Helper functions to get current data
async function getCurrentMessages(key) {
  try {
    const { data } = await mutate(key);
    return data;
  } catch (error) {
    return null;
  }
}

async function getCurrentConnections(key) {
  try {
    const { data } = await mutate(key);
    return data;
  } catch (error) {
    return null;
  }
}

async function getCurrentProfile(key) {
  try {
    const { data } = await mutate(key);
    return data;
  } catch (error) {
    return null;
  }
}

async function getCurrentGuestChats(key) {
  try {
    const { data } = await mutate(key);
    return data;
  } catch (error) {
    return null;
  }
}

async function getCurrentGroups(key) {
  try {
    const { data } = await mutate(key);
    return data;
  } catch (error) {
    return null;
  }
}

async function getCurrentInvitations(key) {
  try {
    const { data } = await mutate(key);
    return data;
  } catch (error) {
    return null;
  }
}
