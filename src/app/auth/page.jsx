"use client";

import { useState, useEffect } from "react";
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from "framer-motion";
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
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { useTheme } from "next-themes";
import LiquidEther from '@/components/LiquidEther';

const GoogleIcon = ({ theme, ...props }) => {
    if (theme === 'dark') {
        return (
            <svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" {...props} fill="white">
                <path d="M12.48 10.92v3.28h7.84c-.24 1.84-.85 3.18-1.73 4.1-1.02 1.02-2.9 2.04-4.82 2.04-5.84 0-9.42-4.82-9.42-10.33s3.58-10.33 9.42-10.33c3.35 0 5.17 1.33 6.38 2.45l2.04-2.04C19.49 1.45 16.48 0 12.48 0 5.84 0 0 5.58 0 12.33s5.84 12.33 12.48 12.33c6.92 0 11.21-4.75 11.21-11.49 0-.73-.06-1.49-.19-2.24h-11z" />
            </svg>
        );
    }
    return (
        <svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" {...props}>
          <path d="M12.48 10.92v3.28h7.84c-.24 1.84-.85 3.18-1.73 4.1-1.02 1.02-2.9 2.04-4.82 2.04-5.84 0-9.42-4.82-9.42-10.33s3.58-10.33 9.42-10.33c3.35 0 5.17 1.33 6.38 2.45l2.04-2.04C19.49 1.45 16.48 0 12.48 0 5.84 0 0 5.58 0 12.33s5.84 12.33 12.48 12.33c6.92 0 11.21-4.75 11.21-11.49 0-.73-.06-1.49-.19-2.24h-11z" />
        </svg>
    );
};

export default function AuthPage() {
  const [view, setView] = useState('login');
  const { theme } = useTheme();
  
  // Sign-up states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [organizationName, setOrganizationName] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Login states
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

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
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      const response = await fetch('/api/auth/sign-up', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ uid: user.uid, email: user.email, organizationName }),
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
        console.error("Sign up error:", error);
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
      console.error("Login error:", error);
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
                console.error("Account linking error:", linkError);
                setLoginError('Failed to link accounts. The password may be incorrect.');
            }
        }
      } else {
        console.error("Google Sign in error:", error);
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
      console.error("Password reset error:", error);
    } finally {
      setIsSendingReset(false);
    }
  };

  const cardVariants = {
    initial: { opacity: 0, y: 30, scale: 0.98 },
    animate: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.4, ease: 'easeOut' } },
    exit: { opacity: 0, y: -30, scale: 0.98, transition: { duration: 0.2, ease: 'easeIn' } },
  };

  if (isLoading || user) {
    return (
        <div className="flex items-center justify-center min-h-screen animated-gradient">
            <Loader2 className="h-8 w-8 animate-spin text-foreground" />
        </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center animated-gradient px-4 py-8 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* LiquidEther Background */}
      <div className="absolute inset-0 w-full h-full opacity-40">
        <LiquidEther
          colors={['#5227FF', '#FF9FFC', '#B19EEF']}
          mouseForce={20}
          cursorSize={100}
          isViscous={false}
          viscous={30}
          iterationsViscous={32}
          iterationsPoisson={32}
          resolution={0.4}
          isBounce={false}
          autoDemo={true}
          autoSpeed={0.4}
          autoIntensity={2.0}
          takeoverDuration={0.25}
          autoResumeDelay={2500}
          autoRampDuration={0.5}
        />
      </div>
       <Link href="/" className="absolute top-4 left-4 sm:top-6 sm:left-6 z-50">
          <Button variant="ghost">
            <ChevronLeft className="h-4 w-4 mr-2" />
            Home
          </Button>
       </Link>
       
       {/* Theme Toggle */}
       <div className="absolute top-4 right-4 sm:top-6 sm:right-6 z-50">
         <ThemeToggle />
       </div>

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
                    <CheckCircle className="h-16 w-16 sm:h-20 sm:w-20 text-green-500" />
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

      <div className="w-full max-w-sm sm:max-w-md lg:max-w-lg xl:max-w-xl">
        <AnimatePresence mode="wait">
          {view === 'login' ? (
            <motion.div key="login" variants={cardVariants} initial="initial" animate="animate" exit="exit">
              <Card className="bg-card/80 backdrop-blur-md border-primary/20 shadow-2xl">
                  <CardHeader className="text-center px-6 py-8 sm:px-8 sm:py-10">
                      <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-2">Welcome Back</h2>
                      <p className="text-sm sm:text-base text-muted-foreground">Enter your credentials to access your dashboard.</p>
                  </CardHeader>
                  <form onSubmit={handleLogin}>
                      <CardContent className="px-6 sm:px-8 pb-6">
                          <div className="space-y-5">
                             {loginError && (
                               <Alert variant="destructive" className="text-sm">
                                 <AlertTitle className="text-sm font-medium">Error</AlertTitle>
                                 <AlertDescription className="text-sm">{loginError}</AlertDescription>
                               </Alert>
                             )}
                              <div className="relative">
                                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                  <Input
                                    className="pl-11 h-11 sm:h-12 text-sm sm:text-base border-2 focus:border-primary focus:ring-2 focus:ring-primary/20"
                                    id="email"
                                    type="email"
                                    placeholder="you@yourcompany.com"
                                    value={loginEmail}
                                    onChange={(e) => setLoginEmail(e.target.value)}
                                    required
                                  />
                              </div>
                              <div className="relative">
                                   <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                  <Input
                                    className="pl-11 h-11 sm:h-12 text-sm sm:text-base border-2 focus:border-primary focus:ring-2 focus:ring-primary/20"
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Password"
                                    value={loginPassword}
                                    onChange={(e) => setLoginPassword(e.target.value)}
                                    required
                                  />
                                  <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 p-2 hover:bg-muted/50 rounded-md transition-colors"
                                  >
                                      {showPassword ? <EyeOff className="h-4 w-4 text-muted-foreground" /> : <Eye className="h-4 w-4 text-muted-foreground" />}
                                  </button>
                              </div>
                              <div className="flex justify-end">
                                   <Dialog>
                                      <DialogTrigger asChild>
                                          <Button variant="link" size="sm" className="p-0 h-auto text-xs sm:text-sm text-muted-foreground hover:text-primary">
                                            Forgot Password?
                                          </Button>
                                      </DialogTrigger>
                                      <DialogContent className="sm:max-w-md mx-4">
                                          <DialogHeader>
                                              <DialogTitle className="text-lg sm:text-xl">Reset Password</DialogTitle>
                                              <DialogDescription className="text-sm sm:text-base">
                                                  Enter your email address and we'll send you a link to reset your password.
                                              </DialogDescription>
                                          </DialogHeader>
                                          <form onSubmit={handlePasswordReset}>
                                              <div className="grid gap-4 py-4">
                                                  <div className="relative">
                                                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                                      <Input
                                                        id="reset-email"
                                                        placeholder="you@yourcompany.com"
                                                        className="pl-11 h-11 sm:h-12 text-sm sm:text-base border-2 focus:border-primary focus:ring-2 focus:ring-primary/20"
                                                        value={resetEmail}
                                                        onChange={(e) => setResetEmail(e.target.value)}
                                                        required
                                                      />
                                                  </div>
                                                  {resetMessage && (
                                                    <Alert variant="default" className="text-green-600 border-green-200 bg-green-50 text-sm">
                                                      <AlertDescription className="text-sm">{resetMessage}</AlertDescription>
                                                    </Alert>
                                                  )}
                                                  {resetError && (
                                                    <Alert variant="destructive" className="text-sm">
                                                      <AlertDescription className="text-sm">{resetError}</AlertDescription>
                                                    </Alert>
                                                  )}
                                              </div>
                                              <DialogFooter className="flex flex-col sm:flex-row gap-2">
                                                  <DialogClose asChild>
                                                      <Button type="button" variant="outline" className="w-full sm:w-auto">Cancel</Button>
                                                  </DialogClose>
                                                  <Button type="submit" disabled={isSendingReset} className="w-full sm:w-auto">
                                                      {isSendingReset && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                                      Send Reset Link
                                                  </Button>
                                              </DialogFooter>
                                          </form>
                                      </DialogContent>
                                  </Dialog>
                              </div>
                          </div>
                      </CardContent>
                      <CardFooter className="flex flex-col px-6 sm:px-8 pb-6 sm:pb-8">
                          <motion.div className="w-full mb-4" whileTap={{ scale: 0.98 }}>
                              <Button
                                  type="button"
                                  variant="outline"
                                  className="w-full h-11 sm:h-12 text-sm sm:text-base font-medium mb-3"
                                  onClick={handleGoogleSignIn}
                                  disabled={isLoggingIn}
                              >
                                  <GoogleIcon theme={theme} className="h-5 w-5 mr-2" />
                                  Sign in with Google
                              </Button>
                              <Button type="submit" className="w-full h-11 sm:h-12 text-sm sm:text-base font-medium" disabled={isLoggingIn}>
                                  {isLoggingIn ? (
                                    <>
                                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                      Signing you in...
                                    </>
                                  ) : (
                                    'Sign In'
                                  )}
                              </Button>
                          </motion.div>
                          <div className="text-center">
                               <p className="text-xs sm:text-sm text-muted-foreground">
                                  No account?{' '}
                                  <Button
                                    variant="link"
                                    size="sm"
                                    className="p-0 h-auto text-xs sm:text-sm text-primary hover:text-primary/80"
                                    type="button"
                                    onClick={() => setView('signup')}
                                  >
                                    Sign up now
                                  </Button>
                              </p>
                          </div>
                      </CardFooter>
                  </form>
              </Card>
            </motion.div>
          ) : (
            <motion.div key="signup" variants={cardVariants} initial="initial" animate="animate" exit="exit">
              <Card className="bg-card/80 backdrop-blur-md border-primary/20 shadow-2xl">
                  <CardHeader className="text-center px-6 py-8 sm:px-8 sm:py-10">
                      <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-2">Create a New Account</h2>
                      <p className="text-sm sm:text-base text-muted-foreground">Join your team on Nimbus.</p>
                  </CardHeader>
                  <form onSubmit={handleSignUp}>
                      <CardContent className="px-6 sm:px-8 pb-6">
                          <div className="space-y-5">
                             {error && (
                               <Alert variant="destructive" className="text-sm">
                                 <AlertTitle className="text-sm font-medium">Error</AlertTitle>
                                 <AlertDescription className="text-sm">{error}</AlertDescription>
                               </Alert>
                             )}
                              <div className="relative">
                                  <Building className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                  <Input
                                    className="pl-11 h-11 sm:h-12 text-sm sm:text-base border-2 focus:border-primary focus:ring-2 focus:ring-primary/20"
                                    id="organizationName"
                                    placeholder="Organization Name"
                                    value={organizationName}
                                    onChange={(e) => setOrganizationName(e.target.value)}
                                    required
                                  />
                              </div>
                              <div className="relative">
                                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                  <Input
                                    className="pl-11 h-11 sm:h-12 text-sm sm:text-base border-2 focus:border-primary focus:ring-2 focus:ring-primary/20"
                                    id="signup-email"
                                    placeholder="Email"
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                  />
                              </div>
                              <div className="relative">
                                  <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                  <Input
                                    className="pl-11 h-11 sm:h-12 text-sm sm:text-base border-2 focus:border-primary focus:ring-2 focus:ring-primary/20"
                                    id="signup-password"
                                    placeholder="Password"
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                  />
                                   <button
                                     type="button"
                                     onClick={() => setShowPassword(!showPassword)}
                                     className="absolute right-3 top-1/2 -translate-y-1/2 p-2 hover:bg-muted/50 rounded-md transition-colors"
                                   >
                                      {showPassword ? <EyeOff className="h-4 w-4 text-muted-foreground" /> : <Eye className="h-4 w-4 text-muted-foreground" />}
                                  </button>
                              </div>
                              <div className="relative">
                                  <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                  <Input
                                    className="pl-11 h-11 sm:h-12 text-sm sm:text-base border-2 focus:border-primary focus:ring-2 focus:ring-primary/20"
                                    id="confirm-password"
                                    placeholder="Confirm Password"
                                    type={showConfirmPassword ? "text" : "password"}
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    required
                                  />
                                  <button
                                     type="button"
                                     onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                     className="absolute right-3 top-1/2 -translate-y-1/2 p-2 hover:bg-muted/50 rounded-md transition-colors"
                                   >
                                      {showConfirmPassword ? <EyeOff className="h-4 w-4 text-muted-foreground" /> : <Eye className="h-4 w-4 text-muted-foreground" />}
                                  </button>
                              </div>
                          </div>
                      </CardContent>
                      <CardFooter className="flex flex-col px-6 sm:px-8 pb-6 sm:pb-8">
                          <motion.div className="w-full mb-4" whileTap={{ scale: 0.98 }}>
                              <Button type="submit" className="w-full h-11 sm:h-12 text-sm sm:text-base font-medium">
                                Create Account
                              </Button>
                          </motion.div>
                          <div className="text-center">
                              <p className="text-xs sm:text-sm text-muted-foreground">
                                  Already have an account?{' '}
                                  <Button
                                    variant="link"
                                    size="sm"
                                    className="p-0 h-auto text-xs sm:text-sm text-primary hover:text-primary/80"
                                    type="button"
                                    onClick={() => setView('login')}
                                  >
                                    Sign In
                                  </Button>
                              </p>
                          </div>
                      </CardFooter>
                  </form>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}