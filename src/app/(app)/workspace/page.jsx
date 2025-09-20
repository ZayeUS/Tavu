"use client";

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { auth } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
  DropdownMenuPortal,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import useUserStore from '@/lib/stores/useUserStore';
import { MoreHorizontal, UserPlus, Settings } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { toast } from 'sonner';
import { EmptyState } from '@/components/ui/empty-state';
import { Skeleton } from '@/components/ui/skeleton';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useMembers } from '@/lib/hooks/useMembers';
import { Loading } from '@/components/ui/Loading';

const InviteMemberDialog = dynamic(() => import('@/components/dialogs/InviteMemberDialog'), {
    loading: () => <Loading />,
});

function WorkspacePageSkeleton() {
    return (
      <div>
        <div className="flex items-center justify-between mb-6">
          <Skeleton className="h-9 w-48" />
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead><Skeleton className="h-5 w-24" /></TableHead>
                <TableHead><Skeleton className="h-5 w-40" /></TableHead>
                <TableHead><Skeleton className="h-5 w-16" /></TableHead>
                <TableHead className="text-right"><Skeleton className="h-5 w-20 ml-auto" /></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {[...Array(3)].map((_, i) => (
                <TableRow key={`skeleton-row-${i}`}>
                  <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-48" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                  <TableCell className="text-right"><Skeleton className="h-8 w-8 ml-auto" /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    );
  }

export default function WorkspacePage() {
  const { members, isLoading, isError, mutate } = useMembers();
  const [invitations, setInvitations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [isInviteDialogOpen, setIsInviteDialogOpen] = useState(false);
  const [memberToRemove, setMemberToRemove] = useState(null);
  const [isRemoveAlertOpen, setIsRemoveAlertOpen] = useState(false);
  const currentUser = useUserStore(state => state.user);

  const fetchInvitations = async () => {
    try {
      const user = auth.currentUser;
      if (!user) return;
      const token = await user.getIdToken();

      const response = await fetch('/api/workspace/invitations', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to fetch invitations.');
      }

      const data = await response.json();
      setInvitations(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchData = async () => {
    setLoading(true);
    try {
        await Promise.all([mutate(), fetchInvitations()]);
    } catch(err) {
        setError(err.message);
    } finally {
        setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvitations();
  }, []);

  const handleInvite = async (e) => {
    e.preventDefault();
    try {
        const user = auth.currentUser;
        if (!user) throw new Error('You must be logged in to send invites.');
        const token = await user.getIdToken();
        
        const response = await fetch('/api/workspace/invite', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ email: inviteEmail }),
        });

        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Failed to send invite.');
        
        setInviteEmail('');
        mutate(); // Revalidate the members list
        fetchInvitations(); // Refresh invitations
        toast.success("Invitation sent successfully!");
    } catch (error) {
        toast.error(error.message || "Failed to send invitation. Please try again.");
    } finally {
        setIsInviteDialogOpen(false);
    }
  };

  const handleUpdateRole = async (userId, newRole) => {
    const originalMembers = [...members];
    
    mutate(
      members.map(m => m.id === userId ? { ...m, role: newRole } : m),
      false
    );

    const promise = async () => {
      try {
        const user = auth.currentUser;
        if (!user) throw new Error('Authentication required.');
        const token = await user.getIdToken();

        const response = await fetch('/api/workspace/members/update-role', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ userId, newRole }),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || 'Failed to update role.');
        }
      } catch (error) {
        mutate(originalMembers, false);
        throw error;
      }
    };

    toast.promise(promise(), {
        loading: 'Updating role...',
        success: 'Role updated successfully!',
        error: (err) => err.message
    });
  };

  const openRemoveDialog = (member) => {
    setMemberToRemove(member);
    setIsRemoveAlertOpen(true);
  };

  const handleRemoveMember = async () => {
    if (!memberToRemove) return;
    const promise = async () => {
      const user = auth.currentUser;
      if (!user) throw new Error('Authentication required.');
      const token = await user.getIdToken();

      const response = await fetch('/api/workspace/members/remove', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ userId: memberToRemove.id }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to remove member.');
      }
      mutate(); // Revalidate the members list
    };
    
    toast.promise(promise(), {
        loading: 'Removing member...',
        success: 'Member removed successfully.',
        error: (err) => err.message,
        finally: () => {
            setIsRemoveAlertOpen(false);
            setMemberToRemove(null);
        }
    });
  };

  const handleResendInvite = async (invitationId) => {
    const promise = async () => {
        const user = auth.currentUser;
        if (!user) throw new Error('Authentication required.');
        const token = await user.getIdToken();

      const response = await fetch('/api/workspace/invitations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ invitationId }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to resend invite.');
      }
      // You might want to show a success message
    };
    toast.promise(promise(), {
        loading: 'Resending invite...',
        success: 'Invite resent successfully.',
        error: 'Failed to resend invite.'
    });
  };

  const handleCancelInvite = async (invitationId) => {
    const promise = async () => {
        const user = auth.currentUser;
        if (!user) throw new Error('Authentication required.');
        const token = await user.getIdToken();

      const response = await fetch('/api/workspace/invitations', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ invitationId }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to cancel invite.');
      }
      fetchInvitations(); // Refresh the list
    };
    toast.promise(promise(), {
        loading: 'Canceling invite...',
        success: 'Invite canceled successfully.',
        error: 'Failed to cancel invite.'
    });
  };

  if (isLoading) return <Loading text="Loading members..." />;
  if (isError) return <div className="text-red-500">Error: {isError.message}</div>;

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
        <h1 className="text-3xl font-bold">
          {currentUser?.organization_type === 'business' ? 'Organization' : 'Workspace'}
        </h1>
        <div className="flex items-center space-x-2">
            {currentUser?.role === 'admin' && (
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Button variant="outline" asChild>
                      <Link href="/workspace/settings">
                          <Settings className="mr-2 h-4 w-4" />
                          Settings
                      </Link>
                  </Button>
                </motion.div>
            )}
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Button onClick={() => setIsInviteDialogOpen(true)}>Invite Member</Button>
            </motion.div>
        </div>
      </div>

      {isInviteDialogOpen && (
        <InviteMemberDialog
          isOpen={isInviteDialogOpen}
          onClose={() => setIsInviteDialogOpen(false)}
          onSubmit={handleInvite}
          email={inviteEmail}
          setEmail={setInviteEmail}
        />
      )}

      {members && members.length === 0 ? (
        <EmptyState
            icon={UserPlus}
            title="No team members yet"
            description="Invite your colleagues to collaborate."
            action={{
                label: "Invite Member",
                onClick: () => setIsInviteDialogOpen(true)
            }}
        />
      ) : (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Full Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <AnimatePresence>
                {members && members.map((member, index) => (
                  <motion.tr
                    key={`${member.id}-${index}`}
                    layout
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -20, transition: { duration: 0.2 } }}
                    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                  >
                    <TableCell className="font-medium">{member.full_name}</TableCell>
                    <TableCell>{member.email}</TableCell>
                    <TableCell className="capitalize">{member.role}</TableCell>
                    <TableCell className="text-right">
                      {currentUser.role === 'admin' && (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <motion.div
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                            >
                              <Button variant="ghost" className="h-8 w-8 p-0">
                                <span className="sr-only">Open menu</span>
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </motion.div>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuSub>
                              <DropdownMenuSubTrigger>Change Role</DropdownMenuSubTrigger>
                              <DropdownMenuPortal>
                                <DropdownMenuSubContent>
                                  <DropdownMenuItem
                                    onClick={() => handleUpdateRole(member.id, 'admin')}
                                    disabled={member.role === 'admin'}
                                  >
                                    Admin
                                  </DropdownMenuItem>
                                  <DropdownMenuItem
                                    onClick={() => handleUpdateRole(member.id, 'member')}
                                    disabled={member.role === 'member'}
                                  >
                                    Member
                                  </DropdownMenuItem>
                                </DropdownMenuSubContent>
                              </DropdownMenuPortal>
                            </DropdownMenuSub>
                            {currentUser.id !== member.id && (
                              <DropdownMenuItem
                                onClick={() => openRemoveDialog(member)}
                                className="text-red-600"
                              >
                                Remove Member
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </TableCell>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </TableBody>
          </Table>
        </div>
      )}

      {currentUser.role === 'admin' && invitations.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 20 }}
        >
          <Card className="mt-8">
            <CardHeader>
              <CardTitle>Pending Invitations</CardTitle>
              <CardDescription>
                These users have been invited to your workspace but have not yet accepted.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <AnimatePresence>
                  {invitations.map((invitation, index) => (
                    <motion.div
                      key={invitation.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -20, transition: { duration: 0.2 } }}
                      transition={{ 
                        type: 'spring', 
                        stiffness: 300, 
                        damping: 30,
                        delay: index * 0.1 
                      }}
                      className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                    >
                      <div>
                        <p className="font-medium">{invitation.email}</p>
                        <p className="text-sm text-muted-foreground">
                          Expires on: {new Date(invitation.expires_at).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <motion.div
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleResendInvite(invitation.id)}
                          >
                            Resend Invite
                          </Button>
                        </motion.div>
                        <motion.div
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleCancelInvite(invitation.id)}
                          >
                            Cancel Invite
                          </Button>
                        </motion.div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      <AlertDialog open={isRemoveAlertOpen} onOpenChange={setIsRemoveAlertOpen}>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently remove {memberToRemove?.full_name} from the workspace.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <AlertDialogCancel>Cancel</AlertDialogCancel>
              </motion.div>
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <AlertDialogAction onClick={handleRemoveMember}>Continue</AlertDialogAction>
              </motion.div>
            </AlertDialogFooter>
          </AlertDialogContent>
        </motion.div>
      </AlertDialog>
    </div>
  );
}
