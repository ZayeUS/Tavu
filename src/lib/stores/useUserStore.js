import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const fetchPromises = new Map();

export const useUserStore = create(
  persist(
    (set, get) => ({
      user: null,
      isLoading: true,
      authReady: false,
      isSidebarCollapsed: false,
      activeWorkspaceId: null,
      fetchUser: (uid, retries = 3) => {
        if (!uid) {
          set({ user: null, isLoading: false });
          return Promise.resolve(null);
        }

        if (fetchPromises.has(uid)) {
          return fetchPromises.get(uid);
        }

        const promise = (async () => {
          try {
            set({ isLoading: true });
            const response = await fetch(`/api/user-profile?uid=${uid}`);
            
            if (!response.ok) {
              if (response.status === 404 && retries > 0) {
                await sleep(1000);
                // Crucially, we don't return here. We let the recursive call
                // happen outside the cache check.
                // We also need to clean up the current promise from the cache before retrying.
                fetchPromises.delete(uid);
                return get().fetchUser(uid, retries - 1);
              }
              
              // For 404 errors, throw a specific error that can be caught by AuthStateProvider
              if (response.status === 404) {
                const error = new Error('User not found in database');
                error.statusCode = 404;
                throw error;
              }
              
              throw new Error('Failed to fetch user data');
            }

            const userData = await response.json();
            set({ user: userData, isLoading: false });
            return userData;
          } catch (error) {
            set({ user: null, isLoading: false });
            throw error; // Re-throw so SWR or other hooks can catch it
          } finally {
            // Only delete the promise if it's the final resolution, not a retry step
            if (get().user || retries === 0) {
                fetchPromises.delete(uid);
            }
          }
        })();

        fetchPromises.set(uid, promise);
        return promise;
      },
      clearUser: () => set({ user: null, isLoading: false }),
      setUser: (user) => set({ user }),
      setAuthReady: (authReady) => set({ authReady }),
      setIsLoading: (isLoading) => set({ isLoading }),
      setIsSidebarCollapsed: (isSidebarCollapsed) => set({ isSidebarCollapsed }),
      setActiveWorkspaceId: (activeWorkspaceId) => set({ activeWorkspaceId }),
    }),
    {
      name: 'user-storage',
      partialize: (state) => ({
        isSidebarCollapsed: state.isSidebarCollapsed,
        activeWorkspaceId: state.activeWorkspaceId
      }),
    }
  )
);

export default useUserStore;
