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
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import useUserStore from '@/lib/stores/useUserStore';

export default function OrganizationPage() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [inviteStatus, setInviteStatus] = useState({ error: '', success: '' });
  const currentUser = useUserStore(state => state.user);

  useEffect(() => {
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

    fetchMembers();
  }, []);
  
  const handleInvite = async (e) => {
    e.preventDefault();
    setInviteStatus({ error: '', success: '' });

    try {
        const user = auth.currentUser;
        if (!user) {
            throw new Error('You must be logged in to send invites.');
        }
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

        if (!response.ok) {
            throw new Error(data.message || 'Failed to send invite.');
        }

        setInviteStatus({ success: data.message });
        setTimeout(() => {
            setIsDialogOpen(false);
            setInviteEmail('');
            setInviteStatus({ error: '', success: '' });
        }, 2000);

    } catch (err) {
        setInviteStatus({ error: err.message });
    }
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div className="text-red-500">Error: {error}</div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">Team Members</h1>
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
                {inviteStatus.error && <p className="text-red-500 text-sm">{inviteStatus.error}</p>}
                {inviteStatus.success && <p className="text-green-500 text-sm">{inviteStatus.success}</p>}
                <DialogFooter>
                <Button type="submit">Send Invite</Button>
                </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Full Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Role</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {members.map((member, index) => (
              <TableRow key={index}>
                <TableCell className="font-medium">{member.full_name}</TableCell>
                <TableCell>{member.email}</TableCell>
                <TableCell className="capitalize">{member.role}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
