"use client";

import { useEffect, useState } from 'react';
import useSWR from 'swr';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { auth } from '@/lib/firebase';
import { Badge } from '@/components/ui/badge';
import { Activity } from 'lucide-react';

const fetcher = async (url) => {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('User not authenticated');
  }
  const token = await user.getIdToken();
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || 'Failed to fetch data');
  }
  return response.json();
};

const formatAction = (action) => {
  if (!action) return '';
  return action
    .split('.')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

const formatTimeAgo = (dateString) => {
  const date = new Date(dateString);
  const now = new Date();
  const seconds = Math.floor((now - date) / 1000);

  let interval = seconds / 31536000;
  if (interval > 1) return Math.floor(interval) + "y ago";
  interval = seconds / 2592000;
  if (interval > 1) return Math.floor(interval) + "mo ago";
  interval = seconds / 86400;
  if (interval > 1) return Math.floor(interval) + "d ago";
  interval = seconds / 3600;
  if (interval > 1) return Math.floor(interval) + "h ago";
  interval = seconds / 60;
  if (interval > 1) return Math.floor(interval) + "m ago";
  return Math.floor(seconds) + "s ago";
};


export function RecentActivityCard() {
  const { data: activities, error } = useSWR('/api/organization/recent-activity', fetcher);

  const isLoading = !activities && !error;

  const renderActivityItem = (activity) => (
    <div key={activity.id} className="flex items-center justify-between pb-3 last:pb-0">
      <div className="flex items-center gap-3">
        <div className="text-sm">
          <p className="font-medium">{activity.actor_email}</p>
          <p className="text-muted-foreground text-xs">{formatTimeAgo(activity.created_at)}</p>
        </div>
      </div>
      <Badge variant="outline">{formatAction(activity.action)}</Badge>
    </div>
  );

  return (
    <Card id="recent-activity-card">
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading && (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div>
                    <Skeleton className="h-4 w-32 mb-1" />
                    <Skeleton className="h-3 w-20" />
                  </div>
                </div>
                <Skeleton className="h-6 w-24" />
              </div>
            ))}
          </div>
        )}

        {!isLoading && error && (
          <p className="text-sm text-destructive">Failed to load activity.</p>
        )}

        {!isLoading && !error && (!activities || activities.length === 0) && (
          <EmptyState
            icon={Activity}
            title="No recent activity"
            description="There hasn't been any activity in your organization yet."
          />
        )}
        
        {!isLoading && !error && activities && activities.length > 0 && (
          <div className="space-y-3">{activities.map(renderActivityItem)}</div>
        )}
      </CardContent>
    </Card>
  );
}
