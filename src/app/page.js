"use client";

import React, { Suspense, lazy } from "react";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Footer";
import Head from 'next/head';

const LandingPage = lazy(() => import("@/components/landing/LandingPage").then(module => ({ default: module.LandingPage })));

// Preload critical routes
const preloadRoutes = () => {
  // Preload auth page
  const link = document.createElement('link');
  link.rel = 'prefetch';
  link.href = '/auth';
  document.head.appendChild(link);

  // Preload dashboard for logged-in users
  const dashboardLink = document.createElement('link');
  dashboardLink.rel = 'prefetch';
  dashboardLink.href = '/dashboard';
  document.head.appendChild(dashboardLink);
};

export default function Home() {
  // Preload critical routes on mount
  React.useEffect(() => {
    preloadRoutes();
  }, []);

  return (
    <>
      <Head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="//firestore.googleapis.com" />
        <link rel="dns-prefetch" href="//www.googleapis.com" />
      </Head>
      <div>
        <Navbar />
        <main>
          <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center bg-background">
              <div className="flex flex-col items-center space-y-4">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                <p className="text-muted-foreground">Loading...</p>
              </div>
            </div>
          }>
            <LandingPage />
          </Suspense>
        </main>
        <Footer />
      </div>
    </>
  );
}
