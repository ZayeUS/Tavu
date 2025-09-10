"use client";

import { useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import useUserStore from '@/lib/stores/useUserStore';

export default function AuthStateProvider({ children }) {
  const { fetchUser, clearUser } = useUserStore();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        fetchUser(user.uid);
      } else {
        clearUser();
      }
    });

    return () => unsubscribe();
  }, [fetchUser, clearUser]);

  return <>{children}</>;
}
