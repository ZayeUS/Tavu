"use client";

import { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Building2,
  Settings,
  Menu,
  ChevronLeft,
  LogOut,
  Loader2,
  User as UserIcon,
  CreditCard,
} from 'lucide-react';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetClose } from '@/components/ui/sheet';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { SecureAvatar } from '@/components/ui/SecureAvatar';
import { Badge } from '@/components/ui/badge';
import useUserStore from '@/lib/stores/useUserStore';
import { auth } from '@/lib/firebase';
import { signOut } from 'firebase/auth';
import { cn } from '@/lib/utils';


export default function AppLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isLoading, authReady, isSidebarCollapsed, setIsSidebarCollapsed } = useUserStore();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    // Wait until the initial auth check is complete before redirecting
    if (!authReady) {
      return;
    }

    if (!user) {
      router.push('/auth');
    } else if (!user.onboarding_completed) {
      // Allow access to the onboarding page itself
      if (pathname !== '/onboarding') {
        router.push('/onboarding');
      }
    }
  }, [user, authReady, pathname, router]);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await signOut(auth);
      // The onAuthStateChanged listener in AuthStateProvider will handle clearing the user state
      // but we can also clear it here immediately for a faster UI response.
      useUserStore.getState().clearUser();
      router.push('/auth');
    } catch (error) {
      console.error('Logout Error:', error);
      setIsLoggingOut(false);
    }
  };

  if (!authReady || isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  const navLinks = [
    { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', id: 'nav-dashboard' },
    { href: '/organization', icon: Building2, label: 'Organization', id: 'nav-organization' },
    { href: '/billing', icon: CreditCard, label: 'Billing', id: 'nav-billing' },
    { href: '/profile', icon: UserIcon, label: 'Profile', id: 'nav-profile' },
  ];
  
  const mobileNavVariants = {
      hidden: { opacity: 0 },
      visible: {
        opacity: 1,
        transition: {
          staggerChildren: 0.05,
        },
      },
    };

    const mobileLinkVariants = {
      hidden: { opacity: 0, y: -20 },
      visible: { opacity: 1, y: 0 },
    };


  const SidebarContent = ({ isMobile = false, onItemClick = () => {} }) => (
    <>
      <div className="flex items-center p-4 border-b">
        <h1 className={cn("font-bold text-2xl", isSidebarCollapsed && !isMobile && "hidden")}>Template</h1>
      </div>
      <motion.nav 
        className="flex-grow p-4 space-y-2"
        variants={isMobile ? mobileNavVariants : undefined}
        initial={isMobile ? "hidden" : false}
        animate={isMobile ? "visible" : false}
      >
        {navLinks.map((link) => (
          <motion.div key={link.href} variants={isMobile ? mobileLinkVariants : undefined}>
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              transition={{ type: "spring", stiffness: 400, damping: 17 }}
            >
              {isMobile ? (
                <SheetClose asChild>
                  <Button
                      asChild
                      variant="ghost"
                      className={cn(
                        "w-full justify-start",
                        pathname === link.href && "bg-primary/10 text-primary hover:bg-primary/20 hover:text-primary"
                      )}
                  >
                      <Link id={`nav-${link.label.toLowerCase()}`} href={link.href} className="flex items-center" onClick={onItemClick}>
                          <link.icon className="h-5 w-5" />
                          <span className="ml-4">{link.label}</span>
                      </Link>
                  </Button>
                </SheetClose>
              ) : (
                <Button
                    asChild
                    variant="ghost"
                    className={cn(
                        "w-full",
                        isSidebarCollapsed && !isMobile ? 'justify-center' : 'justify-start',
                        pathname === link.href && "bg-primary/10 text-primary hover:bg-primary/20 hover:text-primary"
                    )}
                >
                    <Link id={`nav-${link.label.toLowerCase()}`} href={link.href} className="flex items-center">
                        <link.icon className="h-5 w-5" />
                        <span className={cn("ml-4", isSidebarCollapsed && !isMobile && "hidden")}>{link.label}</span>
                    </Link>
                </Button>
              )}
            </motion.div>
          </motion.div>
        ))}
      </motion.nav>
      
      {user && (
        <>
          <div className={cn("p-4 space-y-4 border-t", isSidebarCollapsed && !isMobile ? "hidden" : "block")}>
            <div>
              <p className="text-sm font-medium text-muted-foreground mb-2">Your Plan</p>
              <div className="flex items-center justify-between">
                <Badge variant="secondary">{user.plan ? user.plan.charAt(0).toUpperCase() + user.plan.slice(1) : 'Free'}</Badge>
                {user.plan === 'free' && (
                  <Button asChild size="sm" variant="ghost">
                    <Link href="/billing">Upgrade</Link>
                  </Button>
                )}
              </div>
            </div>
          </div>

          <div className="p-4 border-t">
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <motion.div layout="position">
                        <Button variant="ghost" className="flex items-center space-x-2" id="user-profile-menu">
                            <SecureAvatar avatarKey={user.profile_url} fallbackText={user.full_name} className="h-8 w-8" />
                            <AnimatePresence>
                                {!isSidebarCollapsed && (
                                    <motion.div 
                                        className="ml-2 text-left"
                                        initial={{ opacity: 0, width: 0 }}
                                        animate={{ opacity: 1, width: 'auto', transition: { duration: 0.2, delay: 0.1 } }}
                                        exit={{ opacity: 0, width: 0, transition: { duration: 0.2 } }}
                                    >
                                        <p className="font-semibold text-sm">{user.full_name}</p>
                                        <p className="text-xs text-gray-500">{user.email}</p>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </Button>
                    </motion.div>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56 mb-2 ml-2">
                    <DropdownMenuLabel>My Account</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <Link href="/profile"><DropdownMenuItem>Profile</DropdownMenuItem></Link>
                    <DropdownMenuItem onClick={handleLogout}>Log out</DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </>
      )}
    </>
  );

  return (
    <div className="flex h-screen bg-muted/40 relative">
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
      <aside
        className={cn("hidden lg:flex flex-col bg-background border-r transition-all duration-300", isSidebarCollapsed ? 'w-20' : 'w-64')}
      >
        <SidebarContent isMobile={false} />
      </aside>

      <div className="flex-1 flex flex-col">
        <header className="lg:hidden flex items-center justify-between p-4 bg-background border-b h-16">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden" id="mobile-sidebar-toggle">
                <Menu />
                <span className="sr-only">Toggle navigation menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-64 flex flex-col p-0">
              <SheetHeader className="sr-only">
                <SheetTitle>Navigation Menu</SheetTitle>
              </SheetHeader>
              <SidebarContent isMobile={true} onItemClick={() => {}} />
            </SheetContent>
          </Sheet>
          <h1 className="font-bold text-xl">Template</h1>
        </header>
        
        <header className="hidden lg:flex items-center justify-between p-4 bg-background border-b h-16">
            <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            >
                <ChevronLeft className={`h-6 w-6 transition-transform duration-300 ${isSidebarCollapsed ? 'rotate-180' : ''}`} />
            </Button>
            <ThemeToggle />
        </header>

        <main className="flex-1 p-6 overflow-y-auto">
          <motion.div
            key={pathname}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
}
