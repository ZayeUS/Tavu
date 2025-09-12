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
import { useOnboardingTour } from '@/lib/hooks/useOnboardingTour';

function TeamMembersCard() {
    const [members, setMembers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchMembers = async () => {
            setLoading(true);
            try {
                const user = auth.currentUser;
                if (!user) return;
                const token = await user.getIdToken();
                const response = await fetch('/api/organization/members', {
                    headers: { 'Authorization': `Bearer ${token}` },
                });
                if (response.ok) {
                    const data = await response.json();
                    setMembers(data);
                }
            } catch (error) {
                console.error("Failed to fetch members for dashboard card", error);
            } finally {
                setLoading(false);
            }
        };
        fetchMembers();
    }, []);

    return (
        <Card>
            <CardHeader>
                <CardTitle>Team Members</CardTitle>
            </CardHeader>
            <CardContent>
                {loading ? (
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
                ) : members.length > 0 ? (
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
  const { user, fetchUser } = useUserStore();
  const [isTourDialogOpen, setIsTourDialogOpen] = useState(false);
  const [startTour, setStartTour] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const { isSidebarCollapsed, setIsSidebarCollapsed } = useUserStore();

  const completeOnboarding = async () => {
    try {
      const token = await auth.currentUser.getIdToken();
      await fetch('/api/user/complete-onboarding', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
      });
      fetchUser(auth.currentUser.uid);
    } catch (error) {
      console.error("Failed to complete onboarding:", error);
    }
  };
  
  useOnboardingTour(startTour, completeOnboarding);

  useEffect(() => {
    const checkIsMobile = () => {
        setIsMobile(window.innerWidth < 768);
    }
    checkIsMobile();
    window.addEventListener('resize', checkIsMobile);
    return () => window.removeEventListener('resize', checkIsMobile);
  }, []);

  useEffect(() => {
    if (user && !user.onboarding_completed && !isMobile) {
      setIsTourDialogOpen(true);
    }
  }, [user, isMobile]);

  const handleStartTour = () => {
    setIsTourDialogOpen(false);
    setStartTour(true);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { type: 'spring', stiffness: 100, damping: 12 },
    },
  };

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Dashboard</h1>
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
                    <EmptyState
                        icon={Activity}
                        title="No Recent Activity"
                        description="Your team's recent actions will appear here."
                    />
                </CardContent>
            </Card>
        </motion.div>
      </motion.div>

      <Dialog open={isTourDialogOpen} onOpenChange={setIsTourDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Welcome to Acme Inc!</DialogTitle>
            <DialogDescription>
              Let's take a quick tour to show you around the key features of the application.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setIsTourDialogOpen(false)}>Skip for now</Button>
            <Button onClick={handleStartTour}>Start Tour</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
