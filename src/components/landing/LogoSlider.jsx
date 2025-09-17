"use client";

import Image from 'next/image';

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

export function LogoSlider() {
  return (
    <div className="relative w-full overflow-hidden py-12">
      <div className="absolute inset-0 z-10 bg-gradient-to-r from-background via-transparent to-transparent"></div>
      <div className="absolute inset-0 z-10 bg-gradient-to-l from-background via-transparent to-transparent"></div>
      <div className="flex animate-logo-slide">
        {logos.map((logo, index) => (
          <div key={index} className="flex-shrink-0 px-12">
            <Image
              src={logo.src}
              alt={logo.name}
              width={120}
              height={40}
              className="h-10 w-auto object-contain"
            />
          </div>
        ))}
         {logos.map((logo, index) => (
          <div key={`duplicate-${index}`} className="flex-shrink-0 px-12">
            <Image
              src={logo.src}
              alt={logo.name}
              width={120}
              height={40}
              className="h-10 w-auto object-contain"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
