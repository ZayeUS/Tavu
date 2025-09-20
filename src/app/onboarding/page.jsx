"use client";

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SecureAvatar } from '@/components/ui/SecureAvatar';
import { Loading } from '@/components/ui/Loading';
import { toast } from 'sonner';
import { Loader2, Camera, LogOut, CheckCircle, User, Building, Globe } from 'lucide-react';
import useUserStore from '@/lib/stores/useUserStore';
import { auth } from '@/lib/firebase';
import { signOut } from "firebase/auth";
import { clearAvatarCache } from '@/components/ui/SecureAvatar';
import { motion, AnimatePresence, MotionConfig } from 'framer-motion';
import { cn } from '@/lib/utils';
import { LANGUAGES, codeToLocale, localeToCode } from '@/lib/languages';


export default function OnboardingPage() {
  const { user, isLoading } = useUserStore();
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [organizationName, setOrganizationName] = useState('');
  const [preferredLanguage, setPreferredLanguage] = useState('en');
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);
  const fileInputRef = useRef(null);

  // Use shared language configuration
  const languages = LANGUAGES;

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
      setUsername(user.username || '');
      setOrganizationName(user.organization_name || '');
      setPreferredLanguage(localeToCode(user.preferred_language) || 'en');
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
    
    if (!username.trim()) {
      toast.error("Please enter a username.");
      return;
    }
    
    // Validate username format
    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
      toast.error("Username can only contain letters, numbers, and underscores.");
      return;
    }
    
    if (username.length < 3 || username.length > 20) {
      toast.error("Username must be between 3 and 20 characters.");
      return;
    }
    
    // Validate business name for business accounts
    if (user?.organization_type === 'business' && !organizationName.trim()) {
      toast.error("Please enter your business name.");
      return;
    }
    
    setIsSubmitting(true);
    try {
      const uploadedPhotoKey = await handleUpload();
      const token = await auth.currentUser.getIdToken();
      
      // Update organization name if it has been changed
      if (organizationName !== user.organization_name) {
        const orgUpdateResponse = await fetch('/api/workspace/update-settings', {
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
          username: username.trim(),
          profileUrl: uploadedPhotoKey,
          preferredLanguage: codeToLocale(preferredLanguage),
        }),
      });

      const updatedUserProfile = await response.json();
      if (!response.ok) throw new Error(updatedUserProfile.message || 'Failed to complete onboarding.');
      
      useUserStore.setState({ user: updatedUserProfile });
      clearAvatarCache();
      setIsCompleting(true);
      
      // Add a small delay to show the success state before redirecting
      setTimeout(() => {
        router.push('/dashboard');
      }, 1000);
    } catch (error) {
      toast.error(error.message || "Onboarding failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <Loading text="Loading..." size="large" />
      </div>
    );
  }

  // Show success screen when completing onboarding
  if (isCompleting) {
    return (
      <MotionConfig reducedMotion="user">
        <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-background via-background to-muted/20 p-6 relative overflow-hidden">
          {/* Beautiful soft glow background */}
          <div className="absolute inset-0 overflow-hidden">
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 2, ease: "easeOut" }}
              className="absolute inset-0 bg-gradient-radial from-primary/20 via-primary/10 to-transparent"
            />
            <motion.div
              initial={{ opacity: 0, scale: 1.2 }}
              animate={{ 
                opacity: [0, 1, 0.8, 1],
                scale: [1.2, 1, 1.1, 1]
              }}
              transition={{ 
                duration: 4, 
                ease: "easeInOut", 
                delay: 0.3,
                repeat: Infinity,
                repeatType: "reverse"
              }}
              className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/15 rounded-full blur-3xl"
            />
            <motion.div
              initial={{ opacity: 0, scale: 1.2 }}
              animate={{ 
                opacity: [0, 1, 0.6, 1],
                scale: [1.2, 1, 1.15, 1]
              }}
              transition={{ 
                duration: 5, 
                ease: "easeInOut", 
                delay: 0.6,
                repeat: Infinity,
                repeatType: "reverse"
              }}
              className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-primary/10 rounded-full blur-3xl"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ 
                opacity: [0, 1, 0.7, 1],
                scale: [0.8, 1, 1.05, 1]
              }}
              transition={{ 
                duration: 3.5, 
                ease: "easeInOut", 
                delay: 0.9,
                repeat: Infinity,
                repeatType: "reverse"
              }}
              className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-primary/8 rounded-full blur-2xl"
            />
          </div>

          <motion.div
            className="w-full max-w-md relative z-10 text-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          >
            <motion.div 
              className="bg-card/95 backdrop-blur-sm border border-border/50 rounded-3xl shadow-2xl shadow-primary/10 p-8"
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 400, damping: 25 }}
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: 'spring', stiffness: 260, damping: 20 }}
                className="mb-6"
              >
                <svg className="h-16 w-16 text-primary mx-auto" viewBox="0 0 24 24" fill="none">
                  <motion.path
                    d="M22 11.08V12a10 10 0 1 1-5.93-9.14"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.5, ease: "easeOut", delay: 0.4 }}
                  />
                  <motion.path
                    d="M22 4L12 14.01l-3-3"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ duration: 0.3, ease: "easeOut", delay: 0.9 }}
                  />
                </svg>
              </motion.div>
              <motion.h1 
                className="text-3xl font-bold tracking-tight bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text text-transparent mb-3"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                Welcome aboard!
              </motion.h1>
              <motion.p 
                className="text-muted-foreground text-lg mb-6"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                Your profile has been set up successfully. Redirecting you to your dashboard...
              </motion.p>
              <motion.div
                className="flex justify-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
              >
                <Loading text="Redirecting..." size="default" />
              </motion.div>
            </motion.div>
          </motion.div>
        </div>
      </MotionConfig>
    );
  }

  const loading = isSubmitting || isUploading;

  // Animation variants
  const containerVariants = {
    initial: { opacity: 0 },
    animate: {
      opacity: 1,
      transition: {
        when: "beforeChildren",
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    initial: { opacity: 0, y: 20 },
    animate: {
      opacity: 1,
      y: 0,
      transition: {
        type: "spring",
        stiffness: 500,
        damping: 30,
        mass: 0.6,
      },
    },
  };

  const inputVariants = {
    initial: { opacity: 0, y: 20, scale: 0.98 },
    animate: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        type: "spring",
        stiffness: 500,
        damping: 30,
        mass: 0.6,
      },
    },
    hover: {
      scale: 1.02,
      transition: { 
        type: "spring",
        stiffness: 500,
        damping: 30,
      },
    },
    focus: {
      scale: 1.02,
      boxShadow: "0 0 0 3px rgba(59, 130, 246, 0.1)",
      transition: { 
        type: "spring",
        stiffness: 500,
        damping: 30,
      },
    },
  };

  const buttonVariants = {
    initial: { opacity: 0, y: 20, scale: 0.95 },
    animate: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        type: "spring",
        stiffness: 500,
        damping: 30,
        mass: 0.6,
      },
    },
    hover: {
      scale: 1.02,
      y: -2,
      transition: { 
        type: "spring",
        stiffness: 500,
        damping: 30,
      },
    },
    tap: {
      scale: 0.98,
      transition: { 
        type: "spring",
        stiffness: 600,
        damping: 30,
      },
    },
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-background via-background to-muted/20 p-6 relative overflow-hidden">
        {/* Beautiful soft glow background */}
        <div className="absolute inset-0 overflow-hidden">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 2, ease: "easeOut" }}
            className="absolute inset-0 bg-gradient-radial from-primary/20 via-primary/10 to-transparent"
          />
          <motion.div
            initial={{ opacity: 0, scale: 1.2 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 2.5, ease: "easeOut", delay: 0.3 }}
            className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/15 rounded-full blur-3xl"
          />
          <motion.div
            initial={{ opacity: 0, scale: 1.2 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 2.5, ease: "easeOut", delay: 0.6 }}
            className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-primary/10 rounded-full blur-3xl"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 2, ease: "easeOut", delay: 0.9 }}
            className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-primary/8 rounded-full blur-2xl"
          />
        </div>

        {/* Sign Out Button */}
        <motion.div 
          className="absolute top-6 right-6 z-50"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: "spring", stiffness: 400, damping: 17 }}
          >
            <Button 
              variant="ghost" 
              onClick={handleSignOut}
              className="backdrop-blur-sm bg-background/80 border border-border/50 hover:bg-background/90"
            >
              <LogOut className="mr-2 h-4 w-4" /> Sign Out
            </Button>
          </motion.div>
        </motion.div>

        <motion.div
          className="w-full max-w-md relative z-10 -mt-8"
          variants={containerVariants}
          initial="initial"
          animate="animate"
        >
          <motion.div 
            className="bg-card/95 backdrop-blur-sm border border-border/50 rounded-3xl shadow-2xl shadow-primary/10 p-6"
            variants={itemVariants}
            whileHover={{ 
              y: -5,
              transition: { type: "spring", stiffness: 400, damping: 17 }
            }}
          >
            <motion.div className="text-center mb-6" variants={itemVariants}>
              <motion.h1 
                className="text-4xl font-bold tracking-tight bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text text-transparent mb-3"
                variants={itemVariants}
              >
                Welcome to Tavu AI
              </motion.h1>
              <motion.p 
                className="text-muted-foreground text-lg"
                variants={itemVariants}
              >
                Let's set up your profile.
              </motion.p>
            </motion.div>

            <motion.form 
              onSubmit={handleSubmit} 
              noValidate 
              className="space-y-6"
              variants={containerVariants}
              initial="initial"
              animate="animate"
            >
              {/* Avatar Section */}
              <motion.div 
                className="flex flex-col items-center space-y-4"
                variants={itemVariants}
              >
                <motion.div 
                  className="relative"
                  whileHover={{ scale: 1.05 }}
                  transition={{ type: "spring", stiffness: 400, damping: 17 }}
                >
                  <motion.div
                    whileHover={{ 
                      boxShadow: "0 0 0 4px rgba(59, 130, 246, 0.1)",
                      transition: { type: "spring", stiffness: 400, damping: 17 }
                    }}
                  >
                    <SecureAvatar
                      avatarKey={previewUrl || user?.profile_url}
                      fallbackText={fullName}
                      className="w-32 h-32 text-4xl rounded-full border-2 border-border/50 shadow-lg"
                    />
                  </motion.div>
                  <motion.button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute bottom-1 right-1 flex items-center justify-center w-10 h-10 bg-primary text-primary-foreground rounded-full cursor-pointer shadow-lg"
                    whileHover={{ 
                      scale: 1.1,
                      boxShadow: "0 4px 12px rgba(59, 130, 246, 0.3)",
                      transition: { type: "spring", stiffness: 400, damping: 17 }
                    }}
                    whileTap={{ scale: 0.9 }}
                    transition={{ type: "spring", stiffness: 400, damping: 17 }}
                  >
                    <Camera className="w-5 h-5" />
                  </motion.button>
                  <input ref={fileInputRef} id="picture" type="file" accept="image/*" onChange={handleFileChange} className="sr-only" />
                </motion.div>
                <motion.span 
                  className="text-sm text-muted-foreground"
                  variants={itemVariants}
                >
                  Upload a profile picture (optional)
                </motion.span>
              </motion.div>
              
              {/* Full Name Input */}
              <motion.div 
                className="space-y-3"
                variants={inputVariants}
                whileHover="hover"
                whileFocus="focus"
              >
                <motion.label 
                  htmlFor="fullName" 
                  className="font-medium flex items-center gap-2"
                  variants={itemVariants}
                >
                  <User className="w-4 h-4" />
                  Full Name <span className="text-destructive">*</span>
                </motion.label>
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  whileFocus={{ scale: 1.02 }}
                  transition={{ type: "spring", stiffness: 400, damping: 17 }}
                >
                  <Input
                    id="fullName"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="h-12 text-base rounded-xl border-border/50 bg-background/50 backdrop-blur-sm transition-all duration-200 focus:border-primary/50 focus:ring-2 focus:ring-primary/20"
                    placeholder="e.g., Jane Doe"
                  />
                </motion.div>
              </motion.div>

              {/* Username Input */}
              <motion.div 
                className="space-y-3"
                variants={inputVariants}
                whileHover="hover"
                whileFocus="focus"
              >
                <motion.label 
                  htmlFor="username" 
                  className="font-medium flex items-center gap-2"
                  variants={itemVariants}
                >
                  <User className="w-4 h-4" />
                  Username <span className="text-destructive">*</span>
                </motion.label>
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  whileFocus={{ scale: 1.02 }}
                  transition={{ type: "spring", stiffness: 400, damping: 17 }}
                >
                  <Input
                    id="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                    className="h-12 text-base rounded-xl border-border/50 bg-background/50 backdrop-blur-sm transition-all duration-200 focus:border-primary/50 focus:ring-2 focus:ring-primary/20"
                    placeholder="e.g., janedoe123"
                  />
                </motion.div>
                <motion.p 
                  className="text-xs text-muted-foreground"
                  variants={itemVariants}
                >
                  This will be your unique @username. Only letters, numbers, and underscores allowed.
                </motion.p>
              </motion.div>

              {/* Preferred Language Selection */}
              <motion.div 
                className="space-y-3"
                variants={inputVariants}
                whileHover="hover"
                whileFocus="focus"
              >
                <motion.label 
                  className="font-medium flex items-center gap-2"
                  variants={itemVariants}
                >
                  <Globe className="w-4 h-4" />
                  Preferred Language <span className="text-destructive">*</span>
                </motion.label>
                <motion.div
                  className="relative"
                  variants={itemVariants}
                >
                  {/* Scroll hint text */}
                  <motion.div 
                    className="text-xs text-muted-foreground mb-2 flex items-center gap-1"
                    variants={itemVariants}
                  >
                    <span>Scroll to see more languages</span>
                    <motion.div
                      animate={{ y: [0, 2, 0] }}
                      transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                      className="text-muted-foreground"
                    >
                      ↓
                    </motion.div>
                  </motion.div>
                  
                  {/* Scrollable container with gradient overlays */}
                  <div className="relative">
                    {/* Top gradient fade */}
                    <div className="absolute top-0 left-0 right-0 h-4 bg-gradient-to-b from-background/95 to-transparent z-10 pointer-events-none rounded-t-lg" />
                    
                    {/* Bottom gradient fade */}
                    <div className="absolute bottom-0 left-0 right-0 h-4 bg-gradient-to-t from-background/95 to-transparent z-10 pointer-events-none rounded-b-lg" />
                    
                    {/* Scrollable content */}
                    <motion.div
                      className="grid grid-cols-1 gap-2 max-h-32 overflow-y-auto scrollbar-thin scrollbar-thumb-border/50 scrollbar-track-transparent hover:scrollbar-thumb-border/70 pr-2 border border-border/30 rounded-lg p-2"
                      variants={itemVariants}
                      style={{
                        scrollbarWidth: 'thin',
                        scrollbarColor: 'rgba(148, 163, 184, 0.5) transparent'
                      }}
                    >
                      {languages.map((language) => (
                        <motion.button
                          key={language.code}
                          type="button"
                          onClick={() => setPreferredLanguage(language.code)}
                          className={cn(
                            "p-2 rounded-lg border-2 transition-colors duration-150 text-left",
                            preferredLanguage === language.code
                              ? "border-primary bg-primary/10 text-primary"
                              : "border-border/50 bg-background/50 text-muted-foreground hover:border-primary/30 hover:bg-accent/50"
                          )}
                          whileHover={{ scale: 1.01 }}
                          whileTap={{ scale: 0.99 }}
                          transition={{ type: "spring", stiffness: 400, damping: 25 }}
                        >
                          <div className="flex items-center gap-2">
                            <div className={cn(
                              "w-3 h-3 rounded-full border-2 flex items-center justify-center",
                              preferredLanguage === language.code 
                                ? "border-primary bg-primary" 
                                : "border-border"
                            )}>
                              {preferredLanguage === language.code && (
                                <div className="w-1.5 h-1.5 rounded-full bg-white" />
                              )}
                            </div>
                            <span className="text-lg">{language.flag}</span>
                            <div>
                              <div className="font-medium text-sm">{language.name}</div>
                              <div className="text-xs opacity-75">{language.code}</div>
                            </div>
                          </div>
                        </motion.button>
                      ))}
                    </motion.div>
                  </div>
                </motion.div>
              </motion.div>

              {/* Organization Name Input - Only show for business accounts */}
              {user?.organization_type === 'business' && (
                <motion.div 
                  className="space-y-3"
                  variants={inputVariants}
                  whileHover="hover"
                  whileFocus="focus"
                >
                  <motion.label 
                    htmlFor="organizationName" 
                    className="font-medium flex items-center gap-2"
                    variants={itemVariants}
                  >
                    <Building className="w-4 h-4" />
                    Business Name <span className="text-destructive">*</span>
                  </motion.label>
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    whileFocus={{ scale: 1.02 }}
                    transition={{ type: "spring", stiffness: 400, damping: 17 }}
                  >
                    <Input
                      id="organizationName"
                      value={organizationName}
                      onChange={(e) => setOrganizationName(e.target.value)}
                      className="h-12 text-base rounded-xl border-border/50 bg-background/50 backdrop-blur-sm transition-all duration-200 focus:border-primary/50 focus:ring-2 focus:ring-primary/20"
                      placeholder="e.g., Acme Inc."
                    />
                  </motion.div>
                </motion.div>
              )}

              {/* Submit Button */}
              <motion.div
                variants={buttonVariants}
                whileHover="hover"
                whileTap="tap"
              >
                <motion.div
                  whileHover={{ 
                    scale: 1.02,
                    y: -2,
                    transition: { type: "spring", stiffness: 400, damping: 17 }
                  }}
                  whileTap={{ 
                    scale: 0.98,
                    transition: { type: "spring", stiffness: 400, damping: 17 }
                  }}
                >
                  <Button
                    type="submit"
                    className="w-full h-12 text-base font-medium rounded-xl bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary shadow-lg hover:shadow-xl hover:shadow-primary/20 transition-all duration-200"
                    disabled={loading}
                  >
                    {loading ? (
                      <motion.div
                        className="flex items-center"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ 
                          type: "spring", 
                          stiffness: 400, 
                          damping: 25,
                          duration: 0.3 
                        }}
                      >
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                        >
                          <Loader2 className="mr-2 h-5 w-5" />
                        </motion.div>
                        {isUploading ? 'Uploading...' : 'Setting up...'}
                      </motion.div>
                    ) : (
                      <motion.span
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ 
                          type: "spring", 
                          stiffness: 400, 
                          damping: 25,
                          duration: 0.3 
                        }}
                      >
                        Continue
                      </motion.span>
                    )}
                  </Button>
                </motion.div>
              </motion.div>
            </motion.form>
          </motion.div>
        </motion.div>
      </div>
    </MotionConfig>
  );
}