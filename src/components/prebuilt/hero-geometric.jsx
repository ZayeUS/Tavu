"use client"

import { motion } from "framer-motion"
import Image from "next/image"
import { cn } from "@/lib/utils"
import { ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"

function FloatingLanguage({
  className,
  delay = 0,
  language = "Hello",
  size = "text-2xl",
  color = "text-white/60",
  isDark = true,
  index = 0
}) {
  // Use index-based values instead of Math.random() to avoid hydration mismatch
  const baseX = (index * 37) % 200 - 100;
  const baseRotate = (index * 23) % 20 - 10;
  const animateX = (index * 19) % 100 - 50;
  const animateRotate = (index * 31) % 10 - 5;
  const floatX = (index * 13) % 20 - 10;
  const floatRotate = (index * 7) % 5 - 2.5;
  const duration = 8 + (index * 3) % 4;

  return (
    <motion.div
      initial={{
        opacity: 0,
        y: -100,
        x: baseX,
        rotate: baseRotate,
      }}
      animate={{
        opacity: 1,
        y: 0,
        x: animateX,
        rotate: animateRotate,
      }}
      transition={{
        duration: 2.4,
        delay,
        ease: [0.23, 0.86, 0.39, 0.96],
        opacity: { duration: 1.2 },
      }}
      className={cn("absolute", className)}>
      <motion.div
        animate={{
          y: [0, -20, 0],
          x: [0, floatX, 0],
          rotate: [0, floatRotate, 0],
        }}
        transition={{
          duration: duration,
          repeat: Number.POSITIVE_INFINITY,
          ease: "easeInOut",
        }}
        className="relative">
        <motion.div
          className={cn(
            "px-4 py-2 rounded-full backdrop-blur-sm border",
            size,
            color,
            isDark 
              ? "bg-white/[0.05] border-white/[0.1] shadow-[0_4px_16px_0_rgba(255,255,255,0.1)]"
              : "bg-black/[0.05] border-black/[0.1] shadow-[0_4px_16px_0_rgba(0,0,0,0.1)]",
            "font-medium tracking-wide"
          )}
          whileHover={{
            scale: 1.1,
            y: -5,
            transition: { type: "spring", stiffness: 400, damping: 17 }
          }}
        >
          {language}
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

export default function HeroGeometric({
  badge = "AI-Powered Translation",
  title1 = "Speak Your Language.",
  title2 = "Understand the World."
}) {
  // Always use dark mode
  const isDark = true
  
  const fadeUpVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: (i) => ({
      opacity: 1,
      y: 0,
      transition: {
        duration: 1,
        delay: 0.5 + i * 0.2,
        ease: [0.25, 0.4, 0.25, 1],
      },
    }),
  }

  return (
    <div
      id="home"
      className={cn(
        "relative min-h-screen w-full flex items-center justify-center overflow-hidden",
        isDark ? "bg-[#030303]" : "bg-gradient-to-br from-slate-50 to-slate-100"
      )}>
      <div
        className={cn(
          "absolute inset-0 blur-3xl",
          isDark 
            ? "bg-gradient-to-br from-indigo-500/[0.05] via-transparent to-rose-500/[0.05]"
            : "bg-gradient-to-br from-indigo-500/[0.1] via-transparent to-rose-500/[0.1]"
        )} />
      <div className="absolute inset-0 overflow-hidden">
        <FloatingLanguage
          index={0}
          delay={0.3}
          language="Hello"
          size="text-3xl"
          color="text-blue-400/80"
          isDark={isDark}
          className="left-[5%] top-[20%]" />

        <FloatingLanguage
          index={1}
          delay={0.5}
          language="Hola"
          size="text-2xl"
          color="text-green-400/80"
          isDark={isDark}
          className="right-[10%] top-[30%]" />

        <FloatingLanguage
          index={2}
          delay={0.4}
          language="Bonjour"
          size="text-2xl"
          color="text-purple-400/80"
          isDark={isDark}
          className="left-[15%] bottom-[25%]" />

        <FloatingLanguage
          index={3}
          delay={0.6}
          language="こんにちは"
          size="text-xl"
          color="text-pink-400/80"
          isDark={isDark}
          className="right-[20%] top-[15%]" />

        <FloatingLanguage
          index={4}
          delay={0.7}
          language="안녕하세요"
          size="text-lg"
          color="text-cyan-400/80"
          isDark={isDark}
          className="left-[25%] top-[10%] hidden sm:block" />

        <FloatingLanguage
          index={5}
          delay={0.8}
          language="Ciao"
          size="text-2xl"
          color="text-yellow-400/80"
          isDark={isDark}
          className="right-[5%] bottom-[15%] hidden md:block" />

        <FloatingLanguage
          index={6}
          delay={0.9}
          language="Guten Tag"
          size="text-lg"
          color="text-red-400/80"
          isDark={isDark}
          className="left-[10%] top-[40%] hidden sm:block" />

        <FloatingLanguage
          index={7}
          delay={1.0}
          language="你好"
          size="text-2xl"
          color="text-indigo-400/80"
          isDark={isDark}
          className="right-[15%] bottom-[35%] hidden md:block" />

        <FloatingLanguage
          index={8}
          delay={1.1}
          language="Привет"
          size="text-lg"
          color="text-orange-400/80"
          isDark={isDark}
          className="left-[30%] top-[35%] hidden lg:block" />

        <FloatingLanguage
          index={9}
          delay={1.2}
          language="Olá"
          size="text-xl"
          color="text-emerald-400/80"
          isDark={isDark}
          className="right-[25%] top-[45%] hidden sm:block" />
      </div>
      <div className="relative z-10 container mx-auto px-4 md:px-6">
        <div className="max-w-3xl mx-auto text-center">
          {badge && (
            <motion.div
              custom={0}
              variants={fadeUpVariants}
              initial="hidden"
              animate="visible"
              className={cn(
                "inline-flex items-center gap-2 px-3 py-1 rounded-full mb-8 md:mb-12",
                isDark 
                  ? "bg-white/[0.03] border border-white/[0.08]" 
                  : "bg-black/[0.05] border border-black/[0.1]"
              )}>
              <div className={cn(
                "w-5 h-5 rounded-full",
                isDark ? "bg-white/20" : "bg-black/20"
              )} />
              <span className={cn(
                "text-sm tracking-wide",
                isDark ? "text-white/60" : "text-black/60"
              )}>{badge}</span>
            </motion.div>
          )}

          <motion.div custom={1} variants={fadeUpVariants} initial="hidden" animate="visible">
            <h1
              className="text-4xl sm:text-6xl md:text-8xl font-bold mb-6 md:mb-8 tracking-tight">
              <span
                className={cn(
                  "bg-clip-text text-transparent",
                  isDark 
                    ? "bg-gradient-to-b from-white to-white/80" 
                    : "bg-gradient-to-b from-black to-black/80"
                )}>{title1}</span>
              <br />
              <span
                className={cn(
                  "bg-clip-text text-transparent font-bold",
                  isDark 
                    ? "bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400"
                    : "bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600"
                )}>
                {title2}
              </span>
            </h1>
          </motion.div>

          <motion.div custom={2} variants={fadeUpVariants} initial="hidden" animate="visible">
            <p
              className={cn(
                "text-base sm:text-lg md:text-xl mb-8 leading-relaxed font-light tracking-wide max-w-xl mx-auto px-4",
                isDark ? "text-white/40" : "text-black/40"
              )}>
              Tavu AI offers a seamless, real-time chat experience where you communicate in your native language and are instantly understood by anyone, anywhere.
            </p>
          </motion.div>

          <motion.div 
            custom={3} 
            variants={fadeUpVariants} 
            initial="hidden" 
            animate="visible"
            className="flex flex-col sm:flex-row justify-center gap-4"
          >
            <motion.div
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              transition={{ type: "spring", stiffness: 400, damping: 17 }}
            >
              <Button 
                size="lg" 
                asChild 
                className="rounded-full px-8 py-6 text-lg font-medium shadow-lg bg-primary text-primary-foreground hover:bg-primary/90 hover:shadow-xl hover:shadow-primary/20"
              >
                <Link href="/auth">Try Tavu AI for Free</Link>
              </Button>
            </motion.div>
            <motion.div
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              transition={{ type: "spring", stiffness: 400, damping: 17 }}
            >
              <Button 
                size="lg" 
                variant="outline" 
                className="rounded-full px-8 py-6 text-lg font-medium border-2 shadow-lg border-primary/20 text-primary hover:bg-primary/10 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/10"
                onClick={() => {
                  const element = document.querySelector('#business-benefits')
                  if (element) {
                    element.scrollIntoView({
                      behavior: 'smooth',
                      block: 'start',
                    })
                  }
                }}
              >
                For Business <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </motion.div>
          </motion.div>
        </div>
      </div>
      <div
        className={cn(
          "absolute inset-0 pointer-events-none",
          isDark 
            ? "bg-gradient-to-t from-[#030303] via-transparent to-[#030303]/80"
            : "bg-gradient-to-t from-slate-100 via-transparent to-slate-50/80"
        )} />
    </div>
  );
}
