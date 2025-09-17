"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { SecureAvatar } from '@/components/ui/SecureAvatar';
import { toast } from 'sonner';
import { Loader2, Camera } from 'lucide-react';
import useUserStore from '@/lib/stores/useUserStore';
import { auth } from '@/lib/firebase';
import { signOut } from "firebase/auth";
import { clearAvatarCache } from '@/components/ui/SecureAvatar';

export default function OnboardingPage() {
  const { user, isLoading, fetchUser } = useUserStore();
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      // You might want to clear user data from your store as well
      useUserStore.setState({ user: null });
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
    }
  }, [user, isLoading, router]);

  // Cleanup preview URL when component unmounts
  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error("File size must be less than 5MB");
        return;
      }

      // Validate file type
      if (!file.type.startsWith('image/')) {
        toast.error("Please select a valid image file");
        return;
      }

      setSelectedFile(file);

      // Create a preview URL
      const objectUrl = URL.createObjectURL(file);
      setPreviewUrl(objectUrl);
    }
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

      if (!presignedUrlResponse.ok) {
        throw new Error('Failed to get upload URL');
      }

      const { url, key } = await presignedUrlResponse.json();

      const uploadResponse = await fetch(url, {
        method: 'PUT',
        body: selectedFile,
        headers: { 'Content-Type': selectedFile.type },
      });

      if (!uploadResponse.ok) {
        throw new Error('Failed to upload image');
      }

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

    // Custom validation - don't rely on browser defaults
    if (!fullName.trim()) {
        toast.error("Please enter your full name to continue.");
        return;
    }
    
    setIsSubmitting(true);
    try {
      let uploadedPhotoKey = null;
      if (selectedFile) {
        // Note: handleUpload is already an async function that uploads to S3
        // and returns the key. It should not contain other business logic.
        uploadedPhotoKey = await handleUpload();
      }

      const token = await auth.currentUser.getIdToken();
      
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

      if (!response.ok) {
        throw new Error(updatedUserProfile.message || 'Failed to complete onboarding.');
      }
      
      useUserStore.setState({ user: updatedUserProfile });
      clearAvatarCache(); // Ensure the new avatar is fetched next time it's needed
      router.push('/dashboard'); // Redirect on success
    } catch (error) {
        console.error("Onboarding failed:", error);
        toast.error(error.message || "Failed to complete onboarding. Please try again.");
        setIsSubmitting(false); // Only set to false on error
    }
  };

  if (isLoading || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="flex flex-col items-center space-y-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading your profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4 py-8 sm:px-6 lg:px-8">
      <div className="absolute top-4 right-4 z-10">
        <Button
          variant="outline"
          onClick={handleSignOut}
          className="border-muted-foreground/20 text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          Sign Out
        </Button>
      </div>
      {isSubmitting && (
        <div className="absolute inset-0 bg-background/80 backdrop-blur-sm z-50 flex flex-col items-center justify-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
          <p className="mt-4 text-lg">Saving your details...</p>
        </div>
      )}
      <Card className="w-full max-w-lg bg-card border border-border shadow-lg">
        <CardHeader className="text-center p-8">
          <CardTitle className="text-3xl font-bold text-foreground">Welcome!</CardTitle>
          <CardDescription className="text-lg text-muted-foreground pt-2">
            Let's get you set up.
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit} noValidate>
          <CardContent className="space-y-6 p-8">
            <div className="space-y-4 text-center">
              <Label htmlFor="picture" className="text-lg font-medium text-foreground">Profile Picture</Label>
              <div className="relative w-32 h-32 mx-auto">
                <SecureAvatar
                  avatarKey={previewUrl || user?.profile_url}
                  fallbackText={fullName}
                  className="w-32 h-32 text-4xl border-4 border-primary/20"
                />
                <label
                  htmlFor="picture"
                  className="absolute bottom-0 right-0 flex items-center justify-center w-10 h-10 bg-primary text-primary-foreground rounded-full cursor-pointer hover:bg-primary/90 transition-colors shadow-lg"
                >
                  <Camera className="w-5 h-5" />
                  <input id="picture" type="file" accept="image/*" onChange={handleFileChange} className="sr-only" />
                </label>
              </div>
              {selectedFile && (
                <p className="text-sm text-primary font-medium">{selectedFile.name}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="fullName" className="text-lg font-medium text-foreground">
                Full Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="fullName"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className={`h-12 text-lg border-2 focus:ring-primary/20 ${
                  fullName.trim() === '' && isSubmitting
                    ? 'border-destructive focus:border-destructive'
                    : 'border-border focus:border-primary'
                }`}
                placeholder="Enter your full name"
                aria-describedby="fullName-error"
                aria-invalid={fullName.trim() === '' && isSubmitting}
              />
              {fullName.trim() === '' && isSubmitting && (
                <p id="fullName-error" className="text-sm text-destructive font-medium" role="alert">
                  Please enter your full name to continue
                </p>
              )}
            </div>
          </CardContent>
          <CardFooter className="p-8">
            <Button
              type="submit"
              className="w-full h-12 text-lg bg-primary hover:bg-primary/90 text-primary-foreground font-semibold shadow-lg hover:shadow-xl transition-all duration-200"
              disabled={isSubmitting || isUploading}
            >
              {(isSubmitting || isUploading) && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isSubmitting ? 'Setting up your profile...' : 'Complete Setup'}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}