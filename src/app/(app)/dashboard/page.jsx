"use client";

import { useState, useEffect } from 'react';
import useUserStore from '@/lib/stores/useUserStore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { auth } from '@/lib/firebase';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { Users, Activity } from 'lucide-react';
import { driver } from "driver.js";
import "driver.js/dist/driver.css";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { RecentActivityCard } from './RecentActivityCard';
import { useMembers } from '@/lib/hooks/useMembers';


function TeamMembersCard() {
    const { members, isLoading } = useMembers();

    return (
        <Card>
            <CardHeader>
                <CardTitle>Team Members</CardTitle>
            </CardHeader>
            <CardContent>
                {isLoading ? (
                    <div className="space-y-4">
                        {[...Array(3)].map((_, i) => (
                            <div key={i} className="flex items-center space-x-4">
                                <Skeleton className="h-10 w-10 rounded-full" />
                                <div className="flex-1 space-y-2">
                                    <Skeleton className="h-4 w-3/4" />
                                    <Skeleton className="h-3 w-1/2" />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : members && members.length > 0 ? (
                    <div className="space-y-4">
                        {members.slice(0, 3).map((member, index) => (
                            <div key={member.email}>
                                <div className="flex items-center space-x-4">
                                    <Avatar>
                                        <AvatarFallback>{member.full_name.charAt(0)}</AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1">
                                        <p className="text-sm font-medium">{member.full_name}</p>
                                        <p className="text-sm text-muted-foreground">{member.email}</p>
                                    </div>
                                    <span className="text-xs text-muted-foreground capitalize">{member.role}</span>
                                </div>
                                {index < members.slice(0, 3).length - 1 && <Separator className="my-4" />}
                            </div>
                        ))}
                    </div>
                ) : (
                    <EmptyState
                        icon={Users}
                        title="No Team Members"
                        description="Invite your team to get started."
                    />
                )}
            </CardContent>
        </Card>
    );
}

export default function DashboardPage() {
  const user = useUserStore(state => state.user);
  const [showTour, setShowTour] = useState(false);

  useEffect(() => {
    const hasSeenTour = localStorage.getItem('hasSeenOnboardingTour');
    if (user && !user.onboarding_completed && !hasSeenTour) {
      setShowTour(true);
    }
  }, [user]);

  const handleTourComplete = async () => {
    setShowTour(false);
    localStorage.setItem('hasSeenOnboardingTour', 'true');
    // We already mark onboarding complete during the onboarding flow.
    // This tour was an extra step. If you want to be certain,
    // you could call an API endpoint here again.
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }


  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div>
            <Card id="welcome-card">
                <CardHeader>
                    <CardTitle>Welcome</CardTitle>
                </CardHeader>
                <CardContent>
                    <p>Hello, {user?.full_name}! Welcome to your dashboard.</p>
                </CardContent>
            </Card>
        </div>

        <div id="team-members-card">
            <TeamMembersCard />
        </div>

        <div>
             <Card id="recent-activity-card">
                <CardHeader><CardTitle>Recent Activity</CardTitle></CardHeader>
                <CardContent>
                    <RecentActivityCard />
                </CardContent>
            </Card>
        </div>
      </div>

      {showTour && (
        <Dialog open={showTour} onOpenChange={setShowTour}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Welcome to Acme Inc!</DialogTitle>
              <DialogDescription>
                Let's take a quick tour to show you around the key features of the application.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="ghost" onClick={handleTourComplete}>Skip for now</Button>
              <Button onClick={handleTourComplete}>Start Tour</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
