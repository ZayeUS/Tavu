"use client";

import { useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import useUserStore from '@/lib/stores/useUserStore';

export default function AuthStateProvider({ children }) {
  const { fetchUser, clearUser, setAuthReady } = useUserStore();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        await fetchUser(user.uid);
      } else {
        clearUser();
      }
      setAuthReady(true); // Signal that initial auth check is complete
    });

    return () => unsubscribe();
  }, [fetchUser, clearUser, setAuthReady]);

  return <>{children}</>;
}
