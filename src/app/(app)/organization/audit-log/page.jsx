"use client";

import { useState, useEffect } from 'react';
import { useUserStore } from '@/lib/stores/useUserStore';
import { auth } from '@/lib/firebase';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { FileClock } from 'lucide-react';

function AuditLogSkeleton() {
  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead><Skeleton className="h-5 w-32" /></TableHead>
            <TableHead><Skeleton className="h-5 w-48" /></TableHead>
            <TableHead><Skeleton className="h-5 w-64" /></TableHead>
            <TableHead><Skeleton className="h-5 w-24" /></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {[...Array(5)].map((_, i) => (
            <TableRow key={i}>
              <TableCell><Skeleton className="h-5 w-32" /></TableCell>
              <TableCell><Skeleton className="h-5 w-48" /></TableCell>
              <TableCell><Skeleton className="h-5 w-64" /></TableCell>
              <TableCell><Skeleton className="h-5 w-24" /></TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

export default function AuditLogPage() {
  const user = useUserStore((state) => state.user);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLogs = async () => {
      if (user?.role !== 'admin') {
        setLoading(false);
        return;
      }
      try {
        const token = await auth.currentUser.getIdToken();
        const response = await fetch('/api/organization/audit-log', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!response.ok) {
          throw new Error('Failed to fetch audit logs');
        }
        const data = await response.json();
        setLogs(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchLogs();
  }, [user]);

  if (loading) {
    return <AuditLogSkeleton />;
  }
  
  if (user?.role !== 'admin') {
      return (
          <div>
              <h1 className="text-2xl font-bold mb-4">Access Denied</h1>
              <p>You do not have permission to view this page.</p>
          </div>
      );
  }

  const formatAction = (action) => {
    return action.split('.').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  };

  const renderDetails = (details) => {
    return Object.entries(details).map(([key, value]) => `${key}: ${value}`).join(', ');
  };
  
  return (
    <div>
        <h1 className="text-3xl font-bold mb-2">Audit Log</h1>
        <p className="text-muted-foreground mb-6">
            A log of all significant actions taken within your organization.
        </p>
        {logs.length === 0 ? (
            <EmptyState
                icon={FileClock}
                title="No audit log entries yet"
                description="All significant actions will be recorded here."
            />
        ) : (
            <div className="rounded-md border">
            <Table>
                <TableHeader>
                <TableRow>
                    <TableHead>Actor</TableHead>
                    <TableHead>Action</TableHead>
                    <TableHead>Details</TableHead>
                    <TableHead>Date</TableHead>
                </TableRow>
                </TableHeader>
                <TableBody>
                {logs.map((log) => (
                    <TableRow key={log.id}>
                    <TableCell>{log.actor_email}</TableCell>
                    <TableCell><Badge variant="secondary">{formatAction(log.action)}</Badge></TableCell>
                    <TableCell>{renderDetails(log.details)}</TableCell>
                    <TableCell>{new Date(log.created_at).toLocaleString()}</TableCell>
                    </TableRow>
                ))}
                </TableBody>
            </Table>
            </div>
        )}
    </div>
  );
}
