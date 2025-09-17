"use client";

import { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { auth } from '@/lib/firebase';

let avatarCache = new Map();

// Function to clear the cache, can be called from other components
export const clearAvatarCache = () => {
  avatarCache.clear();
  console.log('Avatar cache cleared');
};

export function SecureAvatar({ avatarKey, fallbackText, ...props }) {
  const [avatarUrl, setAvatarUrl] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (avatarKey && avatarKey.startsWith('blob:')) {
      setAvatarUrl(avatarKey);
      return;
    }

    async function fetchAvatarUrl() {
      if (!avatarKey) {
        setAvatarUrl(null);
        return;
      }

      // Check cache first
      if (avatarCache.has(avatarKey)) {
        setAvatarUrl(avatarCache.get(avatarKey));
        return;
      }

      setIsLoading(true);
      try {
        const token = await auth.currentUser?.getIdToken();
        if (!token) {
            throw new Error("User not authenticated.");
        }

        const response = await fetch(`/api/profile/view-url?key=${avatarKey}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) {
          throw new Error('Failed to fetch view URL');
        }

        const data = await response.json();

        // Double-check cache after API call (in case it was set by another instance)
        if (avatarCache.has(avatarKey)) {
          setAvatarUrl(avatarCache.get(avatarKey));
        } else {
          avatarCache.set(avatarKey, data.url);
          setAvatarUrl(data.url);
        }
      } catch (error) {
        console.error("Error fetching avatar URL:", error);
        setAvatarUrl(null); // Clear on error
      } finally {
        setIsLoading(false);
      }
    }

    fetchAvatarUrl();
  }, [avatarKey]);

  if (isLoading) {
    return (
      <Avatar {...props}>
        <div className="flex items-center justify-center h-full w-full rounded-full bg-muted">
          <Loader2 className="h-1/2 w-1/2 animate-spin text-muted-foreground" />
        </div>
      </Avatar>
    );
  }

  return (
    <Avatar {...props}>
      <AvatarImage src={avatarUrl} />
      <AvatarFallback>{fallbackText ? fallbackText.charAt(0).toUpperCase() : 'U'}</AvatarFallback>
    </Avatar>
  );
}
