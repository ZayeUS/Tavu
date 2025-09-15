"use client";

import { motion, useAnimation } from 'framer-motion';
import Image from 'next/image';
import { useEffect } from 'react';

const logos = [
  { name: 'TechCrunch', src: '/file.svg' },
  { name: 'Forbes', src: '/globe.svg' },
  { name: 'The New York Times', src: '/next.svg' },
  { name: 'Vercel', src: '/vercel.svg' },
  { name: 'Product Hunt', src: '/window.svg' },
  { name: 'TechCrunch', src: '/file.svg' },
  { name: 'Forbes', src: '/globe.svg' },
  { name: 'The New York Times', src: '/next.svg' },
  { name: 'Vercel', src: '/vercel.svg' },
  { name: 'Product Hunt', src: '/window.svg' },
];

export function LogoSlider() {
  const controls = useAnimation();

  useEffect(() => {
    controls.start({
      x: '-100%',
      transition: {
        ease: 'linear',
        duration: 20,
        repeat: Infinity,
        repeatType: 'loop',
      },
    });
  }, [controls]);

  return (
    <div
      className="relative w-full overflow-hidden py-12 bg-background"
      onMouseEnter={() => controls.stop()}
      onMouseLeave={() => controls.start({
        x: '-100%',
        transition: {
          ease: 'linear',
          duration: 20,
          repeat: Infinity,
          repeatType: 'loop',
        },
      })}
    >
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-y-0 left-0 w-1/4 bg-gradient-to-r from-background to-transparent"></div>
        <div className="absolute inset-y-0 right-0 w-1/4 bg-gradient-to-l from-background to-transparent"></div>
      </div>
      <motion.div
        className="flex"
        initial={{ x: '0%' }}
        animate={controls}
      >
        <div className="flex flex-shrink-0">
          {logos.map((logo, index) => (
            <div key={index} className="flex-shrink-0" style={{ width: '160px' }}>
              <Image
                src={logo.src}
                alt={logo.name}
                width={120}
                height={48}
                className="h-12 w-auto mx-auto"
              />
            </div>
          ))}
        </div>
        <div className="flex flex-shrink-0">
          {logos.map((logo, index) => (
            <div key={index} className="flex-shrink-0" style={{ width: '160px' }}>
              <Image
                src={logo.src}
                alt={logo.name}
                width={120}
                height={48}
                className="h-12 w-auto mx-auto"
              />
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
