"use client";

import { useState, useEffect } from 'react';
import useUserStore from '@/lib/stores/useUserStore';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { auth } from '@/lib/firebase';
import { Loader2 } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import dynamic from 'next/dynamic';
import { Skeleton } from '@/components/ui/skeleton';

const AuditLogPage = dynamic(() => import('@/app/(app)/workspace/audit-log/page'), {
  loading: () => <Skeleton className="h-48 w-full" />,
});

export default function WorkspaceSettingsPage() {
  const user = useUserStore(state => state.user);
  const fetchUser = useUserStore(state => state.fetchUser);
  const [workspaceName, setWorkspaceName] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [hasChanged, setHasChanged] = useState(false);
  const [isLoadingName, setIsLoadingName] = useState(true);

  useEffect(() => {
    if (user?.organization_name) {
      setWorkspaceName(user.organization_name);
      setIsLoadingName(false);
    }
  }, [user]);

  const handleNameChange = (e) => {
    const newName = e.target.value;
    setWorkspaceName(newName);
    setHasChanged(newName !== user.organization_name);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const token = await auth.currentUser.getIdToken();
      const response = await fetch('/api/workspace/update-settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ newName: workspaceName }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Something went wrong');
      }

      toast.success(`${user?.organization_type === 'business' ? 'Organization' : 'Workspace'} name updated successfully!`);
      await fetchUser(user.id); // Re-fetch user to get the latest data
      setHasChanged(false);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setIsSaving(false);
    }
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (user.role !== 'admin') {
    return (
      <div>
        <h1 className="text-3xl font-bold mb-6">Access Denied</h1>
        <p>You do not have permission to view this page.</p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">
        {user?.organization_type === 'business' ? 'Organization Settings' : 'Workspace Settings'}
      </h1>
      <Tabs defaultValue="general">
        <TabsList>
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="audit-log">Audit Log</TabsTrigger>
        </TabsList>
        <TabsContent value="general">
          <Card>
            <form onSubmit={handleSubmit}>
              <CardHeader>
                <CardTitle>{user?.organization_type === 'business' ? 'Organization' : 'Workspace'} Details</CardTitle>
                <CardDescription className="pt-2 pb-2">Update your {user?.organization_type === 'business' ? 'organization' : 'workspace'}'s name.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-2">
                  <Label htmlFor="workspaceName">{user?.organization_type === 'business' ? 'Organization' : 'Workspace'} Name</Label>
                  {isLoadingName ? (
                    <Skeleton className="h-10 w-full" />
                  ) : (
                    <Input
                      id="workspaceName"
                      value={workspaceName}
                      onChange={handleNameChange}
                    />
                  )}
                </div>
              </CardContent>
              <CardFooter className="border-t px-6 py-4">
                <Button type="submit" disabled={!hasChanged || isSaving}>
                  {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Save Changes
                </Button>
              </CardFooter>
            </form>
          </Card>
        </TabsContent>
        <TabsContent value="audit-log">
          <AuditLogPage />
        </TabsContent>
      </Tabs>
    </div>
  );
}
