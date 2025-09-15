"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

// Animated hamburger icon component
const MenuToggle = ({ toggle, isOpen }) => {
  return (
    <button onClick={toggle} className="relative z-50 w-8 h-8 focus:outline-none">
      <motion.div
        className="absolute w-6 h-0.5 bg-foreground"
        style={{ top: '35%' }}
        animate={{
          y: isOpen ? 5 : 0,
          rotate: isOpen ? 45 : 0,
        }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute w-6 h-0.5 bg-foreground"
        style={{ top: '50%' }}
        animate={{
          opacity: isOpen ? 0 : 1,
        }}
        transition={{ duration: 0.1 }}
      />
      <motion.div
        className="absolute w-6 h-0.5 bg-foreground"
        style={{ top: '65%' }}
        animate={{
          y: isOpen ? -5 : 0,
          rotate: isOpen ? -45 : 0,
        }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
      />
    </button>
  );
};

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);
    
    // Prevent scrolling when the mobile menu is open
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }

    return () => {
      window.removeEventListener("scroll", handleScroll);
      document.body.style.overflow = 'auto'; // Cleanup on component unmount
    };
  }, [isOpen]);

  const navLinks = [
    { name: "Features", href: "#features" },
    { name: "How It Works", href: "#how-it-works" },
    { name: "FAQ", href: "#faq" },
    { name: "Pricing", href: "#pricing" },
  ];

  const scrollToSection = (e, id) => {
    e.preventDefault();
    const element = document.querySelector(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
    setIsOpen(false);
  };

  const menuVariants = {
    hidden: {
      x: "100%",
      transition: {
        type: "tween",
        ease: "easeIn",
        duration: 0.4,
      },
    },
    visible: {
      x: 0,
      transition: {
        type: "tween",
        ease: "easeOut",
        duration: 0.4,
      },
    },
  };

  const linkContainerVariants = {
    hidden: {
      opacity: 0,
    },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  };

  const linkVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
  };

  return (
    <>
      <motion.header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
          scrolled || isOpen ? "bg-background/80 backdrop-blur-lg border-b" : "bg-transparent"
        }`}
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex-shrink-0">
              <Link href="/" className="text-2xl font-bold">
                Template
              </Link>
            </div>
            {/* Desktop Navigation */}
            <div className="hidden md:flex md:items-center md:space-x-8">
              {navLinks.map((link) => (
                <a
                  key={link.name}
                  href={link.href}
                  onClick={(e) => scrollToSection(e, link.href)}
                  className="text-muted-foreground hover:text-primary transition-colors"
                >
                  {link.name}
                </a>
              ))}
            </div>
            <div className="hidden md:flex items-center space-x-2">
              <Button variant="ghost" asChild>
                <Link href="/auth">Sign In</Link>
              </Button>
              <Button asChild>
                <Link href="/auth">Sign Up</Link>
              </Button>
              <ThemeToggle />
            </div>
            
            {/* Mobile Menu Toggle */}
            <div className="md:hidden flex items-center space-x-2">
              <ThemeToggle />
              <MenuToggle toggle={() => setIsOpen(!isOpen)} isOpen={isOpen} />
            </div>
          </div>
        </div>
      </motion.header>

      {/* Mobile Navigation Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="fixed top-0 left-0 w-full h-screen bg-background z-30"
            variants={menuVariants}
            initial="hidden"
            animate="visible"
            exit="hidden"
          >
            <motion.div
              className="flex flex-col items-center justify-center h-full space-y-8"
              variants={linkContainerVariants}
              initial="hidden"
              animate="visible"
            >
              {navLinks.map((link) => (
                <motion.a
                  key={link.name}
                  href={link.href}
                  onClick={(e) => scrollToSection(e, link.href)}
                  className="text-4xl font-semibold text-foreground hover:text-primary transition-colors"
                  variants={linkVariants}
                >
                  {link.name}
                </motion.a>
              ))}
              <motion.div
                className="border-t border-border/50 pt-8 flex flex-col items-center space-y-4 w-4/5"
                variants={linkVariants}
              >
                <Button variant="ghost" className="w-full text-xl" asChild>
                  <Link href="/auth">Sign In</Link>
                </Button>
                <Button className="w-full text-xl" asChild>
                  <Link href="/auth">Sign Up</Link>
                </Button>
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}