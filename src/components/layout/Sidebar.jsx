"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import { Home, Users, Briefcase, User, LogOut, ChevronLeft, ChevronRight, Settings, Menu, UserPlus, Building2, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { SecureAvatar } from '@/components/ui/SecureAvatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import useUserStore from '@/lib/stores/useUserStore';
import { auth } from '@/lib/firebase';
import { signOut } from 'firebase/auth';
import { useRouter } from 'next/navigation';

const personalNavItems = [
  { href: '/dashboard', icon: Home, label: 'Conversations' },
  { href: '/connections', icon: UserPlus, label: 'Connections' },
  { href: '/profile', icon: User, label: 'Profile' },
];

const businessNavItems = [
  { href: '/dashboard', icon: Home, label: 'Conversations' },
  { href: '/connections', icon: UserPlus, label: 'Connections' },
  { href: '/workspace', icon: Users, label: 'Business' },
  { href: '/billing', icon: Briefcase, label: 'Billing' },
  { href: '/profile', icon: User, label: 'Profile' },
];

export function Sidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isSidebarCollapsed, setIsSidebarCollapsed, activeWorkspaceId, setActiveWorkspaceId } = useUserStore();
  
  // Get user's organizations and active workspace
  const organizations = user?.organizations || [];
  const activeWorkspace = organizations.find(org => org.id === activeWorkspaceId) || organizations[0];

  // Determine if current active workspace is business
  const isBusinessAccount = activeWorkspace?.type === 'business';
  const navItems = isBusinessAccount ? businessNavItems : personalNavItems;

  // Handle workspace switching
  const handleWorkspaceChange = (workspaceId) => {
    setActiveWorkspaceId(workspaceId);
  };

  const handleToggleSidebar = () => {
    setIsSidebarCollapsed(!isSidebarCollapsed);
  };
  
  const handleLogout = async () => {
    await signOut(auth);
    useUserStore.getState().clearUser();
    router.push('/auth');
  };

  const SidebarTooltip = ({ children, label }) => {
    if (!isSidebarCollapsed) {
      return children;
    }
    return (
      <TooltipProvider>
        <Tooltip delayDuration={0}>
          <TooltipTrigger asChild>{children}</TooltipTrigger>
          <TooltipContent side="right">
            <p>{label}</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  };
  
  return (
    <motion.div
      initial={false}
      animate={{ width: isSidebarCollapsed ? '5rem' : '16rem' }}
      transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
      className="relative hidden md:flex flex-col h-screen bg-background m-2 mr-0"
    >
        <div className="flex-1 flex flex-col pt-6 pb-6 overflow-y-auto px-1">
            <div className="flex items-center flex-shrink-0 px-4">
                <Button 
                    variant="ghost" 
                    size="icon"
                    onClick={handleToggleSidebar} 
                    className="mr-2"
                    aria-label={isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                >
                    <Menu className="h-6 w-6" />
                </Button>
                
                {!isSidebarCollapsed && (
                  <div className="flex items-center gap-2">
                    <div className="relative w-6 h-6">
                      <Image
                        src="/TavuLogo.png"
                        alt="Tavu Logo"
                        fill
                        className="object-contain"
                      />
                    </div>
                    <span className="font-semibold text-lg">Tavu</span>
                  </div>
                )}
            </div>

            {/* Workspace Selector */}
            {organizations.length > 1 && (
              <div className="mt-4 px-4">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="outline"
                      className={`w-full justify-between h-9 px-3 text-sm font-medium ${
                        isSidebarCollapsed ? 'px-2' : ''
                      }`}
                    >
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <Building2 className="h-4 w-4 flex-shrink-0" />
                        {!isSidebarCollapsed && (
                          <span className="truncate">
                            {activeWorkspace?.name || 'Select Workspace'}
                          </span>
                        )}
                      </div>
                      {!isSidebarCollapsed && <ChevronDown className="h-4 w-4 flex-shrink-0" />}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="w-[--radix-dropdown-menu-trigger-width] min-w-56">
                    {organizations.map((org) => (
                      <DropdownMenuItem
                        key={org.id}
                        onClick={() => handleWorkspaceChange(org.id)}
                        className={activeWorkspaceId === org.id ? 'bg-accent' : ''}
                      >
                        <Building2 className="mr-2 h-4 w-4" />
                        <div className="flex flex-col">
                          <span className="font-medium">{org.name}</span>
                          <span className="text-xs text-muted-foreground capitalize">
                            {org.type} • {org.role}
                          </span>
                        </div>
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            )}

            <nav className="mt-5 flex-1 px-2 space-y-1">
            {navItems.map((item) => (
              <SidebarTooltip key={item.label} label={item.label}>
                <Link
                  href={item.href}
                  className={`flex items-center px-3 py-3 text-sm font-medium rounded-xl transition-all duration-200 ${
                    pathname.startsWith(item.href)
                      ? 'bg-primary/10 text-primary shadow-sm border border-primary/20'
                      : 'hover:bg-accent/50 hover:shadow-sm'
                  }`}
                >
                  <item.icon className={`h-6 w-6 ${!isSidebarCollapsed ? 'mr-3' : ''}`} strokeWidth={1.5} />
                  <AnimatePresence>
                    {!isSidebarCollapsed && (
                      <motion.span
                        className="overflow-hidden"
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
                      >
                        {item.label}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </Link>
              </SidebarTooltip>
            ))}
          </nav>
        </div>

      {/* Plan Information */}
      <div className="flex-shrink-0 p-4 mx-2 mb-2">
        {isSidebarCollapsed ? (
          <div className="bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/20 rounded-lg px-4 py-2 flex items-center justify-center">
            <span className="text-xs font-medium text-primary capitalize">
              {activeWorkspace?.plan || 'Free'}
            </span>
          </div>
        ) : (
          <div className="bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/20 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-1">
              <div className="w-2 h-2 bg-primary rounded-full"></div>
              <span className="text-xs font-medium text-primary capitalize">
                {activeWorkspace?.plan || 'Free'} Plan
              </span>
            </div>
            <p className="text-xs text-muted-foreground">All features open during MVP</p>
          </div>
        )}
      </div>

      <div className="flex-shrink-0 flex border-t border-border/50 p-4 mx-2 mb-2">
        <div className="flex-shrink-0 w-full group">
          <div className="flex items-center">
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <div className="flex items-center cursor-pointer w-full">
                        <SecureAvatar
                            avatarKey={user?.profile_url}
                            fallbackText={user?.full_name?.charAt(0) || 'U'}
                            className="h-9 w-9"
                        />
                        {!isSidebarCollapsed && (
                          <div className="ml-3">
                            <p className="text-sm font-medium text-foreground">{user?.full_name}</p>
                            <p className="text-xs font-medium text-muted-foreground group-hover:text-foreground">View settings</p>
                          </div>
                        )}
                    </div>
                </DropdownMenuTrigger>
                <DropdownMenuContent 
                  side="right" 
                  align="start"
                  className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-xl border border-border/50 bg-background/50 backdrop-blur-sm shadow-lg"
                >
                    <DropdownMenuItem asChild>
                      <Link href="/profile">
                          <User className="mr-2 h-4 w-4" />
                          <span>Profile</span>
                      </Link>
                    </DropdownMenuItem>
                    {isBusinessAccount && (
                      <DropdownMenuItem asChild>
                          <Link href="/workspace/settings">
                            <Settings className="mr-2 h-4 w-4" />
                            <span>Business Settings</span>
                          </Link>
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleLogout}>
                        <LogOut className="mr-2 h-4 w-4" />
                        <span>Log out</span>
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
