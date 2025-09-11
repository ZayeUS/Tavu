import { create } from 'zustand';

export const useUserStore = create((set, get) => ({
  user: null,
  isLoading: true,
  isSidebarCollapsed: false,
  fetchUser: async (uid) => {
    if (get().user?.id === uid && !get().isLoading) {
      return;
    }
    
    if (!uid) {
        return set({ user: null, isLoading: false });
    }

    set({ isLoading: true });
    try {
      const response = await fetch(`/api/user-profile?uid=${uid}`);
      
      if (!response.ok) {
        if (response.status === 404) {
          console.warn(`User profile not found for uid: ${uid}. This can happen during sign-up race conditions.`);
          return set({ user: null, isLoading: false });
        }
        throw new Error('Failed to fetch user data');
      }

      const userData = await response.json();
      return set({ user: userData, isLoading: false });
    } catch (error) {
      console.error('Error fetching user:', error);
      return set({ user: null, isLoading: false });
    } finally {
      set({ isLoading: false });
    }
  },
  clearUser: () => set({ user: null, isLoading: false }),
  setUser: (user) => set({ user }),
  setIsLoading: (isLoading) => set({ isLoading }),
  setIsSidebarCollapsed: (isSidebarCollapsed) => set({ isSidebarCollapsed }),
}));

export default useUserStore;
