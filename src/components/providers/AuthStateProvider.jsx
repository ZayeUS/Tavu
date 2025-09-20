"use client";

import { useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, manageUserPresence } from '@/lib/firebase';
import useUserStore from '@/lib/stores/useUserStore';

export default function AuthStateProvider({ children }) {
  const { fetchUser, clearUser, setAuthReady } = useUserStore();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        if (user.isAnonymous) {
          // THIS IS A GUEST USER
          // 1. Do NOT try to fetch their profile from PostgreSQL database
          // 2. Do NOT redirect them to the main '/dashboard'
          // 3. Just store their temporary UID in Zustand for chat identification
          // 4. Let them proceed to the chat page they were invited to
          console.log('Guest user detected:', user.uid);
          
          // Create a minimal user object for anonymous users
          const guestUser = {
            uid: user.uid,
            isAnonymous: true,
            isGuest: true,
            // No other profile data needed for guests
          };
          
          // Store the guest user in Zustand without fetching from database
          useUserStore.getState().setUser(guestUser);
        } else {
          // THIS IS A FULL APPLICATION USER
          // 1. This is the existing logic
          // 2. Fetch their full profile from PostgreSQL database
          // 3. Store their complete profile (name, email, role, etc.) in Zustand
          // 4. Grant them access to the main application dashboard and features
          console.log('Full user detected:', user.uid);
          await fetchUser(user.uid);
          
          // Start managing presence for authenticated users
          manageUserPresence(user.uid);
        }
      } else {
        // NO USER IS LOGGED IN
        // Clear the user state
        clearUser();
      }
      setAuthReady(true); // Signal that initial auth check is complete
    });

    return () => unsubscribe();
  }, [fetchUser, clearUser, setAuthReady]);

  return <>{children}</>;
}
