"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function WorkspacesPage() {
  const router = useRouter();

  useEffect(() => {
    // Redirect to dashboard since workspaces are hidden for now
    router.replace('/dashboard');
  }, [router]);

  return null;
}
