import { Inter } from "next/font/google";
import "./globals.css";
import AuthStateProvider from "@/components/providers/AuthStateProvider";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { Toaster } from "@/components/ui/sonner";
import NextTopLoader from 'nextjs-toploader';

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "Template",
  description: "The best template for your next project.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
        <head>
            <link rel="manifest" href="/manifest.json" />
            <meta name="theme-color" content="#000000" />
        </head>
      <body className={inter.className}>
        <NextTopLoader color="hsl(var(--primary))" />
        <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
        >
            <AuthStateProvider>
                {children}
            </AuthStateProvider>
            <Toaster richColors />
        </ThemeProvider>
      </body>
    </html>
  );
}
