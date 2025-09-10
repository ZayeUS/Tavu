"use client";

import { useState, useEffect } from 'react';
import { useTheme } from 'next-themes';
import { motion } from 'framer-motion';
import { Sun, Moon, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import useUserStore from '@/lib/stores/useUserStore';
import { auth } from '@/lib/firebase';

export default function ProfilePage() {
  const { user, fetchUser } = useUserStore();
  const { theme, setTheme } = useTheme();

  // Profile state
  const [fullName, setFullName] = useState('');
  const [isSavingName, setIsSavingName] = useState(false);
  const [nameStatus, setNameStatus] = useState('');

  // Password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [isSavingPassword, setIsSavingPassword] = useState(false);
  const [passwordStatus, setPasswordStatus] = useState('');

  useEffect(() => {
    if (user) {
      setFullName(user.full_name || '');
    }
  }, [user]);

  const handleNameSave = async (e) => {
    e.preventDefault();
    setIsSavingName(true);
    setNameStatus('');
    try {
        const token = await auth.currentUser.getIdToken();
        const response = await fetch('/api/profile/update-name', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ fullName })
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message);
        await fetchUser(user.id); // Refresh user data in store
        setNameStatus('Profile saved successfully!');
    } catch (error) {
        setNameStatus(error.message);
    } finally {
        setIsSavingName(false);
    }
  };
  
  const handlePasswordChange = async (e) => {
      e.preventDefault();
      if(newPassword !== confirmNewPassword) {
          setPasswordStatus("New passwords do not match.");
          return;
      }
      setIsSavingPassword(true);
      setPasswordStatus('');
      try {
          const token = await auth.currentUser.getIdToken();
          const response = await fetch('/api/profile/change-password', {
              method: 'POST',
              headers: {
                  'Content-Type': 'application/json',
                  'Authorization': `Bearer ${token}`
              },
              body: JSON.stringify({ currentPassword, newPassword })
          });
          const data = await response.json();
          if(!response.ok) throw new Error(data.message);
          setPasswordStatus("Password changed successfully!");
          setCurrentPassword('');
          setNewPassword('');
          setConfirmNewPassword('');
      } catch (error) {
          setPasswordStatus(error.message);
      } finally {
          setIsSavingPassword(false);
      }
  };

  const isNameChanged = user ? fullName !== user.full_name : false;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>Update your name and personal details.</CardDescription>
        </CardHeader>
        <form onSubmit={handleNameSave}>
            <CardContent>
                <div className="space-y-2">
                    <Label htmlFor="fullName">Full Name</Label>
                    <Input id="fullName" value={fullName} onChange={(e) => setFullName(e.target.value)} />
                </div>
            </CardContent>
            <CardFooter className="border-t px-6 py-4">
                <div className="flex justify-between items-center w-full">
                    <p className="text-sm text-muted-foreground">{nameStatus}</p>
                    <Button type="submit" disabled={!isNameChanged || isSavingName}>
                        {isSavingName && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Save Changes
                    </Button>
                </div>
            </CardFooter>
        </form>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Password</CardTitle>
          <CardDescription>Change your password here. A strong password is recommended.</CardDescription>
        </CardHeader>
        <form onSubmit={handlePasswordChange}>
            <CardContent className="space-y-4">
                 <div className="space-y-2">
                    <Label htmlFor="currentPassword">Current Password</Label>
                    <Input id="currentPassword" type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="newPassword">New Password</Label>
                    <Input id="newPassword" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="confirmNewPassword">Confirm New Password</Label>
                    <Input id="confirmNewPassword" type="password" value={confirmNewPassword} onChange={(e) => setConfirmNewPassword(e.target.value)} />
                </div>
            </CardContent>
            <CardFooter className="border-t px-6 py-4">
                <div className="flex justify-between items-center w-full">
                    <p className="text-sm text-muted-foreground">{passwordStatus}</p>
                    <Button type="submit" disabled={isSavingPassword}>
                        {isSavingPassword && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Change Password
                    </Button>
                </div>
            </CardFooter>
        </form>
      </Card>
      
      <Card>
          <CardHeader>
              <CardTitle>Appearance</CardTitle>
              <CardDescription>Customize the look and feel of the application.</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
              <div
                  className={cn(
                      "rounded-lg border p-4 cursor-pointer transition-all",
                      theme === 'light' && "border-primary ring-2 ring-primary"
                  )}
                  onClick={() => setTheme('light')}
              >
                  <div className="flex items-center justify-center flex-col gap-2">
                      <Sun className="h-8 w-8"/>
                      <span className="font-medium">Light</span>
                  </div>
              </div>
              <div
                  className={cn(
                      "rounded-lg border p-4 cursor-pointer transition-all",
                      theme === 'dark' && "border-primary ring-2 ring-primary"
                  )}
                  onClick={() => setTheme('dark')}
              >
                  <div className="flex items-center justify-center flex-col gap-2">
                      <Moon className="h-8 w-8"/>
                      <span className="font-medium">Dark</span>
                  </div>
              </div>
          </CardContent>
      </Card>
    </div>
  );
}
