"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function ConnectionsPage() {
  const router = useRouter();

  // Redirect to dashboard on mount
  useEffect(() => {
    router.replace('/dashboard');
  }, [router]);

  return null;
}
