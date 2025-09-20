"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Home, 
  Users, 
  Briefcase, 
  User, 
  LogOut, 
  Settings,
  Building2,
  Menu,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { SecureAvatar } from '@/components/ui/SecureAvatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import useUserStore from '@/lib/stores/useUserStore';
import { auth } from '@/lib/firebase';
import { signOut } from 'firebase/auth';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from '@/components/ui/sidebar';

const workspaceItems = [
  { href: '/dashboard', icon: Home, label: 'Conversations' },
  { href: '/workspace', icon: Users, label: 'Organization' },
  { href: '/billing', icon: Briefcase, label: 'Billing' },
];

const personalItems = [
  { href: '/dashboard', icon: Home, label: 'Conversations' },
  { href: '/profile', icon: User, label: 'Profile' },
];

export function AppSidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const { user } = useUserStore();
  const { state, toggleSidebar } = useSidebar();
  
  // Determine if user has business account
  const isBusinessAccount = user?.organization_type === 'business';
  
  // Use the built-in sidebar state
  const isSidebarCollapsed = state === 'collapsed';
  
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
    <Sidebar 
      variant="inset" 
      collapsible="icon" 
      className="bg-background/50 backdrop-blur-sm border border-border/50 rounded-xl shadow-lg"
    >
      <SidebarHeader className="border-b border-border/50">
        <div className="flex items-center justify-between px-3 py-4">
          <div className="flex items-center gap-3">
            <motion.div 
              className="flex aspect-square size-8 items-center justify-center rounded-xl bg-gradient-to-br from-primary/20 to-primary/10 text-primary-foreground flex-shrink-0 border border-primary/20 shadow-lg"
              whileHover={{ scale: 1.05, rotate: 5 }}
              transition={{ type: "spring", stiffness: 400, damping: 17 }}
            >
              <Building2 className="size-4" />
            </motion.div>
            <AnimatePresence>
              {!isSidebarCollapsed && (
                <motion.span
                  className="font-semibold text-lg"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
                >
                  Tavu
                </motion.span>
              )}
            </AnimatePresence>
          </div>
          
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleSidebar}
            className="h-8 w-8 hover:bg-accent/50 transition-colors"
          >
            <motion.div
              animate={{ rotate: isSidebarCollapsed ? 180 : 0 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
            >
              {isSidebarCollapsed ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <ChevronLeft className="h-4 w-4" />
              )}
            </motion.div>
            <span className="sr-only">Toggle Sidebar</span>
          </Button>
        </div>
      </SidebarHeader>
      
      <SidebarContent>
        {isBusinessAccount ? (
          /* Business Account - Show Organization Management Section */
          <SidebarGroup>
            <SidebarGroupContent>
              <SidebarMenu className="space-y-1">
                {workspaceItems.map((item) => (
                  <SidebarMenuItem key={item.label}>
                    <SidebarTooltip label={item.label}>
                      <SidebarMenuButton 
                        asChild 
                        isActive={pathname.startsWith(item.href)}
                        tooltip={item.label}
                        className="w-full justify-start rounded-xl transition-all duration-200 hover:bg-accent/50 hover:shadow-sm"
                      >
                        <Link href={item.href} className="flex items-center gap-3 p-2">
                          <motion.div
                            whileHover={{ scale: 1.1, rotate: 5 }}
                            transition={{ type: "spring", stiffness: 400, damping: 17 }}
                          >
                            <item.icon className="size-4 flex-shrink-0" />
                          </motion.div>
                          <AnimatePresence>
                            {!isSidebarCollapsed && (
                              <motion.span
                                className="overflow-hidden font-medium"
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
                      </SidebarMenuButton>
                    </SidebarTooltip>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ) : (
          /* Personal Account - Show Personal Section */
          <SidebarGroup>
            <SidebarGroupContent>
              <SidebarMenu className="space-y-1">
                {personalItems.map((item) => (
                  <SidebarMenuItem key={item.label}>
                    <SidebarTooltip label={item.label}>
                      <SidebarMenuButton 
                        asChild 
                        isActive={pathname.startsWith(item.href)}
                        tooltip={item.label}
                        className="w-full justify-start rounded-xl transition-all duration-200 hover:bg-accent/50 hover:shadow-sm"
                      >
                        <Link href={item.href} className="flex items-center gap-3 p-2">
                          <motion.div
                            whileHover={{ scale: 1.1, rotate: 5 }}
                            transition={{ type: "spring", stiffness: 400, damping: 17 }}
                          >
                            <item.icon className="size-4 flex-shrink-0" />
                          </motion.div>
                          <AnimatePresence>
                            {!isSidebarCollapsed && (
                              <motion.span
                                className="overflow-hidden font-medium"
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
                      </SidebarMenuButton>
                    </SidebarTooltip>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}

        {/* Personal Section for Business Accounts */}
        {isBusinessAccount && (
          <SidebarGroup>
            <SidebarGroupContent>
              <SidebarMenu className="space-y-1">
                {personalItems.filter(item => item.href === '/profile').map((item) => (
                  <SidebarMenuItem key={item.label}>
                    <SidebarTooltip label={item.label}>
                      <SidebarMenuButton 
                        asChild 
                        isActive={pathname.startsWith(item.href)}
                        tooltip={item.label}
                        className="w-full justify-start rounded-xl transition-all duration-200 hover:bg-accent/50 hover:shadow-sm"
                      >
                        <Link href={item.href} className="flex items-center gap-3 p-2">
                          <motion.div
                            whileHover={{ scale: 1.1, rotate: 5 }}
                            transition={{ type: "spring", stiffness: 400, damping: 17 }}
                          >
                            <item.icon className="size-4 flex-shrink-0" />
                          </motion.div>
                          <AnimatePresence>
                            {!isSidebarCollapsed && (
                              <motion.span
                                className="overflow-hidden font-medium"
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
                      </SidebarMenuButton>
                    </SidebarTooltip>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>
      
      <SidebarFooter className="border-t border-border/50 p-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton
                  size="lg"
                  className="w-full rounded-xl transition-all duration-200 hover:bg-accent/50 hover:shadow-sm data-[state=open]:bg-accent/50 data-[state=open]:shadow-sm"
                >
                  <div className="flex items-center w-full p-2">
                    <motion.div
                      whileHover={{ scale: 1.05 }}
                      transition={{ type: "spring", stiffness: 400, damping: 17 }}
                    >
                      <SecureAvatar
                        avatarKey={user?.profile_url}
                        fallbackText={user?.full_name?.charAt(0) || 'U'}
                        className="size-8 flex-shrink-0 [&_[data-slot=avatar-fallback]]:bg-gradient-to-br [&_[data-slot=avatar-fallback]]:from-primary/20 [&_[data-slot=avatar-fallback]]:to-primary/10 [&_[data-slot=avatar-fallback]]:text-primary-foreground [&_[data-slot=avatar-fallback]]:border [&_[data-slot=avatar-fallback]]:border-primary/20 [&_[data-slot=avatar-fallback]]:shadow-lg"
                      />
                    </motion.div>
                    <AnimatePresence>
                      {!isSidebarCollapsed && (
                        <motion.div 
                          className="ml-3 flex-1 text-left"
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -20 }}
                          transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
                        >
                          <p className="text-sm font-medium text-sidebar-foreground truncate">{user?.full_name}</p>
                          <p className="text-xs text-sidebar-foreground/60 truncate">View profile</p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-xl border border-border/50 bg-background/50 backdrop-blur-sm shadow-lg"
                side="bottom"
                align="end"
                sideOffset={4}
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
                      <span>Organization Settings</span>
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
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
