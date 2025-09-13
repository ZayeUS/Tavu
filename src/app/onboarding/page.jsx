"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { SecureAvatar } from '@/components/ui/SecureAvatar';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import { useUser } from '@/lib/hooks/useUser';
import { auth } from '@/lib/firebase';

export default function OnboardingPage() {
  const { user, mutate, isLoading } = useUser();
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      if (user.onboarding_completed) {
        router.replace('/dashboard');
      }
      setFullName(user.full_name || '');
    }
  }, [user, router]);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return null;

    setIsUploading(true);
    let uploadedKey = null;
    const promise = async () => {
      try {
        const token = await auth.currentUser.getIdToken();
        const presignedUrlResponse = await fetch('/api/profile/upload-url', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
          body: JSON.stringify({ fileType: selectedFile.type }),
        });
        if (!presignedUrlResponse.ok) throw new Error('Failed to get presigned URL.');
        
        const { url, key } = await presignedUrlResponse.json();
        
        const uploadResponse = await fetch(url, {
          method: 'PUT',
          body: selectedFile,
          headers: { 'Content-Type': selectedFile.type },
        });
        if (!uploadResponse.ok) throw new Error('Failed to upload file.');

        uploadedKey = key;
        mutate({ ...user, profile_url: uploadedKey }, false);
      } catch (error) {
        throw error;
      }
    };
    
    toast.promise(promise(), {
        loading: 'Uploading image...',
        success: 'Image uploaded!',
        error: (err) => err.message,
        finally: () => setIsUploading(false)
    });

    await promise();
    return uploadedKey;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    const promise = async () => {
        let uploadedPhotoKey = null;
        if (selectedFile) {
            uploadedPhotoKey = await handleUpload();
        }

        const token = await auth.currentUser.getIdToken();

        // Update name
        if (fullName !== user.full_name) {
            await fetch('/api/profile/update-name', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ fullName }),
            });
        }

        // Update photo if uploaded
        if (uploadedPhotoKey) {
            await fetch('/api/profile/update-photo', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ key: uploadedPhotoKey }),
            });
        }
        
        // Complete onboarding
        await fetch('/api/user/complete-onboarding', {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` },
        });
        
        await mutate(); // Re-fetch user data
    };

    toast.promise(promise(), {
        loading: 'Completing setup...',
        success: 'Onboarding complete! Redirecting...',
        error: 'Failed to complete onboarding.',
        finally: () => {
            setIsSubmitting(false);
            router.push('/dashboard');
        }
    });
  };

  if (isLoading || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Welcome! Let's get you set up.</CardTitle>
          <CardDescription>Confirm your details to continue to your dashboard.</CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="fullName">Full Name</Label>
              <Input id="fullName" value={fullName} onChange={(e) => setFullName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Profile Picture</Label>
              <div className="flex items-center gap-4">
                <SecureAvatar avatarKey={user?.profile_url} fallbackText={fullName} className="h-20 w-20" />
                <div className="flex-1 space-y-2">
                    <Input id="picture" type="file" accept="image/*" onChange={handleFileChange} />
                    <p className="text-sm text-muted-foreground">
                        {selectedFile ? selectedFile.name : "Select a file to upload."}
                    </p>
                </div>
              </div>
            </div>
          </CardContent>
          <CardFooter>
            <Button type="submit" className="w-full" disabled={isSubmitting || isUploading}>
              {(isSubmitting || isUploading) && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Complete Setup
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
