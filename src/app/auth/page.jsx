"use client";

import { useState, useEffect } from "react";
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { motion, AnimatePresence, MotionConfig } from "framer-motion";
import { Eye, EyeOff, CheckCircle, Loader2, Mail, Building, User, KeyRound, ChevronLeft } from "lucide-react";
import { auth } from "@/lib/firebase"; 
import { 
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword, 
    sendPasswordResetEmail, 
    GoogleAuthProvider, 
    signInWithPopup,
    fetchSignInMethodsForEmail,
    linkWithCredential
} from "firebase/auth";
import useUserStore from '@/lib/stores/useUserStore';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger, DialogClose } from "@/components/ui/dialog";
import { Loading } from "@/components/ui/Loading";
import { cn } from "@/lib/utils";

const GoogleIcon = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="48px" height="48px" {...props}>
        <path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"/>
        <path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"/>
        <path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.223,0-9.651-3.657-11.303-8.354l-6.522,5.025C9.505,39.556,16.227,44,24,44z"/>
        <path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.574l6.19,5.238C42.022,36.21,44,30.551,44,24C44,22.659,43.862,21.35,43.611,20.083z"/>
    </svg>
);


export default function AuthPage() {
  const [view, setView] = useState('login');
  
  // Sign-up states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [accountType, setAccountType] = useState('personal'); // 'personal' or 'business'
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Login states
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Forgot Password states
  const [resetEmail, setResetEmail] = useState('');
  const [resetMessage, setResetMessage] = useState('');
  const [resetError, setResetError] = useState('');
  const [isSendingReset, setIsSendingReset] = useState(false);

  const router = useRouter();
  const { user, isLoading, fetchUser } = useUserStore();

  useEffect(() => {
    // Redirect to dashboard if user is already logged in
    if (user) {
      if (user.onboarding_completed) {
        router.push('/dashboard');
      } else {
        router.push('/onboarding');
      }
    }
  }, [user, router]);

   useEffect(() => {
    if (success) {
      const timer = setTimeout(() => {
        // The user object might not be updated yet, so we redirect manually.
        // The main useEffect above will handle redirection for already logged-in users.
        router.push('/onboarding');
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [success, router]);

  const handleSignUp = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (!password) {
      setError("Password is required.");
      return;
    }
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      const response = await fetch('/api/auth/sign-up', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          uid: user.uid, 
          email: user.email,
          accountType: accountType
        }),
      });
      
      const userProfile = await response.json();

      if (!response.ok) {
        throw new Error(userProfile.message || 'Something went wrong during the backend setup.');
      }
      
      useUserStore.setState({ user: userProfile, isLoading: false, authReady: true });
      setSuccess('Account created successfully!');
    } catch (error) {
        if (error.code === 'auth/email-already-in-use') setError('This email is already in use.');
        else if (error.message.includes('backend')) setError(error.message);
        else setError('Failed to create an account. Please try again.');
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setIsLoggingIn(true);
    try {
      const userCredential = await signInWithEmailAndPassword(auth, loginEmail, loginPassword);
      // Wait for user data to be fetched before hiding spinner
      await fetchUser(userCredential.user.uid);
    } catch (error) {
        if (error.code === 'auth/wrong-password' || error.code === 'auth/user-not-found' || error.code === 'auth/invalid-credential') {
            setLoginError('Invalid email or password.');
        } else {
            setLoginError('Failed to log in. Please try again.');
        }
      setIsLoggingIn(false);
    }
  };
  
  const handleGoogleSignIn = async () => {
    setLoginError('');
    setIsLoggingIn(true);
    const provider = new GoogleAuthProvider();

    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      const response = await fetch('/api/auth/social-sign-in', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          uid: user.uid,
          email: user.email,
          fullName: user.displayName,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Something went wrong during the backend setup.');
      }

      await fetchUser(user.uid);

    } catch (error) {
      if (error.code === 'auth/account-exists-with-different-credential') {
        const pendingCred = error.credential;
        const email = error.customData.email;
        
        setLoginError(`An account already exists with ${email}. Please sign in to link your Google account.`);
        
        const password = prompt('Please enter the password for your existing account:');
        if (password) {
            try {
                const userCredential = await signInWithEmailAndPassword(auth, email, password);
                const user = userCredential.user;
                await linkWithCredential(user, pendingCred);
                setLoginError(''); // Clear previous error
                await fetchUser(user.uid);
            } catch (linkError) {
                setLoginError('Failed to link accounts. The password may be incorrect.');
            }
        }
      } else {
        setLoginError('Failed to sign in with Google. Please try again.');
      }
      setIsLoggingIn(false);
    }
  };

  const handlePasswordReset = async (e) => {
    e.preventDefault();
    setResetError('');
    setResetMessage('');
    setIsSendingReset(true);
    try {
      await sendPasswordResetEmail(auth, resetEmail);
      setResetMessage('Password reset link sent! Please check your inbox.');
    } catch (error) {
      if (error.code === 'auth/user-not-found') {
        setResetError('No user found with this email address.');
      } else {
        setResetError('Failed to send reset link. Please try again.');
      }
    } finally {
      setIsSendingReset(false);
    }
  };

  const cardVariants = {
    initial: { opacity: 0, y: 20, scale: 0.98 },
    animate: { 
      opacity: 1, 
      y: 0, 
      scale: 1, 
      transition: { 
        type: "spring",
        stiffness: 800,
        damping: 30,
        mass: 0.6,
        delay: 0.05,
      } 
    },
    exit: { 
      opacity: 0, 
      y: -20, 
      scale: 0.98, 
      transition: { 
        type: "spring",
        stiffness: 800,
        damping: 30,
        mass: 0.6,
        duration: 0.1,
      } 
    },
  };

  const containerVariants = {
    initial: { opacity: 0 },
    animate: {
      opacity: 1,
      transition: {
        when: "beforeChildren",
        staggerChildren: 0.03,
        delayChildren: 0.02,
      },
    },
  };

  const itemVariants = {
    initial: { opacity: 0, y: -8 },
    animate: {
      opacity: 1,
      y: 0,
      transition: {
        type: "spring",
        stiffness: 700,
        damping: 25,
        mass: 0.4,
      },
    },
  };

  const inputVariants = {
    initial: { opacity: 0, y: -8, scale: 0.98 },
    animate: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        type: "spring",
        stiffness: 700,
        damping: 25,
        mass: 0.4,
      },
    },
    hover: {
      scale: 1.01,
      transition: { 
        type: "spring",
        stiffness: 700,
        damping: 25,
        duration: 0.1,
      },
    },
    focus: {
      scale: 1.01,
      boxShadow: "0 0 0 3px rgba(59, 130, 246, 0.1)",
      transition: { 
        type: "spring",
        stiffness: 700,
        damping: 25,
        duration: 0.1,
      },
    },
    tap: {
      scale: 0.99,
      transition: { 
        type: "spring",
        stiffness: 800,
        damping: 25,
        duration: 0.05,
      },
    },
  };

  const buttonVariants = {
    initial: { opacity: 0, y: -8, scale: 0.95 },
    animate: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        type: "spring",
        stiffness: 700,
        damping: 25,
        mass: 0.4,
      },
    },
    hover: {
      scale: 1.02,
      y: -1,
      transition: { 
        type: "spring",
        stiffness: 700,
        damping: 25,
        duration: 0.1,
      },
    },
    tap: {
      scale: 0.96,
      y: 0,
      transition: { 
        type: "spring",
        stiffness: 800,
        damping: 25,
        duration: 0.05,
      },
    },
  };

  if (isLoading || user) {
    return (
        <MotionConfig>
          <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: "spring", stiffness: 400, damping: 25 }}
              style={{ willChange: 'transform, opacity' }}
            >
              <Loading text="Loading..." size="large" />
            </motion.div>
          </div>
        </MotionConfig>
    );
  }

  return (
    <MotionConfig>
      <div className="min-h-screen flex items-start sm:items-center justify-center bg-gradient-to-br from-background via-background to-muted/20 px-4 py-8 sm:py-12 sm:px-6 lg:px-8 relative overflow-hidden" style={{ WebkitTransform: 'translateZ(0)', transform: 'translateZ(0)' }}>
      {/* Dynamic animated background */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 2, ease: "easeOut" }}
          className="absolute inset-0 bg-gradient-radial from-primary/20 via-primary/10 to-transparent"
        />
        
        {/* Animated floating orbs with enhanced movement */}
        <motion.div
          className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/15 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.3, 1],
            rotate: [0, 90, 0],
            x: [0, 30, -10, 0],
            y: [0, -20, 15, 0],
          }}
          transition={{
            duration: 25,
            ease: "easeInOut",
            repeat: Infinity,
          }}
          style={{ willChange: 'transform' }}
        />
        
        <motion.div
          className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-primary/12 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.25, 1],
            rotate: [0, -60, 0],
            x: [0, -25, 10, 0],
            y: [0, 20, -15, 0],
          }}
          transition={{
            duration: 30,
            ease: "easeInOut",
            repeat: Infinity,
            delay: 3,
          }}
          style={{ willChange: 'transform' }}
        />
        
        <motion.div
          className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-primary/10 rounded-full blur-2xl"
          animate={{
            scale: [1, 1.2, 1],
            rotate: [0, 120, 0],
            x: [0, 15, -20, 0],
            y: [0, -25, 10, 0],
          }}
          transition={{
            duration: 22,
            ease: "easeInOut",
            repeat: Infinity,
            delay: 5,
          }}
          style={{ willChange: 'transform' }}
        />
        
        {/* Enhanced geometric elements */}
        <motion.div
          className="absolute top-1/3 right-1/3 w-32 h-32 bg-primary/8 rounded-lg blur-xl"
          animate={{
            rotate: [0, 180, 360],
            scale: [1, 1.3, 1],
            x: [0, 10, -5, 0],
            y: [0, -10, 5, 0],
          }}
          transition={{
            duration: 35,
            ease: "linear",
            repeat: Infinity,
          }}
          style={{ willChange: 'transform' }}
        />
        
        <motion.div
          className="absolute bottom-1/3 left-1/3 w-24 h-24 bg-primary/10 rounded-full blur-lg"
          animate={{
            rotate: [360, 0],
            scale: [1, 1.4, 1],
            x: [0, -8, 12, 0],
            y: [0, 8, -12, 0],
          }}
          transition={{
            duration: 28,
            ease: "easeInOut",
            repeat: Infinity,
            delay: 7,
          }}
          style={{ willChange: 'transform' }}
        />
        
        {/* Additional geometric patterns */}
        <motion.div
          className="absolute top-1/6 right-1/6 w-16 h-16 bg-primary/6 rounded-full blur-md"
          animate={{
            rotate: [0, 360],
            scale: [1, 1.5, 1],
            x: [0, 20, -15, 0],
            y: [0, -15, 20, 0],
          }}
          transition={{
            duration: 20,
            ease: "easeInOut",
            repeat: Infinity,
            delay: 1,
          }}
          style={{ willChange: 'transform' }}
        />
        
        <motion.div
          className="absolute bottom-1/6 left-1/6 w-20 h-20 bg-primary/7 rounded-lg blur-lg"
          animate={{
            rotate: [0, -180, -360],
            scale: [1, 1.2, 1],
            x: [0, -12, 18, 0],
            y: [0, 18, -12, 0],
          }}
          transition={{
            duration: 24,
            ease: "easeInOut",
            repeat: Infinity,
            delay: 4,
          }}
          style={{ willChange: 'transform' }}
        />
        
        {/* Subtle grid pattern overlay */}
        <motion.div
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage: `
              linear-gradient(rgba(59, 130, 246, 0.1) 1px, transparent 1px),
              linear-gradient(90deg, rgba(59, 130, 246, 0.1) 1px, transparent 1px)
            `,
            backgroundSize: '50px 50px',
            willChange: 'opacity'
          }}
          animate={{
            opacity: [0.05, 0.1, 0.05],
          }}
          transition={{
            duration: 8,
            ease: "easeInOut",
            repeat: Infinity,
          }}
        />
      </div>
      
       {/* Tavu AI Logo and Branding */}
       <motion.div
         className="absolute top-4 left-4 sm:top-6 sm:left-6 z-50"
         initial={{ opacity: 0, x: -20 }}
         animate={{ opacity: 1, x: 0 }}
         transition={{ duration: 0.5, delay: 0.2 }}
       >
         <Link href="/">
           <Button variant="ghost" className="backdrop-blur-sm bg-background/80 border border-border/50 hover:bg-background/90">
             <ChevronLeft className="h-4 w-4 mr-2" />
             <Image
               src="/TavuLogo.png"
               alt="Tavu AI"
               width={20}
               height={20}
               className="w-5 h-5 mr-2"
             />
             <span className="font-bold bg-gradient-to-r from-primary to-primary/80 bg-clip-text text-transparent">Tavu AI</span>
           </Button>
         </Link>
       </motion.div>

       
       
      <AnimatePresence>
        {success && (
            <motion.div
                className="absolute inset-0 bg-background/95 backdrop-blur-sm z-10 flex flex-col items-center justify-center px-4"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1, transition: { delay: 0.1, type: 'spring', stiffness: 260, damping: 20 } }}
                  className="mb-6"
                >
                    <CheckCircle className="h-16 w-16 sm:h-20 sm:w-20 text-primary" />
                </motion.div>
                <motion.p
                  className="text-xl sm:text-2xl font-semibold text-center mb-2"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0, transition: { delay: 0.3 } }}
                >
                    {success}
                </motion.p>
                <motion.p
                  className="text-sm sm:text-base text-muted-foreground text-center"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0, transition: { delay: 0.4 } }}
                >
                    Redirecting you to the dashboard...
                </motion.p>
            </motion.div>
        )}
      </AnimatePresence>


      <motion.div 
        className="w-full max-w-md"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: 'easeOut', delay: 0.1 }}
      >
        <div className="relative w-full min-h-[900px] sm:min-h-[1000px] overflow-hidden">
          {/* Login Card */}
          <AnimatePresence mode="wait">
            {view === 'login' && (
              <motion.div
                key="login"
                initial={{ x: 0, opacity: 1 }}
                exit={{ x: -300, opacity: 0 }}
                transition={{ 
                  type: 'spring', 
                  stiffness: 500, 
                  damping: 25,
                  duration: 0.15
                }}
                className="absolute inset-0 w-full h-full"
              >
            <Card className="rounded-2xl border border-border/50 shadow-2xl shadow-primary/10 backdrop-blur-sm bg-card/95 min-h-[800px] sm:min-h-[900px] relative overflow-hidden flex flex-col">
                <motion.div 
                  variants={containerVariants} 
                  initial="initial" 
                  animate="animate"
                  layout
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                >
                  <CardHeader className="text-center p-6 sm:p-8">
                      <motion.div variants={itemVariants} className="mb-3">
                        <Image
                          src="/TavuLogo.png"
                          alt="Tavu AI"
                          width={48}
                          height={48}
                          className="w-10 h-10 sm:w-12 sm:h-12 mx-auto"
                          priority
                        />
                      </motion.div>
                      <motion.div variants={itemVariants}>
                        <CardTitle className="text-3xl font-bold tracking-tight bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text text-transparent">Sign In</CardTitle>
                      </motion.div>
                      <motion.div variants={itemVariants}>
                        <CardDescription className="text-muted-foreground pt-2">Enter your credentials to access your account.</CardDescription>
                      </motion.div>
                  </CardHeader>
                  <CardContent className="px-4 sm:px-6 pb-6 sm:pb-8 flex-1 flex flex-col justify-center">
                    <motion.form onSubmit={handleLogin} noValidate className="space-y-8" variants={containerVariants} initial="initial" animate="animate">
                      {loginError && (
                      <motion.div variants={itemVariants}>
                        <Alert variant="destructive" className="border-red-200 bg-red-50/50 backdrop-blur-sm">
                            <AlertDescription className="text-sm">{loginError}</AlertDescription>
                        </Alert>
                      </motion.div>
                      )}
                      <motion.div variants={inputVariants} whileHover="hover" whileFocus="focus" whileTap="tap">
                        <Input
                            className="h-11 text-base rounded-lg border-border/50 bg-background/50 backdrop-blur-sm transition-all duration-200 focus:border-primary/50 focus:ring-2 focus:ring-primary/20"
                            id="email"
                            type="email"
                            placeholder="Email"
                            value={loginEmail}
                            onChange={(e) => setLoginEmail(e.target.value)}
                            required
                        />
                      </motion.div>
                      <motion.div variants={inputVariants} whileHover="hover" whileFocus="focus" whileTap="tap" className="relative">
                          <Input
                              className="h-11 text-base rounded-lg border-border/50 bg-background/50 backdrop-blur-sm transition-all duration-200 focus:border-primary/50 focus:ring-2 focus:ring-primary/20 pr-12"
                              id="password"
                              type={showPassword ? "text" : "password"}
                              placeholder="Password"
                              value={loginPassword}
                              onChange={(e) => setLoginPassword(e.target.value)}
                              required
                          />
                          <motion.button
                              type="button"
                              onClick={() => setShowPassword(!showPassword)}
                              className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-muted-foreground hover:text-foreground transition-colors duration-200"
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              transition={{ type: "spring", stiffness: 400, damping: 25 }}
                          >
                              <motion.div
                                key={showPassword ? "eye-off" : "eye"}
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.8 }}
                                transition={{ type: "spring", stiffness: 400, damping: 25 }}
                              >
                                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                              </motion.div>
                          </motion.button>
                      </motion.div>
                      <motion.div variants={itemVariants}>
                        <Dialog>
                            <DialogTrigger asChild>
                                <Button variant="link" size="sm" className="p-0 h-auto text-sm font-medium hover:text-primary transition-colors duration-200">
                                    Forgot Password?
                                </Button>
                            </DialogTrigger>
                          <DialogContent className="sm:max-w-md mx-4 pr-8 rounded-2xl fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                              <DialogHeader>
                                  <DialogTitle className="text-xl">Reset Password</DialogTitle>
                                  <DialogDescription>
                                      Enter your email to receive a password reset link.
                                  </DialogDescription>
                              </DialogHeader>
                              <form onSubmit={handlePasswordReset} noValidate className="pt-4">
                                  <div className="grid gap-4">
                                      <Input
                                        id="reset-email"
                                        placeholder="you@yourcompany.com"
                                        className="h-12 text-base rounded-lg"
                                        value={resetEmail}
                                        onChange={(e) => setResetEmail(e.target.value)}
                                        required
                                      />
                                      <AnimatePresence mode="wait">
                                        {resetMessage && (
                                          <motion.div
                                            initial={{ opacity: 0, y: -10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -10 }}
                                            transition={{ duration: 0.2 }}
                                          >
                                            <Alert><AlertDescription>{resetMessage}</AlertDescription></Alert>
                                          </motion.div>
                                        )}
                                        {resetError && (
                                          <motion.div
                                            initial={{ opacity: 0, y: -10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -10 }}
                                            transition={{ duration: 0.2 }}
                                          >
                                            <Alert variant="destructive"><AlertDescription>{resetError}</AlertDescription></Alert>
                                          </motion.div>
                                        )}
                                      </AnimatePresence>
                                  </div>
                                  <DialogFooter className="mt-6">
                                      <Button 
                                        type="submit" 
                                        disabled={isSendingReset} 
                                        className="w-full rounded-lg h-11"
                                      >
                                          {isSendingReset ? <Loader2 className="h-4 w-4 animate-spin" /> : "Send Reset Link"}
                                      </Button>
                                  </DialogFooter>
                              </form>
                          </DialogContent>
                        </Dialog>
                      </motion.div>
                      <motion.div 
                        variants={buttonVariants} 
                        whileHover="hover"
                        whileTap="tap"
                      >
                        <Button 
                          type="submit" 
                          className="w-full h-9 px-6 py-2 text-sm font-medium rounded-lg bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary shadow-lg hover:shadow-xl hover:shadow-primary/20 transition-all duration-200" 
                          disabled={isLoggingIn}
                          onClick={(e) => {
                            e.preventDefault();
                            handleLogin(e);
                          }}
                        >
                            {isLoggingIn ? (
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
                                Signing In...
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
                                Sign In
                              </motion.span>
                            )}
                        </Button>
                      </motion.div>
                      <motion.div variants={itemVariants} className="relative my-4">
                        <div className="absolute inset-0 flex items-center">
                          <span className="w-full border-t border-border/30" />
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
                          <span className="bg-card px-2 text-muted-foreground">Or continue with</span>
                        </div>
                      </motion.div>
                      <motion.div 
                        variants={buttonVariants} 
                        whileHover="hover"
                        whileTap="tap"
                      >
                        <Button
                            type="button"
                            variant="outline"
                            className="w-full h-11 text-base font-medium rounded-lg border-border/50 bg-background/50 backdrop-blur-sm hover:bg-background/80 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/10 transition-all duration-200"
                            onClick={handleGoogleSignIn}
                            disabled={isLoggingIn}
                        >
                            <motion.div
                              className="flex items-center"
                              layout
                              transition={{ type: "spring", stiffness: 400, damping: 25 }}
                            >
                              <motion.div
                                animate={isLoggingIn ? { rotate: 360 } : { rotate: 0 }}
                                transition={{ duration: 1, repeat: isLoggingIn ? Infinity : 0, ease: "linear" }}
                                whileHover={{ scale: 1.1 }}
                              >
                                <GoogleIcon className="h-5 w-5 mr-3" />
                              </motion.div>
                              {isLoggingIn ? "Signing in..." : "Sign in with Google"}
                            </motion.div>
                        </Button>
                      </motion.div>
                    </motion.form>
                  </CardContent>
                  <motion.div variants={itemVariants}>
                    <CardFooter className="justify-center p-8 sm:p-10 pt-0 pb-12 sm:pb-16">
                      <div className="text-center space-y-8">
                        <p className="text-sm text-muted-foreground">
                            Don't have an account?
                        </p>
                        <motion.div
                          whileHover="hover"
                          whileTap="tap"
                          variants={buttonVariants}
                        >
                          <Button
                              variant="outline"
                              className="w-full h-11 text-base font-medium rounded-lg border-border/50 bg-background/50 backdrop-blur-sm hover:bg-background/80 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/10 transition-all duration-200"
                              type="button"
                              onClick={() => setView('signup')}
                          >
                              Create Account
                          </Button>
                        </motion.div>
                      </div>
                    </CardFooter>
                  </motion.div>
                </motion.div>
              </Card>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Signup Card */}
          <AnimatePresence mode="wait">
            {view === 'signup' && (
              <motion.div
                key="signup"
                initial={{ x: 300, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: 300, opacity: 0 }}
                transition={{ 
                  type: 'spring', 
                  stiffness: 500, 
                  damping: 25,
                  duration: 0.15
                }}
                className="absolute inset-0 w-full h-full"
              >
            <Card className="rounded-2xl border border-border/50 shadow-2xl shadow-primary/10 backdrop-blur-sm bg-card/95 min-h-[800px] sm:min-h-[900px] relative overflow-hidden flex flex-col">
                <motion.div 
                  variants={containerVariants} 
                  initial="initial" 
                  animate="animate"
                  layout
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                >
                  <CardHeader className="text-center p-6 sm:p-8">
                      <motion.div variants={itemVariants} className="mb-3">
                        <Image
                          src="/TavuLogo.png"
                          alt="Tavu AI"
                          width={48}
                          height={48}
                          className="w-10 h-10 sm:w-12 sm:h-12 mx-auto"
                          priority
                        />
                      </motion.div>
                      <motion.div variants={itemVariants}>
                        <CardTitle className="text-3xl font-bold tracking-tight bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text text-transparent">Create an Account</CardTitle>
                      </motion.div>
                      <motion.div variants={itemVariants}>
                        <CardDescription className="text-muted-foreground pt-2">Enter your details to get started.</CardDescription>
                      </motion.div>
                  </CardHeader>
                  <CardContent className="px-4 sm:px-6 pb-6 sm:pb-8 flex-1 flex flex-col justify-center">
                    <motion.form onSubmit={handleSignUp} className="space-y-8" variants={containerVariants} initial="initial" animate="animate">
                      {error && (
                          <motion.div variants={itemVariants}>
                            <Alert variant="destructive" className="border-red-200 bg-red-50/50 backdrop-blur-sm">
                                <AlertDescription className="text-sm">{error}</AlertDescription>
                            </Alert>
                          </motion.div>
                      )}
                      <motion.div variants={inputVariants} whileHover="hover" whileFocus="focus" whileTap="tap">
                        <Input
                            className="h-11 text-base rounded-lg border-border/50 bg-background/50 backdrop-blur-sm transition-all duration-200 focus:border-primary/50 focus:ring-2 focus:ring-primary/20"
                            id="signup-email"
                            placeholder="Email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                      </motion.div>
                      
                      <motion.div variants={inputVariants} whileHover="hover" whileFocus="focus" whileTap="tap" className="relative">
                        <Input
                            className="h-11 text-base rounded-lg border-border/50 bg-background/50 backdrop-blur-sm transition-all duration-200 focus:border-primary/50 focus:ring-2 focus:ring-primary/20 pr-12"
                            id="signup-password"
                            placeholder="Password"
                            type={showPassword ? "text" : "password"}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                        <motion.button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-muted-foreground hover:text-foreground transition-colors duration-200"
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            transition={{ type: "spring", stiffness: 400, damping: 25 }}
                        >
                            <motion.div
                              key={showPassword ? "eye-off-signup" : "eye-signup"}
                              initial={{ opacity: 0, scale: 0.8 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0, scale: 0.8 }}
                              transition={{ type: "spring", stiffness: 400, damping: 25 }}
                            >
                              {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                            </motion.div>
                        </motion.button>
                      </motion.div>
                      
                      {/* Account Type Selection */}
                      <motion.div variants={itemVariants} className="space-y-4">
                        <label className="text-sm font-medium text-foreground">Account Type</label>
                        <div className="grid grid-cols-2 gap-3">
                          <motion.button
                            type="button"
                            onClick={() => setAccountType('personal')}
                            className={cn(
                              "p-3 rounded-lg border-2 transition-all duration-200 text-left",
                              accountType === 'personal'
                                ? "border-primary bg-primary/10 text-primary"
                                : "border-border/50 bg-background/50 text-muted-foreground hover:border-primary/30"
                            )}
                            whileHover={{ scale: 1.02, y: -1 }}
                            whileTap={{ scale: 0.96, y: 0 }}
                            transition={{ type: "spring", stiffness: 600, damping: 20, duration: 0.1 }}
                          >
                            <div className="flex items-center gap-2">
                              <div className={cn(
                                "w-4 h-4 rounded-full border-2 flex items-center justify-center",
                                accountType === 'personal' 
                                  ? "border-primary bg-primary" 
                                  : "border-border"
                              )}>
                                {accountType === 'personal' && (
                                  <div className="w-2 h-2 rounded-full bg-white" />
                                )}
                              </div>
                              <div>
                                <div className="font-medium text-sm">Personal</div>
                                <div className="text-xs opacity-75">For individuals</div>
                              </div>
                            </div>
                          </motion.button>
                          
                          <motion.button
                            type="button"
                            onClick={() => {
                              // Show coming soon message instead of allowing selection
                              setError('Business accounts are coming soon! Please select Personal for now.');
                            }}
                            className={cn(
                              "p-3 rounded-lg border-2 transition-all duration-200 text-left relative overflow-hidden",
                              "border-border/30 bg-muted/30 text-muted-foreground cursor-not-allowed opacity-60"
                            )}
                            whileHover={{ scale: 1.01, y: -0.5 }}
                            whileTap={{ scale: 0.98, y: 0 }}
                            transition={{ type: "spring", stiffness: 600, damping: 20, duration: 0.1 }}
                            disabled
                          >
                            <div className="flex items-center gap-2">
                              <div className="w-4 h-4 rounded-full border-2 border-border/50 flex items-center justify-center">
                                {/* No selection indicator for disabled state */}
                              </div>
                              <div>
                                <div className="font-medium text-sm flex items-center gap-2">
                                  Business
                                  <span className="text-xs bg-orange-100 text-orange-600 dark:bg-orange-900/20 dark:text-orange-400 px-2 py-0.5 rounded-full">
                                    Coming Soon
                                  </span>
                                </div>
                                <div className="text-xs opacity-75">For teams</div>
                              </div>
                            </div>
                          </motion.button>
                        </div>
                      </motion.div>
                      <motion.div 
                        variants={buttonVariants} 
                        whileHover="hover"
                        whileTap="tap"
                      >
                        <Button 
                          type="submit" 
                          className="w-full h-11 text-base font-medium rounded-lg bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary shadow-lg hover:shadow-xl hover:shadow-primary/20 transition-all duration-200"
                          onClick={(e) => {
                            e.preventDefault();
                            handleSignUp(e);
                          }}
                        >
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
                              Create Account
                            </motion.span>
                        </Button>
                      </motion.div>
                      <motion.div variants={itemVariants} className="relative my-4">
                        <div className="absolute inset-0 flex items-center">
                          <span className="w-full border-t border-border/30" />
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
                          <span className="bg-card px-2 text-muted-foreground">Or continue with</span>
                        </div>
                      </motion.div>
                      <motion.div 
                        variants={buttonVariants} 
                        whileHover="hover"
                        whileTap="tap"
                      >
                        <Button
                            type="button"
                            variant="outline"
                            className="w-full h-11 text-base font-medium rounded-lg border-border/50 bg-background/50 backdrop-blur-sm hover:bg-background/80 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/10 transition-all duration-200"
                            onClick={handleGoogleSignIn}
                            disabled={isLoggingIn}
                        >
                            <motion.div
                              className="flex items-center"
                              layout
                              transition={{ type: "spring", stiffness: 400, damping: 25 }}
                            >
                              <motion.div
                                animate={isLoggingIn ? { rotate: 360 } : { rotate: 0 }}
                                transition={{ duration: 1, repeat: isLoggingIn ? Infinity : 0, ease: "linear" }}
                                whileHover={{ scale: 1.1 }}
                              >
                                <GoogleIcon className="h-5 w-5 mr-3" />
                              </motion.div>
                              {isLoggingIn ? "Signing up..." : "Sign up with Google"}
                            </motion.div>
                        </Button>
                      </motion.div>
                    </motion.form>
                  </CardContent>
                  <motion.div variants={itemVariants}>
                    <CardFooter className="justify-center p-8 sm:p-10 pt-0 pb-12 sm:pb-16">
                      <div className="text-center space-y-8">
                        <p className="text-sm text-muted-foreground">
                            Already have an account?
                        </p>
                        <motion.div
                          whileHover="hover"
                          whileTap="tap"
                          variants={buttonVariants}
                        >
                          <Button
                              variant="outline"
                              className="w-full h-11 text-base font-medium rounded-lg border-border/50 bg-background/50 backdrop-blur-sm hover:bg-background/80 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/10 transition-all duration-200"
                              type="button"
                              onClick={() => setView('login')}
                          >
                              Sign In
                          </Button>
                        </motion.div>
                      </div>
                    </CardFooter>
                  </motion.div>
                </motion.div>
              </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
    </MotionConfig>
  );
}