"use client";

import Image from 'next/image';
import { motion } from 'framer-motion';
import { useIsMobile } from '@/hooks/use-mobile';

const countryFlags = [
  { name: 'United States', flag: '🇺🇸', country: 'USA' },
  { name: 'United Kingdom', flag: '🇬🇧', country: 'UK' },
  { name: 'Germany', flag: '🇩🇪', country: 'DE' },
  { name: 'France', flag: '🇫🇷', country: 'FR' },
  { name: 'Japan', flag: '🇯🇵', country: 'JP' },
  { name: 'South Korea', flag: '🇰🇷', country: 'KR' },
  { name: 'China', flag: '🇨🇳', country: 'CN' },
  { name: 'India', flag: '🇮🇳', country: 'IN' },
  { name: 'Brazil', flag: '🇧🇷', country: 'BR' },
  { name: 'Spain', flag: '🇪🇸', country: 'ES' },
  { name: 'Italy', flag: '🇮🇹', country: 'IT' },
  { name: 'Canada', flag: '🇨🇦', country: 'CA' },
  // Duplicate for seamless loop
  { name: 'United States', flag: '🇺🇸', country: 'USA' },
  { name: 'United Kingdom', flag: '🇬🇧', country: 'UK' },
  { name: 'Germany', flag: '🇩🇪', country: 'DE' },
  { name: 'France', flag: '🇫🇷', country: 'FR' },
  { name: 'Japan', flag: '🇯🇵', country: 'JP' },
  { name: 'South Korea', flag: '🇰🇷', country: 'KR' },
  { name: 'China', flag: '🇨🇳', country: 'CN' },
  { name: 'India', flag: '🇮🇳', country: 'IN' },
  { name: 'Brazil', flag: '🇧🇷', country: 'BR' },
  { name: 'Spain', flag: '🇪🇸', country: 'ES' },
  { name: 'Italy', flag: '🇮🇹', country: 'IT' },
  { name: 'Canada', flag: '🇨🇦', country: 'CA' },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      when: "beforeChildren",
      staggerChildren: 0.1,
      delayChildren: 0.2,
    },
  },
}

const flagVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.8 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: "spring",
      stiffness: 400,
      damping: 25,
    },
  },
}

export function LogoSlider() {
  const isMobile = useIsMobile();
  
  return (
    <motion.div 
      className="relative w-full overflow-hidden py-12"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.3 }}
      variants={containerVariants}
    >
      <div className="absolute inset-0 z-10 bg-gradient-to-r from-background via-transparent to-transparent"></div>
      <div className="absolute inset-0 z-10 bg-gradient-to-l from-background via-transparent to-transparent"></div>
      <motion.div 
        className="flex"
        animate={{ x: [0, -50] }}
        transition={{
          duration: isMobile ? 15 : 20,
          repeat: Infinity,
          ease: "linear"
        }}
      >
        {countryFlags.map((country, index) => (
          <motion.div 
            key={index} 
            className="flex-shrink-0 px-8 flex flex-col items-center"
            variants={flagVariants}
            whileHover={{ 
              scale: 1.1,
              y: -5,
              transition: { type: "spring", stiffness: 400, damping: 17 }
            }}
          >
            <div className="text-4xl mb-2 opacity-70 hover:opacity-100 transition-opacity duration-300">
              {country.flag}
            </div>
            <div className="text-xs text-muted-foreground font-medium opacity-60 hover:opacity-100 transition-opacity duration-300">
              {country.country}
            </div>
          </motion.div>
        ))}
         {countryFlags.map((country, index) => (
          <motion.div 
            key={`duplicate-${index}`} 
            className="flex-shrink-0 px-8 flex flex-col items-center"
            variants={flagVariants}
            whileHover={{ 
              scale: 1.1,
              y: -5,
              transition: { type: "spring", stiffness: 400, damping: 17 }
            }}
          >
            <div className="text-4xl mb-2 opacity-70 hover:opacity-100 transition-opacity duration-300">
              {country.flag}
            </div>
            <div className="text-xs text-muted-foreground font-medium opacity-60 hover:opacity-100 transition-opacity duration-300">
              {country.country}
            </div>
          </motion.div>
        ))}
      </motion.div>
    </motion.div>
  );
}
