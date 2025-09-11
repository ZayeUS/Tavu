"use client";

import { useState, useEffect } from 'react';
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from '@/components/ui/dialog';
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

function OrganizationPageSkeleton() {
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

export default function OrganizationPage() {
  const [members, setMembers] = useState([]);
  const [invitations, setInvitations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [memberToRemove, setMemberToRemove] = useState(null);
  const [isRemoveAlertOpen, setIsRemoveAlertOpen] = useState(false);
  const currentUser = useUserStore(state => state.user);

  const fetchMembers = async () => {
    try {
      const user = auth.currentUser;
      if (!user) {
        throw new Error('You must be logged in to view members.');
      }
      const token = await user.getIdToken();

      const response = await fetch('/api/organization/members', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to fetch members.');
      }

      const data = await response.json();
      setMembers(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchInvitations = async () => {
    try {
      const user = auth.currentUser;
      if (!user) return;
      const token = await user.getIdToken();

      const response = await fetch('/api/organization/invitations', {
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
        await Promise.all([fetchMembers(), fetchInvitations()]);
    } catch(err) {
        setError(err.message);
    } finally {
        setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleInvite = async (e) => {
    e.preventDefault();
    const promise = async () => {
        const user = auth.currentUser;
        if (!user) throw new Error('You must be logged in to send invites.');
        const token = await user.getIdToken();
        
        const response = await fetch('/api/organization/invite', {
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
        fetchData();
        return data;
    };

    toast.promise(promise(), {
        loading: 'Sending invite...',
        success: (data) => data.message,
        error: (err) => err.message,
        finally: () => setIsDialogOpen(false)
    });
  };

  const handleUpdateRole = async (userId, newRole) => {
    const promise = async () => {
      const user = auth.currentUser;
      if (!user) throw new Error('Authentication required.');
      const token = await user.getIdToken();

      const response = await fetch('/api/organization/members/update-role', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ userId, newRole }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to update role.');
      }
      fetchMembers();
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

      const response = await fetch('/api/organization/members/remove', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ userId: memberToRemove.id }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to remove member.');
      }
      fetchMembers();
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

      const response = await fetch('/api/organization/invitations', {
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

      const response = await fetch('/api/organization/invitations', {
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

  if (loading) return <OrganizationPageSkeleton />;
  if (error) return <div className="text-red-500">Error: {error}</div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">Organization</h1>
        <div className="flex items-center space-x-2">
            {currentUser?.role === 'admin' && (
                <Button variant="outline" asChild>
                    <Link href="/organization/settings">
                        <Settings className="mr-2 h-4 w-4" />
                        Settings
                    </Link>
                </Button>
            )}
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                    <Button>Invite Member</Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[425px]">
                    <form onSubmit={handleInvite}>
                        <DialogHeader>
                        <DialogTitle>Invite a New Member</DialogTitle>
                        <DialogDescription>
                            Enter the email of the person you want to invite to your organization.
                        </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="email" className="text-right">
                            Email
                            </Label>
                            <Input
                                id="email"
                                type="email"
                                value={inviteEmail}
                                onChange={(e) => setInviteEmail(e.target.value)}
                                className="col-span-3"
                                required
                            />
                        </div>
                        </div>
                        <DialogFooter>
                        <Button type="submit">Send Invite</Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
      </div>

      {members.length === 0 ? (
        <EmptyState
            icon={UserPlus}
            title="No team members yet"
            description="Invite your colleagues to collaborate."
            action={{
                label: "Invite Member",
                onClick: () => setIsDialogOpen(true)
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
              {members.map((member, index) => (
                <TableRow key={`${member.id}-${index}`}>
                  <TableCell className="font-medium">{member.full_name}</TableCell>
                  <TableCell>{member.email}</TableCell>
                  <TableCell className="capitalize">{member.role}</TableCell>
                  <TableCell className="text-right">
                    {currentUser.role === 'admin' && (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <span className="sr-only">Open menu</span>
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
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
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {currentUser.role === 'admin' && invitations.length > 0 && (
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Pending Invitations</CardTitle>
            <CardDescription>
              These users have been invited to your organization but have not yet accepted.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {invitations.map((invitation) => (
                <div key={invitation.id} className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{invitation.email}</p>
                    <p className="text-sm text-muted-foreground">
                      Expires on: {new Date(invitation.expires_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleResendInvite(invitation.id)}
                    >
                      Resend Invite
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleCancelInvite(invitation.id)}
                    >
                      Cancel Invite
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <AlertDialog open={isRemoveAlertOpen} onOpenChange={setIsRemoveAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently remove {memberToRemove?.full_name} from the organization.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleRemoveMember}>Continue</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
