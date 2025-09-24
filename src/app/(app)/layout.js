"use client";

import { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import useUserStore from '@/lib/stores/useUserStore';
import { Sidebar } from '@/components/layout/Sidebar';
import { MobileHeader } from '@/components/layout/MobileHeader';
import { Toaster } from '@/components/ui/sonner';
import { Separator } from '@/components/ui/separator';
import { useIsMobile } from '@/hooks/use-mobile';

export default function AppLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isLoading, authReady } = useUserStore();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const isMobile = useIsMobile();
  
  useEffect(() => {
    // We want to wait until the auth state is fully resolved before running any redirect logic.
    if (!authReady || isLoading) return;

    if (!user) {
      router.push('/auth');
    } else if (user.isGuest || user.isAnonymous) {
      // GUEST USERS: Allow them to stay on their current page (chat invitation)
      // Do not redirect them to dashboard or onboarding
      // They should only access the specific chat they were invited to
      // No redirect for guests - let them stay where they are
    } else if (!user.onboarding_completed && pathname !== '/onboarding') {
      // FULL USERS: Redirect to onboarding if not completed
      router.push('/onboarding');
    } else if (user && user.organization_type === 'personal' && pathname.startsWith('/workspace')) {
      // FULL USERS: Redirect personal users away from workspace pages
      router.push('/dashboard');
    }
  }, [user, authReady, isLoading, pathname, router]);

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
  
  // This prevents showing the app layout briefly before redirecting.
  // It also ensures we don't show the layout with potentially stale user data.
  // Exception: Guest users don't need onboarding completion check
  if (!user || (!user.isGuest && !user.isAnonymous && !user.onboarding_completed && pathname !== '/onboarding')) {
    return (
        <div className="flex items-center justify-center min-h-screen bg-background">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
    );
  }


  return (
    <div className="flex h-screen w-full bg-background text-foreground">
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
      
      {!user.isGuest && !user.isAnonymous && <Sidebar />}
      
      <main className={`flex-1 flex flex-col w-full ${user.isGuest || user.isAnonymous ? "" : ""}`}>
        {/* Mobile Header - Show for all pages */}
        <MobileHeader />
        
        {pathname === '/dashboard' || pathname === '/profile' ? (
          // Full height layout for dashboard and profile (floating design)
          <div className="h-full">
            {children}
          </div>
        ) : (
          // Standard layout for other pages
          <>
            {/* Desktop Header */}
            <header className="hidden md:flex h-16 shrink-0 items-center gap-2 px-4">
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-semibold">
                  {pathname === '/workspace' && (user?.organization_type === 'business' ? 'Business' : 'Team')}
                  {pathname === '/workspace/audit-log' && 'Audit Log'}
                  {pathname === '/workspace/settings' && (user?.organization_type === 'business' ? 'Business Settings' : 'Workspace Settings')}
                  {pathname === '/billing' && 'Billing'}
                  {pathname === '/profile' && 'Profile'}
                </h1>
              </div>
            </header>
            
            <div className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
              <motion.div
                key={pathname}
                initial={isMobile ? { opacity: 1 } : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={isMobile ? { opacity: 1 } : { opacity: 0, y: -20 }}
                transition={isMobile ? { duration: 0 } : {
                  type: "spring",
                  stiffness: 260,
                  damping: 20,
                }}
              >
                {children}
              </motion.div>
            </div>
          </>
        )}
      </main>
      
      <Toaster />
    </div>
  );
}
