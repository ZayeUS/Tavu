import { create } from 'zustand';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export const useUserStore = create((set, get) => ({
  user: null,
  isLoading: true,
  authReady: false, // New state to track initial auth check
  isSidebarCollapsed: false,
  fetchUser: async (uid, retries = 3) => {
    if (!uid) {
        return set({ user: null, isLoading: false });
    }

    set({ isLoading: true });
    try {
      const response = await fetch(`/api/user-profile?uid=${uid}`);
      
      if (!response.ok) {
        if (response.status === 404 && retries > 0) {
          console.warn(`User profile not found for uid: ${uid}. Retrying...`);
          await sleep(1000); // Wait for 1 second before retrying
          return get().fetchUser(uid, retries - 1);
        }
        throw new Error('Failed to fetch user data');
      }

      const userData = await response.json();
      return set({ user: userData, isLoading: false });
    } catch (error) {
      console.error('Error fetching user:', error);
      return set({ user: null, isLoading: false });
    }
    // No finally block here to allow isLoading to persist during retries
  },
  clearUser: () => set({ user: null, isLoading: false }),
  setUser: (user) => set({ user }),
  setAuthReady: (authReady) => set({ authReady }), // New setter
  setIsLoading: (isLoading) => set({ isLoading }),
  setIsSidebarCollapsed: (isSidebarCollapsed) => set({ isSidebarCollapsed }),
}));

export default useUserStore;
