"use client";

import { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import useUserStore from '@/lib/stores/useUserStore';
import { AppSidebar } from '@/components/layout/AppSidebar';
import { MobileHeader } from '@/components/layout/MobileHeader';
import { Toaster } from '@/components/ui/sonner';
import { 
  SidebarProvider, 
  SidebarInset, 
  SidebarTrigger 
} from '@/components/ui/sidebar';
import { Separator } from '@/components/ui/separator';

export default function AppLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isLoading, authReady } = useUserStore();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  
  useEffect(() => {
    // We want to wait until the auth state is fully resolved before running any redirect logic.
    if (!authReady || isLoading) return;

    if (!user) {
      router.push('/auth');
    } else if (!user.onboarding_completed && pathname !== '/onboarding') {
      router.push('/onboarding');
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
  if (!user || (!user.onboarding_completed && pathname !== '/onboarding')) {
    return (
        <div className="flex items-center justify-center min-h-screen bg-background">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
    );
  }


  return (
    <SidebarProvider>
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
        
        <AppSidebar />
        
        <SidebarInset>
          <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mr-2 h-4" />
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-semibold">
                {pathname === '/dashboard' && 'Dashboard'}
                {pathname === '/workspace' && 'Team'}
                {pathname === '/workspace/audit-log' && 'Audit Log'}
                {pathname === '/workspace/settings' && 'Workspace Settings'}
                {pathname === '/billing' && 'Billing'}
                {pathname === '/profile' && 'Profile'}
              </h1>
            </div>
          </header>
          
          <main className="flex-1 overflow-y-auto p-6 md:p-8">
            <motion.div
              key={pathname}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{
                type: "spring",
                stiffness: 260,
                damping: 20,
              }}
            >
              {children}
            </motion.div>
          </main>
        </SidebarInset>
        
        <Toaster />
      </div>
    </SidebarProvider>
  );
}
