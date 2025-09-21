"use client";

import { memo } from 'react';
import { Skeleton } from './skeleton';
import { cn } from '@/lib/utils';

/**
 * Skeleton loader for conversation list items
 */
export const ConversationSkeleton = memo(function ConversationSkeleton({ count = 5 }) {
  return (
    <div className="space-y-3">
      {[...Array(count)].map((_, i) => (
        <div key={i} className="flex items-center space-x-3 p-3 rounded-lg">
          <Skeleton className="h-12 w-12 rounded-full flex-shrink-0" />
          <div className="flex-1 space-y-2">
            <div className="flex items-center justify-between">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-12" />
            </div>
            <Skeleton className="h-3 w-48" />
            <div className="flex items-center gap-2">
              <Skeleton className="h-3 w-16" />
              <Skeleton className="h-3 w-3 rounded-full" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
});

/**
 * Skeleton loader for chat messages
 */
export const MessageSkeleton = memo(function MessageSkeleton({ count = 3, isOwn = false }) {
  return (
    <div className="space-y-4">
      {[...Array(count)].map((_, i) => (
        <div key={i} className={cn(
          "flex gap-3",
          isOwn ? "justify-end" : "justify-start"
        )}>
          {!isOwn && <Skeleton className="h-8 w-8 rounded-full flex-shrink-0" />}
          <div className={cn(
            "max-w-[70%] space-y-2",
            isOwn ? "order-first" : ""
          )}>
            {!isOwn && <Skeleton className="h-3 w-16" />}
            <div className={cn(
              "rounded-2xl p-3",
              isOwn ? "bg-primary/10" : "bg-muted"
            )}>
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4 mt-1" />
            </div>
            <Skeleton className="h-3 w-12" />
          </div>
        </div>
      ))}
    </div>
  );
});

/**
 * Skeleton loader for user connections
 */
export const ConnectionSkeleton = memo(function ConnectionSkeleton({ count = 6 }) {
  return (
    <div className="grid gap-3">
      {[...Array(count)].map((_, i) => (
        <div key={i} className="flex items-center gap-3 p-3 bg-background/30 backdrop-blur-sm border border-border/30 rounded-xl">
          <Skeleton className="h-10 w-10 rounded-full flex-shrink-0" />
          <div className="flex-1 space-y-2">
            <div className="flex items-center justify-between">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-6 w-16 rounded-full" />
            </div>
            <Skeleton className="h-3 w-24" />
          </div>
        </div>
      ))}
    </div>
  );
});

/**
 * Skeleton loader for user search results
 */
export const UserSearchSkeleton = memo(function UserSearchSkeleton({ count = 4 }) {
  return (
    <div className="space-y-3">
      {[...Array(count)].map((_, i) => (
        <div key={i} className="flex items-center gap-3 p-3 bg-background/30 backdrop-blur-sm border border-border/30 rounded-xl">
          <Skeleton className="h-12 w-12 rounded-full flex-shrink-0" />
          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-2">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-5 w-20 rounded-full" />
            </div>
            <Skeleton className="h-3 w-32" />
          </div>
          <Skeleton className="h-8 w-20 rounded-lg" />
        </div>
      ))}
    </div>
  );
});

/**
 * Skeleton loader for dashboard cards
 */
export const DashboardCardSkeleton = memo(function DashboardCardSkeleton({ count = 3 }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {[...Array(count)].map((_, i) => (
        <div key={i} className="p-6 bg-background/50 backdrop-blur-sm border border-border/50 rounded-xl">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Skeleton className="h-8 w-8 rounded-lg" />
              <Skeleton className="h-5 w-24" />
            </div>
            <Skeleton className="h-8 w-16" />
            <Skeleton className="h-3 w-32" />
          </div>
        </div>
      ))}
    </div>
  );
});

/**
 * Skeleton loader for profile information
 */
export const ProfileSkeleton = memo(function ProfileSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Skeleton className="h-20 w-20 rounded-full" />
        <div className="space-y-2">
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-4 w-24" />
        </div>
      </div>
      <div className="space-y-4">
        <div className="space-y-2">
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-10 w-full rounded-lg" />
        </div>
        <div className="space-y-2">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-10 w-full rounded-lg" />
        </div>
        <div className="space-y-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-10 w-full rounded-lg" />
        </div>
      </div>
    </div>
  );
});

/**
 * Skeleton loader for workspace settings
 */
export const WorkspaceSkeleton = memo(function WorkspaceSkeleton() {
  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="flex items-center justify-between p-4 border border-border/30 rounded-lg">
              <div className="space-y-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-48" />
              </div>
              <Skeleton className="h-6 w-12 rounded-full" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
});

/**
 * Skeleton loader for audit log entries
 */
export const AuditLogSkeleton = memo(function AuditLogSkeleton({ count = 5 }) {
  return (
    <div className="space-y-3">
      {[...Array(count)].map((_, i) => (
        <div key={i} className="flex items-center gap-4 p-4 border border-border/30 rounded-lg">
          <Skeleton className="h-10 w-10 rounded-full flex-shrink-0" />
          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-5 w-20 rounded-full" />
            </div>
            <Skeleton className="h-3 w-48" />
            <Skeleton className="h-3 w-24" />
          </div>
        </div>
      ))}
    </div>
  );
});

/**
 * Skeleton loader for guest chat area
 */
export const GuestChatSkeleton = memo(function GuestChatSkeleton() {
  return (
    <div className="flex flex-col h-full">
      {/* Header skeleton */}
      <div className="flex items-center justify-between p-4 border-b border-border/30">
        <div className="flex items-center gap-3">
          <Skeleton className="h-8 w-8 rounded-full" />
          <div className="space-y-1">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-3 w-20" />
          </div>
        </div>
        <Skeleton className="h-8 w-16 rounded-full" />
      </div>
      
      {/* Messages skeleton */}
      <div className="flex-1 p-4 space-y-4">
        <MessageSkeleton count={4} />
        <MessageSkeleton count={3} isOwn={true} />
        <MessageSkeleton count={2} />
      </div>
      
      {/* Input skeleton */}
      <div className="p-4 border-t border-border/30">
        <div className="flex gap-2">
          <Skeleton className="h-10 flex-1 rounded-lg" />
          <Skeleton className="h-10 w-20 rounded-lg" />
        </div>
      </div>
    </div>
  );
});
