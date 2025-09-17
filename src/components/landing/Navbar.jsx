"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { GlassCard } from "../ui/GlassCard";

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
  const [isOpen, setIsOpen] = useState(false);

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

  return (
    <>
      <GlassCard
        as={motion.header}
        className="fixed top-4 left-1/2 w-[80vw] max-w-5xl -translate-x-1/2 z-40 rounded-xl"
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex-shrink-0">
              <Link href="/" className="text-2xl font-bold">
                Best Template
              </Link>
            </div>
            {/* Desktop Navigation */}
            <nav className="hidden md:flex md:items-center md:space-x-8">
              {navLinks.map((link) => (
                <a
                  key={link.name}
                  href={link.href}
                  onClick={(e) => scrollToSection(e, link.href)}
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  {link.name}
                </a>
              ))}
            </nav>
            <div className="hidden md:flex items-center space-x-2">
              <Button variant="ghost" asChild>
                <Link href="/auth">Sign In</Link>
              </Button>
              <Button asChild className="rounded-full">
                <Link href="/auth">Sign Up</Link>
              </Button>
            </div>
            
            {/* Mobile Menu Toggle */}
            <div className="md:hidden">
              <MenuToggle toggle={() => setIsOpen(!isOpen)} isOpen={isOpen} />
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Mobile Navigation Menu */}
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-30 bg-background/95 backdrop-blur-lg md:hidden"
        >
          <div className="flex flex-col items-center justify-center h-full space-y-8">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                onClick={(e) => scrollToSection(e, link.href)}
                className="text-3xl font-semibold text-foreground hover:text-primary transition-colors"
              >
                {link.name}
              </a>
            ))}
            <div className="border-t border-border/50 pt-8 flex flex-col items-center space-y-4 w-4/5">
              <Button variant="ghost" className="w-full text-xl" asChild>
                <Link href="/auth">Sign In</Link>
              </Button>
              <Button className="w-full text-xl rounded-full" asChild>
                <Link href="/auth">Sign Up</Link>
              </Button>
            </div>
          </div>
        </motion.div>
      )}
    </>
  );
}