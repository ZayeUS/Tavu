"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Home, Users, Briefcase, User, Menu, LogOut, Settings } from 'lucide-react';
import { usePathname } from 'next/navigation';
import useUserStore from '@/lib/stores/useUserStore';
import { SecureAvatar } from '@/components/ui/SecureAvatar';
import { auth } from '@/lib/firebase';
import { signOut } from 'firebase/auth';
import { useRouter } from 'next/navigation';

const navItems = [
  { href: '/dashboard', icon: Home, label: 'Dashboard' },
  { href: '/organization', icon: Users, label: 'Organization' },
  { href: '/billing', icon: Briefcase, label: 'Billing' },
  { href: '/profile', icon: User, label: 'Profile' },
];

const menuVariants = {
  hidden: { x: '-100%' },
  visible: { x: 0, transition: { duration: 0.3, ease: 'easeInOut' } },
  exit: { x: '-100%', transition: { duration: 0.2, ease: 'easeInOut' } },
};

const overlayVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.3, ease: 'easeInOut' } },
  exit: { opacity: 0, transition: { duration: 0.2, ease: 'easeInOut' } },
};

export function MobileHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useUserStore();
  const [isOpen, setIsOpen] = useState(false);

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
    <header className="md:hidden flex items-center justify-between p-4 bg-card text-card-foreground border-b shadow-sm h-16">
      <h1 className="text-xl font-bold">Acme Inc.</h1>
      
      <Button variant="ghost" size="icon" onClick={() => setIsOpen(true)}>
        <Menu />
        <span className="sr-only">Toggle navigation menu</span>
      </Button>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              variants={overlayVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="fixed inset-0 bg-black/50 z-40"
              onClick={() => setIsOpen(false)}
            />
            <motion.div
              variants={menuVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="fixed top-0 left-0 h-full w-72 bg-card z-50 flex flex-col p-0"
            >
                <div className="p-4 border-b">
                    <h2 className="text-2xl font-bold text-left">Acme Inc.</h2>
                </div>
                <nav className="flex-grow p-4 space-y-2">
                {navItems.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setIsOpen(false)}
                      className={`flex items-center px-2 py-2 text-base font-medium rounded-md transition-colors ${
                        pathname.startsWith(item.href)
                          ? 'bg-primary text-primary-foreground'
                          : 'hover:bg-muted'
                      }`}
                    >
                      <item.icon className="h-6 w-6 mr-3" />
                      <span>{item.label}</span>
                    </Link>
                ))}
              </nav>

              <div className="p-4 border-t">
                <div className="flex flex-col space-y-2">
                    <Link href="/organization/settings" onClick={() => setIsOpen(false)} className="flex items-center p-2 text-sm font-medium rounded-md hover:bg-muted">
                      <Settings className="h-5 w-5 mr-3" />
                      <span>Organization Settings</span>
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="flex items-center w-full p-2 text-sm font-medium rounded-md hover:bg-muted text-red-500"
                    >
                      <LogOut className="h-5 w-5 mr-3" />
                      <span>Logout</span>
                    </button>
                    <div className="border-t my-2" />
                    <Link href="/profile" onClick={() => setIsOpen(false)} className="flex items-center p-2 text-sm font-medium rounded-md hover:bg-muted">
                        <SecureAvatar
                            avatarKey={user?.profile_url}
                            fallbackText={user?.full_name?.charAt(0) || 'U'}
                            className="h-8 w-8 mr-3"
                        />
                        <span className="truncate">{user?.full_name}</span>
                    </Link>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
