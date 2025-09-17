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
import { useTheme } from "next-themes";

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
        <div className="flex items-center justify-center min-h-screen bg-background">
            <Loader2 className="h-8 w-8 animate-spin text-foreground" />
        </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4 py-8 sm:px-6 lg:px-8 relative">
       <Link href="/" className="absolute top-4 left-4 sm:top-6 sm-left-6 z-50">
          <Button variant="ghost">
            <ChevronLeft className="h-4 w-4 mr-2" />
            Home
          </Button>
       </Link>
       
       {/* Theme Toggle */}
       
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
        transition={{ duration: 0.5, ease: 'easeOut' }}
      >
        <Card className="rounded-2xl border-none shadow-2xl shadow-primary/10">
          <AnimatePresence mode="wait">
            {view === 'login' ? (
              <motion.div key="login" variants={cardVariants} initial="initial" animate="animate" exit="exit">
                <CardHeader className="text-center p-8">
                    <CardTitle className="text-3xl font-bold tracking-tight">Sign In</CardTitle>
                    <CardDescription className="text-muted-foreground pt-2">Enter your credentials to access your account.</CardDescription>
                </CardHeader>
                <CardContent className="px-8 pb-8">
                  <form onSubmit={handleLogin} noValidate className="space-y-6">
                      {loginError && (
                      <Alert variant="destructive">
                          <AlertDescription className="text-sm">{loginError}</AlertDescription>
                      </Alert>
                      )}
                      <Input
                          className="h-12 text-base rounded-lg"
                          id="email"
                          type="email"
                          placeholder="Email"
                          value={loginEmail}
                          onChange={(e) => setLoginEmail(e.target.value)}
                          required
                      />
                      <div className="relative">
                          <Input
                              className="h-12 text-base rounded-lg"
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
                              className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-muted-foreground hover:text-foreground"
                          >
                              {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                          </button>
                      </div>
                      <Dialog>
                          <DialogTrigger asChild>
                              <Button variant="link" size="sm" className="p-0 h-auto text-sm font-medium">
                                  Forgot Password?
                              </Button>
                          </DialogTrigger>
                          <DialogContent className="sm:max-w-md mx-4 rounded-2xl">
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
                                      {resetMessage && <Alert><AlertDescription>{resetMessage}</AlertDescription></Alert>}
                                      {resetError && <Alert variant="destructive"><AlertDescription>{resetError}</AlertDescription></Alert>}
                                  </div>
                                  <DialogFooter className="mt-6">
                                      <Button type="submit" disabled={isSendingReset} className="w-full rounded-lg h-11">
                                          {isSendingReset ? <Loader2 className="h-4 w-4 animate-spin" /> : "Send Reset Link"}
                                      </Button>
                                  </DialogFooter>
                              </form>
                          </DialogContent>
                      </Dialog>
                      <Button type="submit" className="w-full h-12 text-base font-medium rounded-lg" disabled={isLoggingIn}>
                          {isLoggingIn ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : 'Sign In'}
                      </Button>
                      <div className="relative my-4">
                        <div className="absolute inset-0 flex items-center">
                          <span className="w-full border-t" />
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
                          <span className="bg-card px-2 text-muted-foreground">Or continue with</span>
                        </div>
                      </div>
                      <Button
                          type="button"
                          variant="outline"
                          className="w-full h-12 text-base font-medium rounded-lg"
                          onClick={handleGoogleSignIn}
                          disabled={isLoggingIn}
                      >
                          <GoogleIcon className="h-5 w-5 mr-3" />
                          Sign in with Google
                      </Button>
                  </form>
                </CardContent>
                <CardFooter className="justify-center p-8 pt-0">
                  <p className="text-sm text-muted-foreground">
                      Don't have an account?{' '}
                      <Button
                          variant="link"
                          className="p-0 h-auto text-sm font-medium"
                          type="button"
                          onClick={() => setView('signup')}
                      >
                          Sign Up
                      </Button>
                  </p>
                </CardFooter>
              </motion.div>
            ) : (
              <motion.div key="signup" variants={cardVariants} initial="initial" animate="animate" exit="exit">
                <CardHeader className="text-center p-8">
                    <CardTitle className="text-3xl font-bold tracking-tight">Create an Account</CardTitle>
                    <CardDescription className="text-muted-foreground pt-2">Enter your details to get started.</CardDescription>
                </CardHeader>
                <CardContent className="px-8 pb-8">
                  <form onSubmit={handleSignUp} className="space-y-6">
                      {error && (
                          <Alert variant="destructive">
                              <AlertDescription className="text-sm">{error}</AlertDescription>
                          </Alert>
                      )}
                      <Input
                          className="h-12 text-base rounded-lg"
                          id="organizationName"
                          placeholder="Organization Name"
                          value={organizationName}
                          onChange={(e) => setOrganizationName(e.target.value)}
                          required
                      />
                      <Input
                          className="h-12 text-base rounded-lg"
                          id="signup-email"
                          placeholder="Email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          required
                      />
                      <div className="relative">
                        <Input
                            className="h-12 text-base rounded-lg"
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
                            className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-muted-foreground hover:text-foreground"
                        >
                            {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                        </button>
                      </div>
                      <div className="relative">
                        <Input
                            className="h-12 text-base rounded-lg"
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
                            className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-muted-foreground hover:text-foreground"
                        >
                            {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                        </button>
                      </div>
                      <Button type="submit" className="w-full h-12 text-base font-medium rounded-lg">
                          Create Account
                      </Button>
                  </form>
                </CardContent>
                <CardFooter className="justify-center p-8 pt-0">
                  <p className="text-sm text-muted-foreground">
                      Already have an account?{' '}
                      <Button
                          variant="link"
                          className="p-0 h-auto text-sm font-medium"
                          type="button"
                          onClick={() => setView('login')}
                      >
                          Sign In
                      </Button>
                  </p>
                </CardFooter>
              </motion.div>
            )}
          </AnimatePresence>
        </Card>
      </motion.div>
    </div>
  );
}