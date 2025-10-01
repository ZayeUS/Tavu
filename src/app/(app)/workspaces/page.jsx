"use client";

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Building2, Plus, Users, Crown, User as UserIcon, MoreHorizontal, Edit, Trash2, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { CreateWorkspaceDialog } from '@/components/dialogs/CreateWorkspaceDialog';
import useUserStore from '@/lib/stores/useUserStore';
import { auth } from '@/lib/firebase';
import { useRouter } from 'next/navigation';
import { Loading } from '@/components/ui/Loading';
import { EmptyState } from '@/components/ui/empty-state';
import Link from 'next/link';

export default function WorkspacesPage() {
  const router = useRouter();
  const { user, activeWorkspaceId, setActiveWorkspaceId, fetchUser } = useUserStore();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingWorkspace, setEditingWorkspace] = useState(null);
  const [workspaceName, setWorkspaceName] = useState('');
  const [deletingWorkspace, setDeletingWorkspace] = useState(null);

  const organizations = user?.organizations || [];

  const handleWorkspaceCreated = async (newWorkspace) => {
    // Refresh user data to get the updated organizations list
    if (auth.currentUser) {
      await fetchUser(auth.currentUser.uid);
    }
  };

  const handleEditWorkspace = (workspace) => {
    setEditingWorkspace(workspace);
    setWorkspaceName(workspace.name);
  };

  const handleSaveEdit = async () => {
    if (!workspaceName.trim() || !editingWorkspace) return;

    try {
      const token = await auth.currentUser.getIdToken();
      const response = await fetch('/api/workspace/update', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          organizationId: editingWorkspace.id,
          name: workspaceName.trim(),
        }),
      });

      if (response.ok) {
        // Refresh user data to get the updated organizations list
        if (auth.currentUser) {
          await fetchUser(auth.currentUser.uid);
        }
        setEditingWorkspace(null);
        setWorkspaceName('');
      } else {
        const data = await response.json();
        alert(data.message || 'Failed to update workspace');
      }
    } catch (error) {
      console.error('Error updating workspace:', error);
      alert('Failed to update workspace');
    }
  };

  const handleDeleteWorkspace = (workspace) => {
    setDeletingWorkspace(workspace);
  };

  const confirmDeleteWorkspace = async () => {
    if (!deletingWorkspace) return;

    try {
      const token = await auth.currentUser.getIdToken();
      const response = await fetch('/api/workspace/delete', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          organizationId: deletingWorkspace.id,
        }),
      });

      if (response.ok) {
        // Refresh user data to get the updated organizations list
        if (auth.currentUser) {
          await fetchUser(auth.currentUser.uid);
        }
        setDeletingWorkspace(null);
      } else {
        const data = await response.json();
        alert(data.message || 'Failed to delete workspace');
      }
    } catch (error) {
      console.error('Error deleting workspace:', error);
      alert('Failed to delete workspace');
    }
  };

  const getRoleIcon = (role) => {
    return role === 'admin' ? <Crown className="h-4 w-4" /> : <User className="h-4 w-4" />;
  };

  const getRoleColor = (role) => {
    return role === 'admin' ? 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200' : 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
  };

  if (!user) {
    return <Loading text="Loading workspaces..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Workspaces</h1>
          <p className="text-muted-foreground mt-1">
            Manage your workspaces and collaborate across different teams
          </p>
        </div>
        <motion.div
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <CreateWorkspaceDialog onWorkspaceCreated={handleWorkspaceCreated}>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Create Workspace
            </Button>
          </CreateWorkspaceDialog>
        </motion.div>
      </div>

      {/* Workspaces Grid */}
      {organizations.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No workspaces yet"
          description="Create your first workspace to get started with team collaboration."
          action={{
            label: "Create Workspace",
            onClick: () => setIsCreateDialogOpen(true)
          }}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          <AnimatePresence>
            {organizations.map((org, index) => (
              <motion.div
                key={org.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{
                  duration: 0.3,
                  delay: index * 0.1,
                  type: 'spring',
                  stiffness: 260,
                  damping: 20
                }}
              >
                <Card
                  className={`transition-all duration-200 hover:shadow-lg ${
                    activeWorkspaceId === org.id
                      ? 'ring-2 ring-primary shadow-md'
                      : 'hover:shadow-md'
                  } ${
                    org.type === 'personal'
                      ? 'bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20 border-blue-200 dark:border-blue-800'
                      : ''
                  }`}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
                        <div className={`p-1.5 sm:p-2 rounded-lg flex-shrink-0 ${
                          org.type === 'personal'
                            ? 'bg-blue-100 dark:bg-blue-900/30'
                            : 'bg-primary/10'
                        }`}>
                          {org.type === 'personal' ? (
                            <UserIcon className={`h-4 w-4 sm:h-6 sm:w-6 ${
                              org.type === 'personal'
                                ? 'text-blue-600 dark:text-blue-400'
                                : 'text-primary'
                            }`} />
                          ) : (
                            <Building2 className="h-4 w-4 sm:h-6 sm:w-6 text-primary" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <CardTitle className="text-base sm:text-lg truncate">{org.name}</CardTitle>
                          <CardDescription className="text-xs sm:text-sm">
                            {org.type === 'personal' ? 'Personal' : 'Business Workspace'}
                          </CardDescription>
                        </div>
                      </div>
                      <Badge variant="secondary" className={`${getRoleColor(org.role)} flex-shrink-0 text-xs`}>
                        <div className="flex items-center gap-1">
                          {getRoleIcon(org.role)}
                          <span className="capitalize hidden sm:inline">{org.role}</span>
                        </div>
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 sm:gap-4 text-xs sm:text-sm text-muted-foreground min-w-0 flex-1">
                        <div className="flex items-center gap-1">
                          <Users className="h-3 w-3 sm:h-4 sm:w-4" />
                          <span className="hidden sm:inline">Team</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <span className="capitalize font-medium text-foreground">
                            {org.plan}
                          </span>
                          <span className="hidden sm:inline">Plan</span>
                        </div>
                      </div>
                      {org.role === 'admin' && (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 w-7 sm:h-8 sm:w-8 p-0 flex-shrink-0"
                            >
                              <MoreHorizontal className="h-3 w-3 sm:h-4 sm:w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-48">
                            <DropdownMenuItem onClick={() => handleEditWorkspace(org)}>
                              <Edit className="mr-2 h-4 w-4" />
                              Edit Workspace
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              onClick={() => handleDeleteWorkspace(org)}
                              className="text-red-600 focus:text-red-600"
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete Workspace
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Create Workspace Dialog for Empty State */}
      {organizations.length === 0 && (
        <CreateWorkspaceDialog
          open={isCreateDialogOpen}
          onOpenChange={setIsCreateDialogOpen}
          onWorkspaceCreated={handleWorkspaceCreated}
        >
          <div />
        </CreateWorkspaceDialog>
      )}

      {/* Edit Workspace Dialog */}
      {editingWorkspace && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-background p-6 rounded-lg shadow-lg w-full max-w-md"
          >
            <h3 className="text-lg font-semibold mb-4">Edit Workspace</h3>
            <Input
              type="text"
              value={workspaceName}
              onChange={(e) => setWorkspaceName(e.target.value)}
              className="w-full mb-4"
              placeholder="Workspace name"
              autoFocus
            />
            <div className="flex flex-col sm:flex-row gap-2 sm:justify-end">
              <Button
                variant="outline"
                onClick={() => {
                  setEditingWorkspace(null);
                  setWorkspaceName('');
                }}
                className="w-full sm:w-auto"
              >
                Cancel
              </Button>
              <Button 
                onClick={handleSaveEdit}
                className="w-full sm:w-auto"
              >
                Save
              </Button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {deletingWorkspace && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-background p-6 rounded-lg shadow-lg w-full max-w-md"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-full bg-red-100 dark:bg-red-900/20">
                <AlertTriangle className="h-6 w-6 text-red-600 dark:text-red-400" />
              </div>
              <h3 className="text-lg font-semibold">Delete Workspace</h3>
            </div>
            <p className="text-muted-foreground mb-6">
              Are you sure you want to delete <strong>"{deletingWorkspace.name}"</strong>? 
              This action cannot be undone and will permanently remove all workspace data.
            </p>
            <div className="flex flex-col sm:flex-row gap-2 sm:justify-end">
              <Button
                variant="outline"
                onClick={() => setDeletingWorkspace(null)}
                className="w-full sm:w-auto"
              >
                Cancel
              </Button>
              <Button 
                variant="destructive"
                onClick={confirmDeleteWorkspace}
                className="w-full sm:w-auto"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete Workspace
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
