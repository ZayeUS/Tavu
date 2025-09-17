"use client";

import React, { Suspense } from "react";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Footer";
import Head from 'next/head';
import { LandingPage } from "@/components/landing/LandingPage";
import { Loading } from "@/components/ui/Loading";

export default function Home() {
  return (
    <>
      <Head>
        <title>Best Template - The New Standard in Collaboration.</title>
        <meta name="description" content="A faster, more intuitive way to get things done. Bring your team together and move your business forward." />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </Head>
      <div className="flex flex-col min-h-screen">
        <Navbar />
        <main className="flex-grow">
          <Suspense fallback={<Loading />}>
            <LandingPage />
          </Suspense>
        </main>
        <Footer />
      </div>
    </>
  );
}
