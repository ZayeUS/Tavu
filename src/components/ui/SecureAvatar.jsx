"use client";

import { useState, useEffect } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { auth } from '@/lib/firebase';

const avatarCache = new Map();

export function SecureAvatar({ avatarKey, fallbackText, ...props }) {
  const [avatarUrl, setAvatarUrl] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    async function fetchAvatarUrl() {
      if (!avatarKey) {
        setAvatarUrl(null);
        return;
      }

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
        avatarCache.set(avatarKey, data.url);
        setAvatarUrl(data.url);
      } catch (error) {
        console.error("Error fetching avatar URL:", error);
        setAvatarUrl(null); // Clear on error
      } finally {
        setIsLoading(false);
      }
    }

    fetchAvatarUrl();
  }, [avatarKey]);

  return (
    <Avatar {...props}>
      <AvatarImage src={avatarUrl} />
      <AvatarFallback>{fallbackText ? fallbackText[0] : 'U'}</AvatarFallback>
    </Avatar>
  );
}
