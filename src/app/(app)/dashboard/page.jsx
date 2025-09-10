"use client";

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import useUserStore from '@/lib/stores/useUserStore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { auth } from '@/lib/firebase';

function TeamMembersCard() {
    const [members, setMembers] = useState([]);

    useEffect(() => {
        const fetchMembers = async () => {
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
                <div className="space-y-4">
                    {members.map((member, index) => (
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
                            {index < members.length - 1 && <Separator className="my-4" />}
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    );
}


export default function DashboardPage() {
  const { user } = useUserStore();
  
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
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        type: 'spring',
        stiffness: 100,
      },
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
            <Card>
                <CardHeader>
                    <CardTitle>Welcome</CardTitle>
                </CardHeader>
                <CardContent>
                    <p>Hello, {user?.full_name}! Welcome to your dashboard.</p>
                </CardContent>
            </Card>
        </motion.div>
        
        <motion.div variants={itemVariants}>
            <TeamMembersCard />
        </motion.div>

        {/* Add more animated cards here as needed */}
        <motion.div variants={itemVariants}>
             <Card>
                <CardHeader><CardTitle>Recent Activity</CardTitle></CardHeader>
                <CardContent><p>No recent activity.</p></CardContent>
            </Card>
        </motion.div>
      </motion.div>
    </div>
  );
}
