import { Inter } from "next/font/google";
import "./globals.css";
import AuthStateProvider from "@/components/providers/AuthStateProvider";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { Toaster } from "@/components/ui/sonner";
import NextTopLoader from 'nextjs-toploader';
import { Analytics } from '@vercel/analytics/react';

const inter = Inter({
  subsets: ["latin"],
  display: 'swap',
  preload: true,
  variable: '--font-inter'
});

export const metadata = {
  metadataBase: new URL('https://tavu.ai'),
  title: {
    default: "Tavu AI - Real-time Translation & Communication Platform",
    template: "%s | Tavu AI"
  },
  description: "Break language barriers with Tavu AI's real-time translation platform. Connect with anyone, anywhere through seamless multilingual conversations, guest chats, and group messaging.",
  keywords: [
    "real-time translation",
    "multilingual communication",
    "AI translation",
    "guest chat",
    "group messaging",
    "language barrier",
    "international communication",
    "translation platform",
    "multilingual chat",
    "AI-powered translation"
  ],
  authors: [{ name: "Tavu AI Team" }],
  creator: "Tavu AI",
  publisher: "Tavu AI",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://tavu.ai',
    siteName: 'Tavu AI',
    title: 'Tavu AI - Real-time Translation & Communication Platform',
    description: 'Break language barriers with Tavu AI\'s real-time translation platform. Connect with anyone, anywhere through seamless multilingual conversations.',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Tavu AI - Real-time Translation Platform',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Tavu AI - Real-time Translation & Communication Platform',
    description: 'Break language barriers with real-time translation. Connect with anyone, anywhere.',
    images: ['/og-image.png'],
    creator: '@tavuai',
  },
  verification: {
    google: 'your-google-verification-code',
  },
  alternates: {
    canonical: 'https://tavu.ai',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="//firestore.googleapis.com" />
        <link rel="dns-prefetch" href="//www.googleapis.com" />
        <link rel="dns-prefetch" href="//api.openai.com" />
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="theme-color" content="#000000" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="format-detection" content="telephone=no" />
        <link rel="manifest" href="/manifest.json" />
        <link rel="apple-touch-icon" href="/icon-192x192.png"></link>
        
        {/* Structured Data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "SoftwareApplication",
              "name": "Tavu AI",
              "description": "Real-time translation and communication platform that breaks language barriers",
              "url": "https://tavu.ai",
              "applicationCategory": "CommunicationApplication",
              "operatingSystem": "Web",
              "offers": {
                "@type": "Offer",
                "price": "0",
                "priceCurrency": "USD",
                "description": "Free plan for MVP users"
              },
              "featureList": [
                "Real-time translation",
                "Multilingual conversations",
                "Guest chat rooms",
                "Group messaging",
                "AI-powered translation"
              ],
              "author": {
                "@type": "Organization",
                "name": "Tavu AI Team"
              }
            })
          }}
        />
      </head>
      <body className={`${inter.variable} font-sans antialiased`}>
        <NextTopLoader color="#3b82f6" />
        <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange={false}
        >
            <AuthStateProvider>
                {children}
            </AuthStateProvider>
            <Toaster richColors />
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  );
}
