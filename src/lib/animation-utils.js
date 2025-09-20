import { useIsMobile } from '@/hooks/use-mobile';

/**
 * Mobile-aware animation utilities
 * Disables animations on mobile devices for better performance
 */

// Default animation variants that work well on desktop
export const defaultVariants = {
  // Fade in from bottom
  fadeInUp: {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 }
  },
  
  // Fade in from right
  fadeInRight: {
    initial: { opacity: 0, x: 20 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -20 }
  },
  
  // Scale in
  scaleIn: {
    initial: { opacity: 0, scale: 0.95 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.95 }
  },
  
  // Slide in from right
  slideInRight: {
    initial: { opacity: 0, x: '100%' },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: '100%' }
  },
  
  // Stagger container
  staggerContainer: {
    initial: { opacity: 0 },
    animate: {
      opacity: 1,
      transition: {
        when: "beforeChildren",
        staggerChildren: 0.1,
        delayChildren: 0.05,
      },
    },
  },
  
  // Stagger item
  staggerItem: {
    initial: { opacity: 0, y: 20 },
    animate: {
      opacity: 1,
      y: 0,
      transition: {
        type: "spring",
        stiffness: 500,
        damping: 30,
        mass: 0.6,
      },
    },
  }
};

// Mobile-friendly variants (no animations)
export const mobileVariants = {
  fadeInUp: {
    initial: { opacity: 1, y: 0 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 1, y: 0 }
  },
  
  fadeInRight: {
    initial: { opacity: 1, x: 0 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 1, x: 0 }
  },
  
  scaleIn: {
    initial: { opacity: 1, scale: 1 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 1, scale: 1 }
  },
  
  slideInRight: {
    initial: { opacity: 1, x: 0 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 1, x: 0 }
  },
  
  staggerContainer: {
    initial: { opacity: 1 },
    animate: { opacity: 1 },
  },
  
  staggerItem: {
    initial: { opacity: 1, y: 0 },
    animate: { opacity: 1, y: 0 },
  }
};

// Hook to get mobile-aware animation variants
export function useAnimationVariants() {
  const isMobile = useIsMobile();
  
  return {
    // Get variants that respect mobile preference
    getVariants: (variantName) => {
      if (isMobile) {
        return mobileVariants[variantName] || mobileVariants.fadeInUp;
      }
      return defaultVariants[variantName] || defaultVariants.fadeInUp;
    },
    
    // Get transition settings
    getTransition: (customTransition = {}) => {
      if (isMobile) {
        return { duration: 0 };
      }
      return {
        type: "spring",
        stiffness: 300,
        damping: 25,
        ...customTransition
      };
    },
    
    // Get hover effects (disabled on mobile)
    getHover: (customHover = {}) => {
      if (isMobile) {
        return {};
      }
      return customHover;
    },
    
    // Get tap effects (disabled on mobile)
    getTap: (customTap = {}) => {
      if (isMobile) {
        return {};
      }
      return customTap;
    },
    
    // Check if animations should be enabled
    shouldAnimate: !isMobile
  };
}

// Utility function to create mobile-aware motion props
// This function should be called from within a React component that uses the useAnimationVariants hook
export function createMotionPropsFromVariants(variants, transition, hover, tap, animationUtils) {
  const { getVariants, getTransition, getHover, getTap, shouldAnimate } = animationUtils;
  
  return {
    variants: getVariants(variants),
    transition: getTransition(transition),
    whileHover: getHover(hover),
    whileTap: getTap(tap),
    // Disable animations entirely on mobile
    animate: shouldAnimate ? undefined : false,
    initial: shouldAnimate ? undefined : false,
    exit: shouldAnimate ? undefined : false
  };
}

// Hook that combines useAnimationVariants with createMotionProps
export function useMotionProps() {
  const animationUtils = useAnimationVariants();
  
  return {
    ...animationUtils,
    createMotionProps: (variants, transition, hover, tap) => 
      createMotionPropsFromVariants(variants, transition, hover, tap, animationUtils)
  };
}
