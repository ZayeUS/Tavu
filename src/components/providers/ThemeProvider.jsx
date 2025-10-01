"use client"

import * as React from "react"
import { ThemeProvider as NextThemesProvider } from "next-themes"
import { usePathname } from "next/navigation"

export function ThemeProvider({ children, ...props }) {
  const pathname = usePathname()
  const isLandingPage = pathname === '/'
  const isPublicPage = pathname === '/' || pathname === '/auth'

  // Force dark mode on landing page
  const themeProps = isLandingPage 
    ? { ...props, forcedTheme: 'dark', enableSystem: false }
    : props

  return <NextThemesProvider {...themeProps}>{children}</NextThemesProvider>
}
