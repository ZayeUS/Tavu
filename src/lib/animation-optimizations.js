/**
 * Animation optimization utilities
 * Prioritizes CSS animations for better performance and uses framer-motion efficiently
 */

import { AnimatePresence } from 'framer-motion';
import { usePerformanceOptimizations } from '@/hooks/use-performance-optimizations';

/**
 * Get optimized animation variants based on device capabilities
 */
export function getOptimizedVariants(deviceCapabilities) {
  const { isMobile, isLowEndDevice, prefersReducedMotion } = deviceCapabilities;
  
  // Disable animations on mobile/low-end devices or when user prefers reduced motion
  if (isMobile || isLowEndDevice || prefersReducedMotion) {
    return {
      initial: { opacity: 1 },
      animate: { opacity: 1 },
      exit: { opacity: 1 },
      hover: {},
      tap: {}
    };
  }

  // Standard animations for capable devices
  return {
    initial: { opacity: 0, y: 20 },
    animate: { 
      opacity: 1, 
      y: 0,
      transition: {
        type: "spring",
        stiffness: 300,
        damping: 25,
        mass: 0.8
      }
    },
    exit: { 
      opacity: 0, 
      y: -20,
      transition: {
        duration: 0.2
      }
    },
    hover: {
      scale: 1.02,
      transition: {
        type: "spring",
        stiffness: 400,
        damping: 25
      }
    },
    tap: {
      scale: 0.98,
      transition: {
        type: "spring",
        stiffness: 400,
        damping: 25
      }
    }
  };
}

/**
 * Get optimized transition settings
 */
export function getOptimizedTransition(deviceCapabilities, customTransition = {}) {
  const { isMobile, isLowEndDevice, prefersReducedMotion } = deviceCapabilities;
  
  if (isMobile || isLowEndDevice || prefersReducedMotion) {
    return { duration: 0 };
  }

  return {
    type: "spring",
    stiffness: 300,
    damping: 25,
    mass: 0.8,
    ...customTransition
  };
}

/**
 * Get optimized stagger settings for list animations
 */
export function getOptimizedStagger(deviceCapabilities, itemCount = 5) {
  const { isMobile, isLowEndDevice, prefersReducedMotion } = deviceCapabilities;
  
  if (isMobile || isLowEndDevice || prefersReducedMotion) {
    return 0;
  }

  // Reduce stagger for large lists to prevent overwhelming animations
  const baseStagger = 0.1;
  const maxStagger = itemCount > 10 ? 0.05 : baseStagger;
  
  return maxStagger;
}

/**
 * CSS-only animation classes for better performance
 */
export const cssAnimations = {
  // Fade animations
  fadeIn: 'animate-fade-in',
  fadeOut: 'animate-fade-out',
  
  // Slide animations
  slideInUp: 'animate-slide-in-up',
  slideInDown: 'animate-slide-in-down',
  slideInLeft: 'animate-slide-in-left',
  slideInRight: 'animate-slide-in-right',
  
  // Scale animations
  scaleIn: 'animate-scale-in',
  scaleOut: 'animate-scale-out',
  
  // Hover effects
  hoverLift: 'hover:transform hover:scale-105 hover:-translate-y-1 transition-transform duration-200',
  hoverGlow: 'hover:shadow-lg hover:shadow-primary/20 transition-shadow duration-200',
  
  // Loading animations
  pulse: 'animate-pulse',
  spin: 'animate-spin',
  bounce: 'animate-bounce',
  
  // Mobile-optimized (no animations)
  mobileStatic: 'transition-none'
};

/**
 * Hook for optimized animations
 */
export function useOptimizedAnimations() {
  const deviceCapabilities = usePerformanceOptimizations();
  
  return {
    variants: getOptimizedVariants(deviceCapabilities),
    transition: (custom) => getOptimizedTransition(deviceCapabilities, custom),
    stagger: (itemCount) => getOptimizedStagger(deviceCapabilities, itemCount),
    cssAnimations,
    shouldAnimate: !deviceCapabilities.isMobile && 
                   !deviceCapabilities.isLowEndDevice && 
                   !deviceCapabilities.prefersReducedMotion
  };
}

/**
 * Optimized AnimatePresence wrapper
 */
export function OptimizedAnimatePresence({ children, ...props }) {
  const { shouldAnimate } = useOptimizedAnimations();
  
  if (!shouldAnimate) {
    return <>{children}</>;
  }
  
  return (
    <AnimatePresence {...props}>
      {children}
    </AnimatePresence>
  );
}

/**
 * Optimized motion component wrapper
 */
export function OptimizedMotion({ 
  children, 
  as: Component = 'div', 
  variants, 
  transition,
  ...props 
}) {
  const { shouldAnimate, variants: defaultVariants, transition: defaultTransition } = useOptimizedAnimations();
  
  if (!shouldAnimate) {
    return <Component {...props}>{children}</Component>;
  }
  
  const MotionComponent = motion[Component] || motion.div;
  
  return (
    <MotionComponent
      variants={variants || defaultVariants}
      transition={transition || defaultTransition}
      {...props}
    >
      {children}
    </MotionComponent>
  );
}

/**
 * Performance-optimized list animation
 */
export function useListAnimation(itemCount = 5) {
  const { shouldAnimate, stagger } = useOptimizedAnimations();
  
  if (!shouldAnimate) {
    return {
      container: {},
      item: {}
    };
  }
  
  return {
    container: {
      initial: "hidden",
      animate: "visible",
      exit: "hidden",
      variants: {
        hidden: { opacity: 0 },
        visible: {
          opacity: 1,
          transition: {
            staggerChildren: stagger(itemCount)
          }
        }
      }
    },
    item: {
      variants: {
        hidden: { opacity: 0, y: 20 },
        visible: { 
          opacity: 1, 
          y: 0,
          transition: {
            type: "spring",
            stiffness: 300,
            damping: 25
          }
        }
      }
    }
  };
}
