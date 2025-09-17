"use client";

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SecureAvatar } from '@/components/ui/SecureAvatar';
import { toast } from 'sonner';
import { Loader2, Camera, LogOut } from 'lucide-react';
import useUserStore from '@/lib/stores/useUserStore';
import { auth } from '@/lib/firebase';
import { signOut } from "firebase/auth";
import { clearAvatarCache } from '@/components/ui/SecureAvatar';
import { motion } from 'framer-motion';

export default function OnboardingPage() {
  const { user, isLoading } = useUserStore();
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [organizationName, setOrganizationName] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef(null);

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      useUserStore.setState({ user: null, authReady: false });
      router.push('/auth');
    } catch (error) {
      toast.error("Failed to sign out.");
    }
  };

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace('/auth');
      return;
    }
    if (user) {
      if (user.onboarding_completed) {
        router.replace('/dashboard');
      }
      setFullName(user.full_name || '');
      setOrganizationName(user.organization_name || '');
    }
  }, [user, isLoading, router]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error("File size must be less than 5MB");
      return;
    }
    if (!file.type.startsWith('image/')) {
      toast.error("Please select a valid image file");
      return;
    }

    setSelectedFile(file);
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
  };

  const handleUpload = async () => {
    if (!selectedFile) return null;

    setIsUploading(true);
    try {
      const token = await auth.currentUser.getIdToken();
      const presignedUrlResponse = await fetch('/api/profile/upload-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ fileType: selectedFile.type }),
      });

      if (!presignedUrlResponse.ok) throw new Error('Failed to get upload URL');
      const { url, key } = await presignedUrlResponse.json();

      const uploadResponse = await fetch(url, {
        method: 'PUT',
        body: selectedFile,
        headers: { 'Content-Type': selectedFile.type },
      });

      if (!uploadResponse.ok) throw new Error('Failed to upload image');
      return key;
    } catch (error) {
      console.error('Upload error:', error);
      throw error;
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!fullName.trim()) {
      toast.error("Please enter your full name.");
      return;
    }
    
    setIsSubmitting(true);
    try {
      const uploadedPhotoKey = await handleUpload();
      const token = await auth.currentUser.getIdToken();
      
      // Update organization name if it has been changed
      if (organizationName !== user.organization_name) {
        const orgUpdateResponse = await fetch('/api/organization/update-settings', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify({ newName: organizationName }),
        });
        if (!orgUpdateResponse.ok) {
            const errorData = await orgUpdateResponse.json();
            throw new Error(errorData.message || 'Failed to update organization name.');
        }
      }

      const response = await fetch('/api/user/complete-onboarding', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          fullName,
          profileUrl: uploadedPhotoKey,
        }),
      });

      const updatedUserProfile = await response.json();
      if (!response.ok) throw new Error(updatedUserProfile.message || 'Failed to complete onboarding.');
      
      useUserStore.setState({ user: updatedUserProfile });
      clearAvatarCache();
      router.push('/dashboard');
    } catch (error) {
      toast.error(error.message || "Onboarding failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  const loading = isSubmitting || isUploading;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background p-6">
      <motion.div
        className="w-full max-w-md"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
      >
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold tracking-tight">Welcome to Best Template</h1>
          <p className="text-muted-foreground mt-2 text-lg">Let's set up your profile.</p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-8">
          <div className="flex flex-col items-center space-y-4">
            <div className="relative">
              <SecureAvatar
                avatarKey={previewUrl || user?.profile_url}
                fallbackText={fullName}
                className="w-32 h-32 text-4xl rounded-full border"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="absolute bottom-1 right-1 flex items-center justify-center w-9 h-9 bg-primary text-primary-foreground rounded-full cursor-pointer hover:bg-primary/90 transition-colors"
              >
                <Camera className="w-5 h-5" />
              </button>
              <input ref={fileInputRef} id="picture" type="file" accept="image/*" onChange={handleFileChange} className="sr-only" />
            </div>
            <span className="text-sm text-muted-foreground">Upload a profile picture (optional)</span>
          </div>
          
          <div className="space-y-2">
            <label htmlFor="fullName" className="font-medium">
              Full Name <span className="text-destructive">*</span>
            </label>
            <Input
              id="fullName"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="h-12 text-base rounded-lg"
              placeholder="e.g., Jane Doe"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="organizationName" className="font-medium">
              Organization Name <span className="text-destructive">*</span>
            </label>
            <Input
              id="organizationName"
              value={organizationName}
              onChange={(e) => setOrganizationName(e.target.value)}
              className="h-12 text-base rounded-lg"
              placeholder="e.g., Acme Inc."
            />
          </div>

          <Button
            type="submit"
            className="w-full h-12 text-base font-medium rounded-lg"
            disabled={loading}
          >
            {loading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : 'Continue'}
          </Button>
        </form>
      </motion.div>
      <div className="absolute top-6 right-6">
        <Button variant="ghost" onClick={handleSignOut}>
          <LogOut className="mr-2 h-4 w-4" /> Sign Out
        </Button>
      </div>
    </div>
  );
}