import { create } from 'zustand';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Memoization cache for in-flight requests
const fetchPromises = new Map();

export const useUserStore = create((set, get) => ({
  user: null,
  isLoading: true,
  authReady: false,
  isSidebarCollapsed: false,
  fetchUser: (uid, retries = 3) => {
    if (!uid) {
      return set({ user: null, isLoading: false });
    }

    // If a request for this UID is already in flight, return the existing promise
    if (fetchPromises.has(uid)) {
      return fetchPromises.get(uid);
    }

    const promise = (async () => {
      set({ isLoading: true });
      try {
        const response = await fetch(`/api/user-profile?uid=${uid}`);
        
        if (!response.ok) {
          if (response.status === 404 && retries > 0) {
            console.warn(`User profile not found for uid: ${uid}. Retrying...`);
            await sleep(1000); // Wait for 1 second before retrying
            // Don't return here, let the recursive call handle it
            return get().fetchUser(uid, retries - 1);
          }
          throw new Error('Failed to fetch user data');
        }

        const userData = await response.json();
        set({ user: userData, isLoading: false });
        return userData;
      } catch (error) {
        console.error('Error fetching user:', error);
        set({ user: null, isLoading: false });
        // Re-throw the error so callers can handle it if needed
        throw error;
      } finally {
        // Clean up the promise from the cache once it has resolved or failed
        fetchPromises.delete(uid);
      }
    })();

    // Store the promise in the cache
    fetchPromises.set(uid, promise);
    return promise;
  },
  clearUser: () => set({ user: null, isLoading: false }),
  setUser: (user) => set({ user }),
  setAuthReady: (authReady) => set({ authReady }),
  setIsLoading: (isLoading) => set({ isLoading }),
  setIsSidebarCollapsed: (isSidebarCollapsed) => set({ isSidebarCollapsed }),
}));

export default useUserStore;
