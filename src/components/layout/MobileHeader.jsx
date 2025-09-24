"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Home, Users, Briefcase, User, Menu, LogOut, Settings, X } from 'lucide-react';
import { usePathname } from 'next/navigation';
import useUserStore from '@/lib/stores/useUserStore';
import { SecureAvatar } from '@/components/ui/SecureAvatar';
import { auth } from '@/lib/firebase';
import { signOut } from 'firebase/auth';
import { useRouter } from 'next/navigation';

const personalNavItems = [
  { href: '/dashboard', icon: Home, label: 'Conversations' },
  { href: '/profile', icon: User, label: 'Profile' },
];

const businessNavItems = [
  { href: '/dashboard', icon: Home, label: 'Conversations' },
  { href: '/workspace', icon: Users, label: 'Business' },
  { href: '/billing', icon: Briefcase, label: 'Billing' },
  { href: '/profile', icon: User, label: 'Profile' },
];

const menuVariants = {
  hidden: { x: '-100%' },
  visible: { x: 0, transition: { duration: 0.2, ease: 'easeOut' } },
  exit: { x: '-100%', transition: { duration: 0.15, ease: 'easeIn' } },
};

const overlayVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.2, ease: 'easeOut' } },
  exit: { opacity: 0, transition: { duration: 0.15, ease: 'easeIn' } },
};

export function MobileHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useUserStore();
  const [isOpen, setIsOpen] = useState(false);
  
  // Determine if user has business account
  const isBusinessAccount = user?.organization_type === 'business';
  const navItems = isBusinessAccount ? businessNavItems : personalNavItems;

  useEffect(() => {
    const handleEsc = (event) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, []);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
  }, [isOpen]);


  const handleLogout = async () => {
    setIsOpen(false);
    await signOut(auth);
    useUserStore.getState().clearUser();
    router.push('/auth');
  };
  
  return (
    <header className="md:hidden flex items-center justify-between w-full px-4 py-4 bg-background/50 backdrop-blur-sm shadow-sm h-16 sticky top-0 z-[50]">
      <div className="flex items-center">
        <h1 className="text-lg font-semibold text-foreground">Tavu AI</h1>
      </div>
      <div className="flex items-center">
        <Button variant="ghost" size="icon" onClick={() => setIsOpen(true)}>
          <Menu />
          <span className="sr-only">Toggle navigation menu</span>
        </Button>
      </div>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              variants={overlayVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="fixed inset-0 bg-black/60 z-[60]"
              onClick={() => setIsOpen(false)}
            />
            <motion.div
              variants={menuVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="fixed top-0 left-0 h-screen w-80 bg-background/95 backdrop-blur-md border-r border-border/30 z-[70] flex flex-col shadow-2xl"
            >
                {/* Header Section */}
                <div className="p-6 border-b border-border/30">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-foreground">Menu</h2>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      onClick={() => setIsOpen(false)}
                      className="h-8 w-8 rounded-lg hover:bg-accent/50"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                
                {/* Navigation */}
                <nav className="flex-grow p-4 space-y-3">
                {navItems.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setIsOpen(false)}
                      className={`flex items-center px-3 py-3 text-base font-medium rounded-xl transition-all duration-200 ${
                        pathname.startsWith(item.href)
                          ? 'bg-primary/10 text-primary shadow-sm border border-primary/20'
                          : 'hover:bg-accent/50 hover:shadow-sm'
                      }`}
                    >
                      <item.icon className="h-6 w-6 mr-3" />
                      <span>{item.label}</span>
                    </Link>
                ))}
              </nav>

              {/* Footer */}
              <div className="p-4 border-t border-border/30 bg-muted/20">
                {/* Plan Information */}
                <div className="bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/20 rounded-lg p-3 mb-4">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-2 h-2 bg-primary rounded-full"></div>
                    <span className="text-xs font-medium text-primary">Free Plan</span>
                  </div>
                  <p className="text-xs text-muted-foreground">All features open during MVP</p>
                </div>
                
                {/* User Profile */}
                <Link href="/profile" onClick={() => setIsOpen(false)} className="flex items-center p-3 text-sm font-medium rounded-xl hover:bg-accent/50 transition-all duration-200 mb-3">
                    <SecureAvatar
                        avatarKey={user?.profile_url}
                        fallbackText={user?.full_name?.charAt(0) || 'U'}
                        className="h-8 w-8 mr-3"
                    />
                    <div className="flex-1 min-w-0">
                        <div className="truncate font-medium">{user?.full_name}</div>
                        <div className="text-xs text-muted-foreground truncate">{user?.email}</div>
                    </div>
                </Link>
                
                {/* Settings & Logout */}
                <div className="space-y-2">
                    {isBusinessAccount && (
                      <Link href="/workspace/settings" onClick={() => setIsOpen(false)} className="flex items-center p-3 text-sm font-medium rounded-xl hover:bg-accent/50 transition-all duration-200">
                        <Settings className="h-5 w-5 mr-3" />
                        <span>Business Settings</span>
                      </Link>
                    )}
                    <button
                      onClick={handleLogout}
                      className="flex items-center w-full p-3 text-sm font-medium rounded-xl hover:bg-destructive/10 text-destructive transition-all duration-200"
                    >
                      <LogOut className="h-5 w-5 mr-3" />
                      <span>Logout</span>
                    </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
