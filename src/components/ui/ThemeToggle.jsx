"use client"

import * as React from "react"
import { Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"
import { motion } from "framer-motion"

export function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = React.useState(false)

  React.useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return null
  }

  const isDark = theme === "dark"

  const toggleTheme = () => {
    setTheme(isDark ? "light" : "dark")
  }

  return (
    <motion.div 
      className="flex items-center gap-2"
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
    >
      <motion.div
        animate={{ 
          opacity: isDark ? 0.4 : 1,
          scale: isDark ? 0.8 : 1,
          rotate: isDark ? -90 : 0
        }}
        transition={{ 
          type: "spring", 
          stiffness: 400, 
          damping: 25,
          duration: 0.3
        }}
      >
        <Sun className="h-4 w-4 text-foreground" />
      </motion.div>
      
      <motion.button
        onClick={toggleTheme}
        className="relative inline-flex h-6 w-11 items-center rounded-full bg-white border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
        role="switch"
        aria-checked={isDark}
        aria-label="Toggle theme"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        transition={{ type: "spring", stiffness: 400, damping: 25 }}
      >
        <motion.span
          className="inline-block h-4 w-4 rounded-full bg-black shadow-lg"
          animate={{
            x: isDark ? 20 : 4,
          }}
          transition={{
            type: "spring",
            stiffness: 500,
            damping: 30,
            mass: 0.8,
          }}
        />
      </motion.button>
      
      <motion.div
        animate={{ 
          opacity: isDark ? 1 : 0.4,
          scale: isDark ? 1 : 0.8,
          rotate: isDark ? 0 : 90
        }}
        transition={{ 
          type: "spring", 
          stiffness: 400, 
          damping: 25,
          duration: 0.3
        }}
      >
        <Moon className="h-4 w-4 text-foreground" />
      </motion.div>
    </motion.div>
  )
}
