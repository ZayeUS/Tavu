"use client";

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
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
import { useMembers } from '@/lib/hooks/useMembers';
import dynamic from 'next/dynamic';

// Dynamically import the RecentActivityCard since it's not critical for initial render
const RecentActivityCard = dynamic(() => import('./RecentActivityCard').then(mod => ({ default: mod.RecentActivityCard })), {
  loading: () => <Skeleton className="h-32 w-full" />,
  ssr: false
});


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

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: {
      type: 'spring',
      stiffness: 260,
      damping: 20
    }
  },
};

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
      <motion.h1 
        className="text-3xl font-bold mb-6"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 20 }}
      >
        Dashboard
      </motion.h1>
      <motion.div 
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div variants={itemVariants}>
            <Card id="welcome-card">
                <CardHeader>
                    <CardTitle>Welcome</CardTitle>
                </CardHeader>
                <CardContent>
                    <p>Hello, {user?.full_name}! Welcome to your dashboard.</p>
                </CardContent>
            </Card>
        </motion.div>

        <motion.div variants={itemVariants} id="team-members-card">
            <TeamMembersCard />
        </motion.div>

        <motion.div variants={itemVariants}>
             <Card id="recent-activity-card">
                <CardHeader><CardTitle>Recent Activity</CardTitle></CardHeader>
                <CardContent>
                    <RecentActivityCard />
                </CardContent>
            </Card>
        </motion.div>
      </motion.div>

      {showTour && (
        <Dialog open={showTour} onOpenChange={setShowTour}>
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          >
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Welcome to Acme Inc!</DialogTitle>
                <DialogDescription>
                  Let's take a quick tour to show you around the key features of the application.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Button variant="ghost" onClick={handleTourComplete}>Skip for now</Button>
                </motion.div>
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Button onClick={handleTourComplete}>Start Tour</Button>
                </motion.div>
              </DialogFooter>
            </DialogContent>
          </motion.div>
        </Dialog>
      )}
    </div>
  );
}
