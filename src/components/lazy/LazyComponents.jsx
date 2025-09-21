"use client";

import { lazy, Suspense } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

// Loading fallback component
const LoadingFallback = ({ className = "" }) => (
  <div className={`flex items-center justify-center p-4 ${className}`}>
    <div className="space-y-2 w-full">
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="h-4 w-1/2" />
    </div>
  </div>
);

// Lazy load dialogs (heavy components)
export const LazyCreateGroupDialog = lazy(() => 
  import('@/components/dialogs/CreateGroupDialog').then(module => ({
    default: module.CreateGroupDialog
  }))
);

export const LazyCreateGuestChatDialog = lazy(() => 
  import('@/components/dialogs/CreateGuestChatDialog').then(module => ({
    default: module.CreateGuestChatDialog
  }))
);

export const LazyInviteMemberDialog = lazy(() => 
  import('@/components/dialogs/InviteMemberDialog').then(module => ({
    default: module.InviteMemberDialog
  }))
);

// Lazy load heavy UI components
export const LazyPagination = lazy(() => 
  import('@/components/ui/Pagination').then(module => ({
    default: module.PaginatedList
  }))
);

export const LazyVirtualList = lazy(() => 
  import('@/components/ui/VirtualList').then(module => ({
    default: module.VirtualList
  }))
);

export const LazyOptimizedImage = lazy(() => 
  import('@/components/ui/OptimizedImage').then(module => ({
    default: module.OptimizedImage
  }))
);

// Lazy load layout components
export const LazySidebar = lazy(() => 
  import('@/components/layout/Sidebar').then(module => ({
    default: module.Sidebar
  }))
);

export const LazyMobileHeader = lazy(() => 
  import('@/components/layout/MobileHeader').then(module => ({
    default: module.MobileHeader
  }))
);

// Lazy load landing page components
export const LazyLandingPage = lazy(() => 
  import('@/components/landing/LandingPage').then(module => ({
    default: module.LandingPage
  }))
);

export const LazyFaq = lazy(() => 
  import('@/components/landing/Faq').then(module => ({
    default: module.Faq
  }))
);

export const LazyHowItWorks = lazy(() => 
  import('@/components/landing/HowItWorks').then(module => ({
    default: module.HowItWorks
  }))
);

// Lazy load prebuilt components
export const LazyFluidDropdown = lazy(() => 
  import('@/components/prebuilt/fluid-dropdown').then(module => ({
    default: module.FluidDropdown
  }))
);

export const LazyHeroGeometric = lazy(() => 
  import('@/components/prebuilt/hero-geometric').then(module => ({
    default: module.HeroGeometric
  }))
);

export const LazyMenuBar = lazy(() => 
  import('@/components/prebuilt/menu-bar').then(module => ({
    default: module.MenuBar
  }))
);

// Wrapper components with Suspense
export const CreateGroupDialog = (props) => (
  <Suspense fallback={<LoadingFallback className="h-96" />}>
    <LazyCreateGroupDialog {...props} />
  </Suspense>
);

export const CreateGuestChatDialog = (props) => (
  <Suspense fallback={<LoadingFallback className="h-96" />}>
    <LazyCreateGuestChatDialog {...props} />
  </Suspense>
);

export const InviteMemberDialog = (props) => (
  <Suspense fallback={<LoadingFallback className="h-96" />}>
    <LazyInviteMemberDialog {...props} />
  </Suspense>
);

export const PaginatedList = (props) => (
  <Suspense fallback={<LoadingFallback />}>
    <LazyPagination {...props} />
  </Suspense>
);

export const VirtualList = (props) => (
  <Suspense fallback={<LoadingFallback />}>
    <LazyVirtualList {...props} />
  </Suspense>
);

export const OptimizedImage = (props) => (
  <Suspense fallback={<Skeleton className="h-32 w-full" />}>
    <LazyOptimizedImage {...props} />
  </Suspense>
);

export const Sidebar = (props) => (
  <Suspense fallback={<LoadingFallback className="h-full" />}>
    <LazySidebar {...props} />
  </Suspense>
);

export const MobileHeader = (props) => (
  <Suspense fallback={<LoadingFallback className="h-16" />}>
    <LazyMobileHeader {...props} />
  </Suspense>
);

export const LandingPage = (props) => (
  <Suspense fallback={<LoadingFallback className="h-screen" />}>
    <LazyLandingPage {...props} />
  </Suspense>
);

export const Faq = (props) => (
  <Suspense fallback={<LoadingFallback className="h-96" />}>
    <LazyFaq {...props} />
  </Suspense>
);

export const HowItWorks = (props) => (
  <Suspense fallback={<LoadingFallback className="h-96" />}>
    <LazyHowItWorks {...props} />
  </Suspense>
);

export const FluidDropdown = (props) => (
  <Suspense fallback={<LoadingFallback className="h-12" />}>
    <LazyFluidDropdown {...props} />
  </Suspense>
);

export const HeroGeometric = (props) => (
  <Suspense fallback={<LoadingFallback className="h-96" />}>
    <LazyHeroGeometric {...props} />
  </Suspense>
);

export const MenuBar = (props) => (
  <Suspense fallback={<LoadingFallback className="h-16" />}>
    <LazyMenuBar {...props} />
  </Suspense>
);
