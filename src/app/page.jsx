"use client";

import React, { Suspense } from "react";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Footer";
import { LandingPage } from "@/components/landing/LandingPage";
import { Loading } from "@/components/ui/Loading";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-grow">
        <Suspense fallback={<Loading />}>
          <LandingPage />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
