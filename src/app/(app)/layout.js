"use client";

import { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import useUserStore from '@/lib/stores/useUserStore';
import { Sidebar } from '@/components/layout/Sidebar';
import { MobileHeader } from '@/components/layout/MobileHeader';
import { Toaster } from '@/components/ui/sonner';
import { ThemeToggle } from '@/components/ui/ThemeToggle';

export default function AppLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isLoading, authReady } = useUserStore();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  
  useEffect(() => {
    if (!authReady) return;

    if (!user) {
      router.push('/auth');
    } else if (!user.onboarding_completed && pathname !== '/onboarding') {
      router.push('/onboarding');
    }
  }, [user, authReady, pathname, router]);

  useEffect(() => {
      useUserStore.subscribe(
          (state, prevState) => {
              if (prevState.user && !state.user) {
                  setIsLoggingOut(true);
              }
          }
      );
  }, []);

  if (!authReady || isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }
  
  // This prevents showing the app layout briefly before redirecting
  if (user && !user.onboarding_completed && pathname !== '/onboarding') {
    return (
        <div className="flex items-center justify-center min-h-screen bg-background">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
    );
  }


  return (
    <div className="flex h-screen bg-muted/40 text-foreground">
        <AnimatePresence>
            {isLoggingOut && (
                <motion.div
                    className="absolute inset-0 bg-background/80 backdrop-blur-sm z-50 flex flex-col items-center justify-center"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                >
                    <Loader2 className="h-12 w-12 animate-spin text-primary" />
                    <p className="mt-4 text-lg">Signing out...</p>
                </motion.div>
            )}
        </AnimatePresence>
        <Sidebar />
        <div className="flex-1 flex flex-col overflow-hidden">
            <header className="hidden md:flex items-center justify-between p-4 bg-card border-b h-16">
                {/* Desktop header content can go here, like breadcrumbs or global actions */}
                <div></div> {/* Empty div to push theme toggle to the right */}
                <ThemeToggle />
            </header>
            <MobileHeader />
            <main className="flex-1 overflow-y-auto p-6 md:p-8">
              <motion.div
                key={pathname}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3, ease: 'easeInOut' }}
              >
                {children}
              </motion.div>
            </main>
        </div>
        <Toaster />
    </div>
  );
}
