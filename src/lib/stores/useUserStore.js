import { create } from 'zustand';

const useUserStore = create((set, get) => ({
  user: null,
  isLoading: true,
  fetchUser: async (uid) => {
    // Prevent re-fetching if the user is already loaded and we're not in a loading state
    if (get().user?.id === uid && !get().isLoading) {
      return;
    }
    
    if (!uid) {
        return set({ user: null, isLoading: false });
    }

    try {
      const response = await fetch(`/api/user-profile?uid=${uid}`);
      
      if (!response.ok) {
        // If the user is not found, it might be a race condition on sign up.
        // We don't throw an error, we just conclude there's no user profile yet.
        if (response.status === 404) {
          console.warn(`User profile not found for uid: ${uid}. This can happen during sign-up race conditions.`);
          return set({ user: null, isLoading: false });
        }
        throw new Error('Failed to fetch user data');
      }

      const userData = await response.json();
      set({ user: userData, isLoading: false });
    } catch (error) {
      console.error(error);
      set({ user: null, isLoading: false });
    }
  },
  clearUser: () => set({ user: null, isLoading: false }),
}));

export default useUserStore;
