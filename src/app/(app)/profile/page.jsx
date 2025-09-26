"use client";

import { useState, useEffect } from 'react';
import { useTheme } from 'next-themes';
import { motion } from 'framer-motion';
import { Sun, Moon, Loader2, AtSign, Eye, EyeOff, Check, X, Copy, Code, Globe } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { SecureAvatar } from '@/components/ui/SecureAvatar';
import { Button } from '@/components/ui/button';
// Removed Card imports - using floating design instead
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { auth } from '@/lib/firebase';
import { clearAvatarCache } from '@/components/ui/SecureAvatar';
import useUserStore from '@/lib/stores/useUserStore';

export default function ProfilePage() {
  const user = useUserStore(state => state.user);
  const isLoading = useUserStore(state => state.isLoading);
  const fetchUser = useUserStore(state => state.fetchUser);
  const { theme, setTheme } = useTheme();

  // Profile state
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [isDiscoverable, setIsDiscoverable] = useState(false);
  const [isSavingName, setIsSavingName] = useState(false);
  const [isSavingUsername, setIsSavingUsername] = useState(false);
  const [isSavingDiscoverability, setIsSavingDiscoverability] = useState(false);
  const [isEditingUsername, setIsEditingUsername] = useState(false);
  const [usernameAvailability, setUsernameAvailability] = useState(null);
  const [isCheckingUsername, setIsCheckingUsername] = useState(false);

  // Password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [isSavingPassword, setIsSavingPassword] = useState(false);

  // Profile picture state
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isUploading, setIsUploading] = useState(false);

  // SDK state
  const [sdkToken, setSdkToken] = useState('');
  const [isLoadingToken, setIsLoadingToken] = useState(false);
  const [tokenError, setTokenError] = useState(null);

  useEffect(() => {
    if (user) {
      setFullName(user.full_name || '');
      setUsername(user.username || '');
      setIsDiscoverable(user.is_discoverable || false);
    }
  }, [user]);

  // Fetch SDK token when component mounts
  useEffect(() => {
    if (user) {
      fetchSdkToken();
    }
  }, [user]);

  // Cleanup preview URL on unmount or when upload completes
  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      setSelectedFile(file);

      // Create a preview URL
      const objectUrl = URL.createObjectURL(file);
      setPreviewUrl(objectUrl);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setIsUploading(true);
    const promise = async () => {
      let uploadedKey;
      try {
        const token = await auth.currentUser.getIdToken();

        // 1. Get presigned URL
        const presignedUrlResponse = await fetch('/api/profile/upload-url', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
          body: JSON.stringify({ fileType: selectedFile.type })
        });
        if (!presignedUrlResponse.ok) throw new Error('Failed to get presigned URL.');

        const { url, key } = await presignedUrlResponse.json();
        uploadedKey = key;

        // 2. Upload file to S3
        const uploadResponse = await fetch(url, {
          method: 'PUT',
          body: selectedFile,
          headers: { 'Content-Type': selectedFile.type }
        });
        if (!uploadResponse.ok) throw new Error('Failed to upload file to S3.');

        // 3. Update user's profile_url in database
        const updatePhotoResponse = await fetch('/api/profile/update-photo', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify({ key: uploadedKey }),
        });
        if (!updatePhotoResponse.ok) throw new Error('Failed to update profile photo.');

        // Update local state instead of refetching (prevents page refresh)
        useUserStore.setState({ user: { ...user, profile_url: uploadedKey } });

        // Clear cache and reset state
        clearAvatarCache();
        setSelectedFile(null);
        setPreviewUrl(null);
      } catch (error) {
        throw error;
      }
    };

    toast.promise(promise(), {
        loading: 'Uploading image...',
        success: 'Image uploaded and profile updated!',
        error: (err) => err.message,
        finally: () => setIsUploading(false)
    });
  };

  const handleNameSave = async (e) => {
    e.preventDefault();
    setIsSavingName(true);

    const originalName = user.full_name;
    // Optimistic UI update
    useUserStore.setState({ user: { ...user, full_name: fullName } });

    const promise = async () => {
      try {
        const token = await auth.currentUser.getIdToken();
        const response = await fetch('/api/profile/update-name', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ fullName })
        });
        if (!response.ok) {
            const data = await response.json();
            throw new Error(data.message || 'Failed to update name.');
        }
        // Don't refetch user data - optimistic update is sufficient
      } catch (error) {
        // Rollback optimistic update on error
        useUserStore.setState({ user: { ...user, full_name: originalName } });
        throw error;
      }
    };

    toast.promise(promise(), {
        loading: 'Saving changes...',
        success: 'Profile saved successfully!',
        error: (err) => err.message,
        finally: () => setIsSavingName(false)
    });
  };

  const checkUsernameAvailability = async (usernameToCheck) => {
    if (!usernameToCheck || usernameToCheck === user.username) {
      setUsernameAvailability(null);
      return;
    }

    setIsCheckingUsername(true);
    try {
      const token = await auth.currentUser.getIdToken();
      const response = await fetch('/api/profile/check-username', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ username: usernameToCheck })
      });

      const data = await response.json();
      setUsernameAvailability(data.available);
    } catch (error) {
      console.error('Error checking username:', error);
      setUsernameAvailability(false);
    } finally {
      setIsCheckingUsername(false);
    }
  };

  const handleUsernameSave = async (e) => {
    e.preventDefault();
    if (!username.trim() || username === user.username) {
      setIsEditingUsername(false);
      return;
    }

    setIsSavingUsername(true);

    const originalUsername = user.username;
    // Optimistic UI update
    useUserStore.setState({ user: { ...user, username: username.trim() } });

    const promise = async () => {
      try {
        const token = await auth.currentUser.getIdToken();
        const response = await fetch('/api/profile/update-username', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ username: username.trim() })
        });
        if (!response.ok) {
            const data = await response.json();
            throw new Error(data.message || 'Failed to update username.');
        }
        const updatedUser = await response.json();
        useUserStore.setState({ user: updatedUser.user });
        setIsEditingUsername(false);
        setUsernameAvailability(null);
      } catch (error) {
        // Rollback optimistic update on error
        useUserStore.setState({ user: { ...user, username: originalUsername } });
        setUsername(originalUsername);
        throw error;
      }
    };

    toast.promise(promise(), {
        loading: 'Updating username...',
        success: 'Username updated successfully!',
        error: (err) => err.message,
        finally: () => setIsSavingUsername(false)
    });
  };

  const handleUsernameCancel = () => {
    setUsername(user.username);
    setIsEditingUsername(false);
    setUsernameAvailability(null);
  };

  const handleDiscoverabilityToggle = async (checked) => {
    setIsDiscoverable(checked);
    setIsSavingDiscoverability(true);

    const originalDiscoverability = user.is_discoverable;
    // Optimistic UI update
    useUserStore.setState({ user: { ...user, is_discoverable: checked } });

    const promise = async () => {
      try {
        const token = await auth.currentUser.getIdToken();
        const response = await fetch('/api/profile/update-discoverability', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ isDiscoverable: checked })
        });
        if (!response.ok) {
            const data = await response.json();
            throw new Error(data.message || 'Failed to update discoverability setting.');
        }
      } catch (error) {
        // Rollback optimistic update on error
        useUserStore.setState({ user: { ...user, is_discoverable: originalDiscoverability } });
        setIsDiscoverable(originalDiscoverability);
        throw error;
      }
    };

    toast.promise(promise(), {
        loading: 'Updating privacy setting...',
        success: checked ? 'You are now discoverable by others!' : 'You are now private.',
        error: (err) => err.message,
        finally: () => setIsSavingDiscoverability(false)
    });
  };
  
  const handlePasswordChange = async (e) => {
      e.preventDefault();
      if(newPassword !== confirmNewPassword) {
          toast.error("New passwords do not match.");
          return;
      }
      setIsSavingPassword(true);

      const promise = async () => {
          const token = await auth.currentUser.getIdToken();
          const response = await fetch('/api/profile/change-password', {
              method: 'POST',
              headers: {
                  'Content-Type': 'application/json',
                  'Authorization': `Bearer ${token}`
              },
              body: JSON.stringify({ currentPassword, newPassword })
          });
          const data = await response.json();
          if(!response.ok) throw new Error(data.message);
          setCurrentPassword('');
          setNewPassword('');
          setConfirmNewPassword('');
      };

      toast.promise(promise(), {
          loading: 'Changing password...',
          success: 'Password changed successfully!',
          error: (err) => err.message,
          finally: () => setIsSavingPassword(false)
      });
  };

  const fetchSdkToken = async () => {
    setIsLoadingToken(true);
    setTokenError(null);
    
    try {
      const token = await auth.currentUser.getIdToken();
      const response = await fetch('/api/sdk/generate-token', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to generate SDK token');
      }
      
      const data = await response.json();
      setSdkToken(data.token);
    } catch (error) {
      console.error('Error fetching SDK token:', error);
      setTokenError(error.message);
    } finally {
      setIsLoadingToken(false);
    }
  };

  const copyToClipboard = async () => {
    const codeSnippet = `<script src="https://cdn.tavu.ai/sdk/v1/tavu.js" defer></script>
<script>
  window.TAVU_CONFIG = {
    token: "${sdkToken}" 
  }
</script>`;
    
    try {
      await navigator.clipboard.writeText(codeSnippet);
      toast.success('Code snippet copied to clipboard!');
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
      toast.error('Failed to copy to clipboard');
    }
  };

  if (isLoading || !user) {
    return (
      <div className="flex items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  const isNameChanged = user ? fullName !== user.full_name : false;
  const isUsernameChanged = user ? username !== user.username : false;

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: 'spring',
        stiffness: 260,
        damping: 20
      }
    },
  };

  return (
    <div className="relative h-full overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 2, ease: "easeOut" }}
          className="absolute inset-0 bg-gradient-radial from-primary/10 via-primary/5 to-transparent"
        />
        
        {/* Floating orbs */}
        <motion.div
          className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/8 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.2, 1],
            rotate: [0, 90, 0],
            x: [0, 30, -10, 0],
            y: [0, -20, 15, 0],
          }}
          transition={{
            duration: 20,
            ease: "easeInOut",
            repeat: Infinity,
          }}
        />
        
        <motion.div
          className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-primary/6 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.15, 1],
            rotate: [0, -60, 0],
            x: [0, -25, 10, 0],
            y: [0, 20, -15, 0],
          }}
          transition={{
            duration: 25,
            ease: "easeInOut",
            repeat: Infinity,
            delay: 3,
          }}
        />
        
        <motion.div
          className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-primary/5 rounded-full blur-2xl"
          animate={{
            scale: [1, 1.1, 1],
            rotate: [0, 120, 0],
            x: [0, 15, -20, 0],
            y: [0, -25, 10, 0],
          }}
          transition={{
            duration: 18,
            ease: "easeInOut",
            repeat: Infinity,
            delay: 5,
          }}
        />
      </div>

      {/* Main Content */}
      <div className="relative z-10 flex h-full p-3 md:p-6 gap-3 md:gap-6">
        {/* Profile Content - Floating Card */}
        <motion.div 
          className="flex-1 transition-all duration-300"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <motion.div 
            className="bg-background/50 backdrop-blur-sm border border-border/50 rounded-xl shadow-lg h-full overflow-y-auto"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
          >
            {/* Header */}
            <div className="p-6 border-b border-border/50">
              <h1 className="text-3xl font-bold tracking-tight">Profile Settings</h1>
              <p className="text-muted-foreground mt-1">Manage your account details and preferences.</p>
            </div>

            {/* Content */}
            <div className="p-6">
              <motion.div 
                className="grid grid-cols-1 lg:grid-cols-2 gap-8"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
              >
                <div className="space-y-8">
                  <motion.div variants={itemVariants}>
                    <div className="space-y-4">
                      <div>
                        <h3 className="text-lg font-semibold">Your Name</h3>
                        <p className="text-sm text-muted-foreground">Update your name and personal details.</p>
                      </div>
                      <form onSubmit={handleNameSave}>
                        <div className="space-y-4">
                          <div className="space-y-2">
                            <Label htmlFor="fullName">Full Name</Label>
                            <Input id="fullName" value={fullName} onChange={(e) => setFullName(e.target.value)} />
                          </div>
                          <div className="flex justify-end">
                            <motion.div
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                            >
                              <Button type="submit" disabled={!isNameChanged || isSavingName}>
                                {isSavingName && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Save Changes
                              </Button>
                            </motion.div>
                          </div>
                        </div>
                      </form>
                    </div>
                  </motion.div>

                  <motion.div variants={itemVariants}>
                    <div className="space-y-4">
                      <div>
                        <h3 className="text-lg font-semibold">Username</h3>
                        <p className="text-sm text-muted-foreground">Your unique identifier on the platform.</p>
                      </div>
                      <form onSubmit={handleUsernameSave}>
                        <div className="space-y-2">
                          <Label htmlFor="username">@username</Label>
                          <div className="flex items-center gap-2">
                            <AtSign className="h-4 w-4 text-muted-foreground" />
                            <Input 
                              id="username" 
                              value={username}
                              onChange={(e) => {
                                const newUsername = e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '');
                                setUsername(newUsername);
                                if (newUsername.length >= 3) {
                                  checkUsernameAvailability(newUsername);
                                } else {
                                  setUsernameAvailability(null);
                                }
                              }}
                              onFocus={() => setIsEditingUsername(true)}
                              disabled={isSavingUsername}
                              className={cn(
                                "transition-colors",
                                isEditingUsername && "border-primary/50"
                              )}
                            />
                            {isEditingUsername && (
                              <div className="flex gap-1">
                                <Button
                                  type="submit"
                                  size="sm"
                                  disabled={!isUsernameChanged || isSavingUsername || usernameAvailability === false || isCheckingUsername}
                                  className="h-8 w-8 p-0"
                                >
                                  {isSavingUsername ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                  ) : (
                                    <Check className="h-4 w-4" />
                                  )}
                                </Button>
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="outline"
                                  onClick={handleUsernameCancel}
                                  disabled={isSavingUsername}
                                  className="h-8 w-8 p-0"
                                >
                                  <X className="h-4 w-4" />
                                </Button>
                              </div>
                            )}
                          </div>
                          {isEditingUsername && (
                            <div className="space-y-1">
                              {isCheckingUsername && (
                                <p className="text-xs text-muted-foreground flex items-center gap-1">
                                  <Loader2 className="h-3 w-3 animate-spin" />
                                  Checking availability...
                                </p>
                              )}
                              {!isCheckingUsername && usernameAvailability === true && (
                                <p className="text-xs text-green-600 flex items-center gap-1">
                                  <Check className="h-3 w-3" />
                                  Username is available
                                </p>
                              )}
                              {!isCheckingUsername && usernameAvailability === false && (
                                <p className="text-xs text-red-600 flex items-center gap-1">
                                  <X className="h-3 w-3" />
                                  Username is already taken
                                </p>
                              )}
                              {username.length > 0 && username.length < 3 && (
                                <p className="text-xs text-muted-foreground">
                                  Username must be at least 3 characters
                                </p>
                              )}
                            </div>
                          )}
                          {!isEditingUsername && (
                            <p className="text-xs text-muted-foreground">
                              Click to edit your username. Only letters, numbers, and underscores allowed.
                            </p>
                          )}
                        </div>
                      </form>
                    </div>
                  </motion.div>

                  <motion.div variants={itemVariants}>
                    <div className="space-y-4">
                      <div>
                        <h3 className="text-lg font-semibold">Privacy Settings</h3>
                        <p className="text-sm text-muted-foreground">Control how others can find you on the platform.</p>
                      </div>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between p-4 border border-border/50 rounded-lg">
                          <div className="flex items-center gap-3">
                            {isDiscoverable ? (
                              <Eye className="h-5 w-5 text-primary" />
                            ) : (
                              <EyeOff className="h-5 w-5 text-muted-foreground" />
                            )}
                            <div>
                              <p className="font-medium">Allow others to find me</p>
                              <p className="text-sm text-muted-foreground">
                                {isDiscoverable 
                                  ? "Others can search for you by name or username" 
                                  : "You will not appear in search results"
                                }
                              </p>
                            </div>
                          </div>
                          <Switch
                            checked={isDiscoverable}
                            onCheckedChange={handleDiscoverabilityToggle}
                            disabled={isSavingDiscoverability}
                          />
                        </div>
                      </div>
                    </div>
                  </motion.div>

                  <motion.div variants={itemVariants}>
                    <div className="space-y-4">
                      <div>
                        <h3 className="text-lg font-semibold">Profile Picture</h3>
                        <p className="text-sm text-muted-foreground">Upload a new profile picture.</p>
                      </div>
                      <div className="flex items-center gap-6">
                        <SecureAvatar
                          key={previewUrl || user?.profile_url || 'default'}
                          avatarKey={previewUrl || user?.profile_url}
                          fallbackText={user?.full_name}
                          className="h-20 w-20"
                        />
                        <div className="flex-1 space-y-2">
                          <Input 
                            id="picture" 
                            type="file" 
                            accept="image/*" 
                            onChange={handleFileChange} 
                            className="file:text-primary file:font-semibold"
                          />
                          <p className="text-sm text-muted-foreground">
                            {selectedFile ? selectedFile.name : "Select a file to upload."}
                          </p>
                        </div>
                      </div>
                      <div className="flex justify-end">
                        <motion.div
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          <Button onClick={handleUpload} disabled={!selectedFile || isUploading}>
                            {isUploading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            {isUploading ? 'Uploading...' : 'Upload Picture'}
                          </Button>
                        </motion.div>
                      </div>
                    </div>
                  </motion.div>
                </div>

                <div className="space-y-8">
                  <motion.div variants={itemVariants}>
                    <div className="space-y-4">
                      <div>
                        <h3 className="text-lg font-semibold">Password</h3>
                        <p className="text-sm text-muted-foreground">Change your password here. A strong password is recommended.</p>
                      </div>
                      <form onSubmit={handlePasswordChange}>
                        <div className="space-y-4">
                          <div className="space-y-2">
                            <Label htmlFor="currentPassword">Current Password</Label>
                            <Input id="currentPassword" type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="newPassword">New Password</Label>
                            <Input id="newPassword" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="confirmNewPassword">Confirm New Password</Label>
                            <Input id="confirmNewPassword" type="password" value={confirmNewPassword} onChange={(e) => setConfirmNewPassword(e.target.value)} />
                          </div>
                          <div className="flex justify-end">
                            <motion.div
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                            >
                              <Button type="submit" disabled={isSavingPassword}>
                                {isSavingPassword && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Change Password
                              </Button>
                            </motion.div>
                          </div>
                        </div>
                      </form>
                    </div>
                  </motion.div>
                  
                  <motion.div variants={itemVariants}>
                    <div className="space-y-4">
                      <div>
                        <h3 className="text-lg font-semibold">Appearance</h3>
                        <p className="text-sm text-muted-foreground">Customize the look and feel of the application.</p>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <motion.div
                          className={cn(
                            "rounded-lg border p-4 cursor-pointer transition-all",
                            theme === 'light' && "border-primary ring-2 ring-primary"
                          )}
                          onClick={() => setTheme('light')}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          <div className="flex items-center justify-center flex-col gap-2">
                            <Sun className="h-8 w-8"/>
                            <span className="font-medium">Light</span>
                          </div>
                        </motion.div>
                        <motion.div
                          className={cn(
                            "rounded-lg border p-4 cursor-pointer transition-all",
                            theme === 'dark' && "border-primary ring-2 ring-primary"
                          )}
                          onClick={() => setTheme('dark')}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          <div className="flex items-center justify-center flex-col gap-2">
                            <Moon className="h-8 w-8"/>
                            <span className="font-medium">Dark</span>
                          </div>
                        </motion.div>
                      </div>
                    </div>
                  </motion.div>

                  {/* SDK Section - Hidden during testing */}
                  {false && (
                    <motion.div variants={itemVariants}>
                      <div className="space-y-4">
                        <div>
                          <h3 className="text-lg font-semibold">Website Translator SDK (Testing)</h3>
                          <p className="text-sm text-muted-foreground">Generate a personalized JavaScript snippet to add translation capabilities to your website.</p>
                        </div>
                        <div className="space-y-4">
                          {isLoadingToken ? (
                            <div className="flex items-center justify-center p-8 border border-border/50 rounded-lg">
                              <Loader2 className="h-6 w-6 animate-spin text-primary mr-2" />
                              <span className="text-muted-foreground">Generating your SDK token...</span>
                            </div>
                          ) : tokenError ? (
                            <div className="p-4 border border-red-200 bg-red-50 dark:bg-red-950 dark:border-red-800 rounded-lg">
                              <p className="text-red-600 dark:text-red-400 text-sm">{tokenError}</p>
                              <Button 
                                onClick={fetchSdkToken} 
                                variant="outline" 
                                size="sm" 
                                className="mt-2"
                              >
                                Try Again
                              </Button>
                            </div>
                          ) : sdkToken ? (
                            <div className="space-y-3">
                              <div className="p-4 border border-green-200 bg-green-50 dark:bg-green-950 dark:border-green-800 rounded-lg">
                                <div className="flex items-center gap-2 mb-2">
                                  <Globe className="h-4 w-4 text-green-600 dark:text-green-400" />
                                  <span className="text-green-600 dark:text-green-400 text-sm font-medium">SDK Token Generated</span>
                                </div>
                                <p className="text-green-600 dark:text-green-400 text-xs">
                                  Your personalized translation token is ready. Copy the code snippet below to your website.
                                </p>
                              </div>
                              <div className="space-y-2">
                                <Label htmlFor="sdk-code">JavaScript Code Snippet</Label>
                                <div className="relative">
                                  <textarea
                                    id="sdk-code"
                                    readOnly
                                    value={`<script src="https://cdn.tavu.ai/sdk/v1/tavu.js" defer></script>
<script>
  window.TAVU_CONFIG = {
    token: "${sdkToken}" 
  }
</script>`}
                                    className="w-full h-32 p-3 text-xs font-mono bg-muted border border-border/50 rounded-lg resize-none"
                                  />
                                  <motion.div
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                  >
                                    <Button
                                      onClick={copyToClipboard}
                                      size="sm"
                                      className="absolute top-2 right-2"
                                    >
                                      <Copy className="h-4 w-4 mr-1" />
                                      Copy
                                    </Button>
                                  </motion.div>
                                </div>
                                <p className="text-xs text-muted-foreground">
                                  Paste this code before the closing &lt;/body&gt; tag on your website to enable translation.
                                </p>
                              </div>
                            </div>
                          ) : (
                            <div className="p-4 border border-border/50 rounded-lg text-center">
                              <Code className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                              <p className="text-muted-foreground text-sm">Click to generate your SDK token</p>
                              <Button 
                                onClick={fetchSdkToken} 
                                className="mt-2"
                              >
                                Generate SDK Token
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
