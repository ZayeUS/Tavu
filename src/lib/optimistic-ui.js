/**
 * Optimistic UI utilities for SWR
 * Provides instant UI updates with rollback capabilities
 */

import { mutate } from 'swr';

/**
 * Optimistic update configuration
 */
export const optimisticConfig = {
  // Default rollback timeout (in milliseconds)
  rollbackTimeout: 10000,
  
  // Retry configuration for failed requests
  retryCount: 3,
  retryDelay: 1000,
  
  // Animation duration for optimistic updates
  animationDuration: 200,
};

/**
 * Create an optimistic update function
 */
export function createOptimisticUpdate({
  key,
  updateFn,
  rollbackFn,
  onSuccess,
  onError,
  timeout = optimisticConfig.rollbackTimeout
}) {
  return async (data, options = {}) => {
    const { 
      optimisticData, 
      rollbackData, 
      showError = true,
      retryOnError = true 
    } = options;

    // Store original data for rollback
    const originalData = rollbackData || await getCurrentData(key);
    
    try {
      // Apply optimistic update immediately
      if (optimisticData) {
        await mutate(key, optimisticData, false);
      }

      // Perform the actual update
      const result = await updateFn(data);
      
      // Revalidate with server data
      await mutate(key);
      
      // Call success callback
      if (onSuccess) {
        onSuccess(result);
      }
      
      return result;
    } catch (error) {
      // Rollback on error
      if (originalData) {
        await mutate(key, originalData, false);
      }
      
      // Call error callback
      if (onError) {
        onError(error);
      }
      
      // Show error to user if enabled
      if (showError) {
        showOptimisticError(error);
      }
      
      // Retry if enabled
      if (retryOnError) {
        return retryOptimisticUpdate({
          key,
          updateFn,
          data,
          originalData,
          retryCount: optimisticConfig.retryCount
        });
      }
      
      throw error;
    }
  };
}

/**
 * Get current data from SWR cache
 */
async function getCurrentData(key) {
  try {
    const { data } = await mutate(key);
    return data;
  } catch (error) {
    console.warn('Failed to get current data for rollback:', error);
    return null;
  }
}

/**
 * Retry optimistic update with exponential backoff
 */
async function retryOptimisticUpdate({
  key,
  updateFn,
  data,
  originalData,
  retryCount,
  attempt = 1
}) {
  if (attempt > retryCount) {
    throw new Error('Max retry attempts reached');
  }

  const delay = optimisticConfig.retryDelay * Math.pow(2, attempt - 1);
  
  await new Promise(resolve => setTimeout(resolve, delay));
  
  try {
    const result = await updateFn(data);
    await mutate(key);
    return result;
  } catch (error) {
    if (attempt < retryCount) {
      return retryOptimisticUpdate({
        key,
        updateFn,
        data,
        originalData,
        retryCount,
        attempt: attempt + 1
      });
    }
    
    // Final rollback
    if (originalData) {
      await mutate(key, originalData, false);
    }
    
    throw error;
  }
}

/**
 * Show optimistic error to user
 */
function showOptimisticError(error) {
  // This would integrate with your toast/notification system
  console.error('Optimistic update failed:', error);
  
  // Example with a toast system
  if (typeof window !== 'undefined' && window.toast) {
    window.toast.error('Action failed. Please try again.');
  }
}

/**
 * Optimistic message sending
 */
export function createOptimisticMessageSender({
  conversationKey,
  onSuccess,
  onError
}) {
  return createOptimisticUpdate({
    key: conversationKey,
    updateFn: async (messageData) => {
      const response = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(messageData)
      });
      
      if (!response.ok) {
        throw new Error('Failed to send message');
      }
      
      return response.json();
    },
    rollbackFn: (originalMessages) => originalMessages,
    onSuccess,
    onError
  });
}

/**
 * Optimistic connection request
 */
export function createOptimisticConnectionRequest({
  connectionsKey,
  onSuccess,
  onError
}) {
  return createOptimisticUpdate({
    key: connectionsKey,
    updateFn: async (connectionData) => {
      const response = await fetch('/api/connections/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(connectionData)
      });
      
      if (!response.ok) {
        throw new Error('Failed to send connection request');
      }
      
      return response.json();
    },
    rollbackFn: (originalConnections) => originalConnections,
    onSuccess,
    onError
  });
}

/**
 * Optimistic profile update
 */
export function createOptimisticProfileUpdate({
  profileKey,
  onSuccess,
  onError
}) {
  return createOptimisticUpdate({
    key: profileKey,
    updateFn: async (profileData) => {
      const response = await fetch('/api/profile/update', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profileData)
      });
      
      if (!response.ok) {
        throw new Error('Failed to update profile');
      }
      
      return response.json();
    },
    rollbackFn: (originalProfile) => originalProfile,
    onSuccess,
    onError
  });
}

/**
 * Optimistic guest chat creation
 */
export function createOptimisticGuestChat({
  guestChatsKey,
  onSuccess,
  onError
}) {
  return createOptimisticUpdate({
    key: guestChatsKey,
    updateFn: async (chatData) => {
      const response = await fetch('/api/guest-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(chatData)
      });
      
      if (!response.ok) {
        throw new Error('Failed to create guest chat');
      }
      
      return response.json();
    },
    rollbackFn: (originalChats) => originalChats,
    onSuccess,
    onError
  });
}

/**
 * Optimistic group creation
 */
export function createOptimisticGroupCreation({
  groupsKey,
  onSuccess,
  onError
}) {
  return createOptimisticUpdate({
    key: groupsKey,
    updateFn: async (groupData) => {
      const response = await fetch('/api/groups/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(groupData)
      });
      
      if (!response.ok) {
        throw new Error('Failed to create group');
      }
      
      return response.json();
    },
    rollbackFn: (originalGroups) => originalGroups,
    onSuccess,
    onError
  });
}

/**
 * Optimistic workspace invitation
 */
export function createOptimisticWorkspaceInvitation({
  invitationsKey,
  onSuccess,
  onError
}) {
  return createOptimisticUpdate({
    key: invitationsKey,
    updateFn: async (invitationData) => {
      const response = await fetch('/api/workspace/invite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(invitationData)
      });
      
      if (!response.ok) {
        throw new Error('Failed to send invitation');
      }
      
      return response.json();
    },
    rollbackFn: (originalInvitations) => originalInvitations,
    onSuccess,
    onError
  });
}

/**
 * Batch optimistic updates
 */
export function createBatchOptimisticUpdate(updates) {
  return async (data) => {
    const results = [];
    const rollbacks = [];
    
    try {
      // Apply all optimistic updates
      for (const update of updates) {
        const { key, optimisticData } = update;
        const originalData = await getCurrentData(key);
        rollbacks.push({ key, originalData });
        
        if (optimisticData) {
          await mutate(key, optimisticData, false);
        }
      }
      
      // Perform all actual updates
      for (const update of updates) {
        const result = await update.updateFn(data);
        results.push(result);
      }
      
      // Revalidate all keys
      await Promise.all(updates.map(update => mutate(update.key)));
      
      return results;
    } catch (error) {
      // Rollback all changes
      for (const rollback of rollbacks) {
        if (rollback.originalData) {
          await mutate(rollback.key, rollback.originalData, false);
        }
      }
      
      throw error;
    }
  };
}

/**
 * Optimistic UI state management
 */
export class OptimisticUIState {
  constructor() {
    this.pendingUpdates = new Map();
    this.rollbackData = new Map();
  }
  
  addPendingUpdate(key, updateId, optimisticData, originalData) {
    this.pendingUpdates.set(updateId, { key, optimisticData });
    this.rollbackData.set(updateId, originalData);
  }
  
  removePendingUpdate(updateId) {
    this.pendingUpdates.delete(updateId);
    this.rollbackData.delete(updateId);
  }
  
  rollbackUpdate(updateId) {
    const { key } = this.pendingUpdates.get(updateId);
    const originalData = this.rollbackData.get(updateId);
    
    if (key && originalData) {
      mutate(key, originalData, false);
    }
    
    this.removePendingUpdate(updateId);
  }
  
  rollbackAll() {
    for (const [updateId, { key }] of this.pendingUpdates) {
      const originalData = this.rollbackData.get(updateId);
      if (key && originalData) {
        mutate(key, originalData, false);
      }
    }
    
    this.pendingUpdates.clear();
    this.rollbackData.clear();
  }
  
  getPendingUpdates() {
    return Array.from(this.pendingUpdates.entries());
  }
}

// Global optimistic UI state instance
export const optimisticUIState = new OptimisticUIState();
