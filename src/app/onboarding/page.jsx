"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { SecureAvatar } from '@/components/ui/SecureAvatar';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import useUserStore from '@/lib/stores/useUserStore';
import { auth } from '@/lib/firebase';
import { clearAvatarCache } from '@/components/ui/SecureAvatar';

export default function OnboardingPage() {
  const { user, isLoading, fetchUser } = useUserStore();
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
        // Optimistically update the user store
        useUserStore.setState({ user: { ...user, profile_url: uploadedKey }});
      } catch (error) {
        throw error;
      }
    };
    
    // We are not using toast.promise here anymore as per previous request
    await promise();
    return uploadedKey;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Ensure full name is not empty
    if (!fullName.trim()) {
        toast.error("Full name cannot be empty.");
        setIsSubmitting(false);
        return;
    }
    
    try {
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
        
        await fetchUser(auth.currentUser.uid); // Re-fetch user data
        clearAvatarCache(); // Ensure the new avatar is fetched next time it's needed
        router.push('/dashboard'); // Redirect on success
    } catch (error) {
        console.error("Onboarding failed:", error);
        toast.error("Failed to complete onboarding. Please try again.");
        setIsSubmitting(false); // Only set to false on error
    }
  };

  if (isLoading || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 relative">
      <AnimatePresence>
        {isSubmitting && (
          <motion.div
            className="absolute inset-0 bg-background/80 backdrop-blur-sm z-50 flex flex-col items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
            <p className="mt-4 text-lg">Saving your details...</p>
          </motion.div>
        )}
      </AnimatePresence>
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Welcome! Let's get you set up.</CardTitle>
          <CardDescription>Confirm your details to continue to your dashboard.</CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="fullName">Full Name</Label>
              <Input id="fullName" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label>Profile Picture (Optional)</Label>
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
