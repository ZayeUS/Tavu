import { useEffect, useState } from 'react';
import { useIsMobile } from './use-mobile';

/**
 * Hook for mobile-specific performance optimizations
 * Provides utilities to optimize performance on mobile devices
 */
export function useMobilePerformance() {
  const isMobile = useIsMobile();
  const [isLowEndDevice, setIsLowEndDevice] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    // Detect low-end devices based on hardware concurrency
    const cores = navigator.hardwareConcurrency || 4;
    const memory = navigator.deviceMemory || 4;
    const isLowEnd = cores <= 2 || memory <= 2;
    setIsLowEndDevice(isLowEnd);

    // Check for reduced motion preference
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);

    const handleChange = (e) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener('change', handleChange);

    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  return {
    isMobile,
    isLowEndDevice,
    prefersReducedMotion,
    shouldAnimate: !isMobile && !isLowEndDevice && !prefersReducedMotion,
    shouldUseBackdropBlur: !isMobile && !isLowEndDevice,
    shouldUseComplexAnimations: !isMobile && !isLowEndDevice && !prefersReducedMotion,
    // Performance-optimized animation settings
    getAnimationDuration: (defaultDuration = 0.3) => {
      if (isMobile || isLowEndDevice || prefersReducedMotion) return 0;
      return defaultDuration;
    },
    // Get optimized transition settings
    getTransition: (defaultTransition = {}) => {
      if (isMobile || isLowEndDevice || prefersReducedMotion) {
        return { duration: 0 };
      }
      return {
        type: "spring",
        stiffness: 300,
        damping: 25,
        ...defaultTransition
      };
    },
    // Get optimized hover effects
    getHover: (defaultHover = {}) => {
      if (isMobile || isLowEndDevice || prefersReducedMotion) {
        return {};
      }
      return defaultHover;
    },
    // Get optimized tap effects
    getTap: (defaultTap = {}) => {
      if (isMobile || isLowEndDevice || prefersReducedMotion) {
        return {};
      }
      return defaultTap;
    }
  };
}
