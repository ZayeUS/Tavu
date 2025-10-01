"use client";

import { useEffect } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth, manageUserPresence } from '@/lib/firebase';
import useUserStore from '@/lib/stores/useUserStore';
import { 
  getFailedAttempts, 
  incrementFailedAttempts, 
  clearFailedAttempts, 
  shouldLogoutUser 
} from '@/lib/auth-attempts';

export default function AuthStateProvider({ children }) {
  const { fetchUser, clearUser, setAuthReady, setActiveWorkspaceId } = useUserStore();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        if (user.isAnonymous) {
          // THIS IS A GUEST USER
          // 1. Do NOT try to fetch their profile from PostgreSQL database
          // 2. Do NOT redirect them to the main '/dashboard'
          // 3. Just store their temporary UID in Zustand for chat identification
          // 4. Let them proceed to the chat page they were invited to
          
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
          // 1. Check if user should be logged out due to failed attempts
          if (shouldLogoutUser(user.uid)) {
            console.warn(`User ${user.uid} has exceeded maximum failed attempts. Logging out.`);
            await signOut(auth);
            clearFailedAttempts(user.uid);
            return;
          }
          
          // 2. Try to fetch their full profile from PostgreSQL database
          try {
            await fetchUser(user.uid);

            // Set default active workspace if user has organizations and none is set
            const userData = useUserStore.getState().user;
            if (userData?.organizations && userData.organizations.length > 0) {
              const currentActiveId = useUserStore.getState().activeWorkspaceId;
              const hasCurrentWorkspace = userData.organizations.some(org => org.id === currentActiveId);

              if (!currentActiveId || !hasCurrentWorkspace) {
                // Set the first organization as active workspace
                setActiveWorkspaceId(userData.organizations[0].id);
              }
            }

            // If successful, clear any failed attempts
            clearFailedAttempts(user.uid);

            // Start managing presence for authenticated users
            manageUserPresence(user.uid);
          } catch (error) {
            // If user doesn't exist in database, increment failed attempts
            if (error.message?.includes('User not found') || error.statusCode === 404) {
              const attempts = incrementFailedAttempts(user.uid);
              console.warn(`User ${user.uid} not found in database. Attempt ${attempts.count}/${3}`);
              
              // If this is the 3rd failed attempt, logout the user
              if (attempts.count >= 3) {
                console.warn(`User ${user.uid} has exceeded maximum failed attempts. Logging out.`);
                await signOut(auth);
                clearFailedAttempts(user.uid);
                return;
              }
              
              // For failed attempts, don't clear user state yet - let them try again
              // The user will be logged out automatically on the 3rd attempt
              return;
            }
            
            // For other errors, still clear the user state
            clearUser();
            throw error;
          }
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
