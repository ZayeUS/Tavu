"use client";

import Image from 'next/image';
import { motion } from 'framer-motion';

const logos = [
  { name: 'TechCrunch', src: '/file.svg' },
  { name: 'Forbes', src: '/globe.svg' },
  { name: 'The New York Times', src: '/next.svg' },
  { name: 'Vercel', src: '/vercel.svg' },
  { name: 'Product Hunt', src: '/window.svg' },
  // Duplicate for seamless loop
  { name: 'TechCrunch', src: '/file.svg' },
  { name: 'Forbes', src: '/globe.svg' },
  { name: 'The New York Times', src: '/next.svg' },
  { name: 'Vercel', src: '/vercel.svg' },
  { name: 'Product Hunt', src: '/window.svg' },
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

const logoVariants = {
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
      <div className="flex animate-logo-slide">
        {logos.map((logo, index) => (
          <motion.div 
            key={index} 
            className="flex-shrink-0 px-12"
            variants={logoVariants}
            whileHover={{ 
              scale: 1.1,
              transition: { type: "spring", stiffness: 400, damping: 17 }
            }}
          >
            <Image
              src={logo.src}
              alt={logo.name}
              width={120}
              height={40}
              className="h-10 w-auto object-contain opacity-60 hover:opacity-100 transition-opacity duration-300"
              priority={index < 5}
              placeholder="blur"
              blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAIAAoDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAhEAACAQMDBQAAAAAAAAAAAAABAgMABAUGIWGRkqGx0f/EABUBAQEAAAAAAAAAAAAAAAAAAAMF/8QAGhEAAgIDAAAAAAAAAAAAAAAAAAECEgMRkf/aAAwDAQACEQMRAD8AltJagyeH0AthI5xdrLcNM91BF5pX2HaH9bcfaSXWGaRmknyJckliyjqTzSlT54b6bk+h0R//2Q=="
            />
          </motion.div>
        ))}
         {logos.map((logo, index) => (
          <motion.div 
            key={`duplicate-${index}`} 
            className="flex-shrink-0 px-12"
            variants={logoVariants}
            whileHover={{ 
              scale: 1.1,
              transition: { type: "spring", stiffness: 400, damping: 17 }
            }}
          >
            <Image
              src={logo.src}
              alt={logo.name}
              width={120}
              height={40}
              className="h-10 w-auto object-contain opacity-60 hover:opacity-100 transition-opacity duration-300"
              priority={index < 5}
              placeholder="blur"
              blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAIAAoDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAhEAACAQMDBQAAAAAAAAAAAAABAgMABAUGIWGRkqGx0f/EABUBAQEAAAAAAAAAAAAAAAAAAAMF/8QAGhEAAgIDAAAAAAAAAAAAAAAAAAECEgMRkf/aAAwDAQACEQMRAD8AltJagyeH0AthI5xdrLcNM91BF5pX2HaH9bcfaSXWGaRmknyJckliyjqTzSlT54b6bk+h0R//2Q=="
            />
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
