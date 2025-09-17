"use client";

import { useState, Suspense } from "react";
import Link from 'next/link';
import { Loader2, ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import dynamic from 'next/dynamic';

// Lazy load the heavy auth forms component
const AuthForms = dynamic(() => import('./components/AuthForms'), {
  loading: () => (
    <div className="flex items-center justify-center p-8">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  ),
  ssr: false
});

export default function AuthPage() {
  const [view, setView] = useState('login');

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4 py-8 sm:px-6 lg:px-8">
      <div className="absolute top-4 left-4 z-10">
        <Link href="/">
          <Button variant="ghost">
            <ChevronLeft className="h-4 w-4 mr-2" />
            Home
          </Button>
        </Link>
      </div>

      <div className="w-full max-w-md">
        <Suspense fallback={
          <div className="flex items-center justify-center p-8">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        }>
          <AuthForms view={view} setView={setView} />
        </Suspense>
      </div>
    </div>
  );
}
