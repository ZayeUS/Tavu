"use client";

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Loader2, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

function AcceptInviteContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get('token');

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [email, setEmail] = useState('');
  const [organizationName, setOrganizationName] = useState('');
  
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (!token) {
      setError('No invitation token provided. Please use the link from your email.');
      setIsLoading(false);
      return;
    }

    const verifyToken = async () => {
      try {
        const response = await fetch(`/api/invitations/verify?token=${token}`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || 'Failed to verify token.');
        }

        setEmail(data.email);
        setOrganizationName(data.organizationName);
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    verifyToken();
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (password !== confirmPassword) {
      setFormError('Passwords do not match.');
      return;
    }

    try {
        const response = await fetch('/api/invitations/accept', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ token, fullName, password }),
        });

        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.message || 'Failed to accept invitation.');
        }
        
        // Redirect to login or dashboard
        router.push('/auth');

    } catch (err) {
        setFormError(err.message);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center text-center">
        <Loader2 className="h-8 w-8 animate-spin mb-4" />
        <p>Verifying your invitation...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center text-center">
        <AlertCircle className="h-8 w-8 text-red-500 mb-4" />
        <p className="font-semibold">Verification Failed</p>
        <p className="text-red-500">{error}</p>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Join {organizationName}</CardTitle>
          <CardDescription>
            You've been invited to join the {organizationName} workspace. Create an account to accept.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" value={email} disabled />
            </div>
            <div className="space-y-2">
              <Label htmlFor="fullName">
                Full Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="fullName"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="John Doe"
                className={`border-2 focus:ring-primary/20 ${
                  fullName.trim() === '' && formError
                    ? 'border-destructive focus:border-destructive'
                    : 'border-border focus:border-primary'
                }`}
                aria-describedby="fullName-error"
                aria-invalid={fullName.trim() === '' && formError}
              />
              {fullName.trim() === '' && formError && (
                <p id="fullName-error" className="text-sm text-destructive font-medium" role="alert">
                  Please enter your full name
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">
                Password <span className="text-destructive">*</span>
              </Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`border-2 focus:ring-primary/20 ${
                  password.trim() === '' && formError
                    ? 'border-destructive focus:border-destructive'
                    : 'border-border focus:border-primary'
                }`}
                aria-describedby="password-error"
                aria-invalid={password.trim() === '' && formError}
              />
              {password.trim() === '' && formError && (
                <p id="password-error" className="text-sm text-destructive font-medium" role="alert">
                  Please enter a password
                </p>
              )}
            </div>
             <div className="space-y-2">
              <Label htmlFor="confirmPassword">
                Confirm Password <span className="text-destructive">*</span>
              </Label>
              <Input
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className={`border-2 focus:ring-primary/20 ${
                  confirmPassword.trim() === '' && formError
                    ? 'border-destructive focus:border-destructive'
                    : 'border-border focus:border-primary'
                }`}
                aria-describedby="confirmPassword-error"
                aria-invalid={confirmPassword.trim() === '' && formError}
              />
              {confirmPassword.trim() === '' && formError && (
                <p id="confirmPassword-error" className="text-sm text-destructive font-medium" role="alert">
                  Please confirm your password
                </p>
              )}
            </div>
            {formError && <p className="text-red-500 text-sm">{formError}</p>}
            <Button type="submit" className="w-full">Create Account and Join</Button>
          </form>
        </CardContent>
      </Card>
    </motion.div>
  );
}


export default function AcceptInvitePage() {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900 p-4">
        <Suspense fallback={<Loader2 className="h-8 w-8 animate-spin" />}>
          <AcceptInviteContent />
        </Suspense>
      </div>
    );
}
