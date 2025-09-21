"use client";

import { memo, forwardRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useOptimizedAnimations } from '@/lib/animation-optimizations';
import { cn } from '@/lib/utils';

/**
 * Optimized motion component that uses CSS animations when possible
 * Falls back to framer-motion for complex animations
 */
export const OptimizedMotion = memo(forwardRef(function OptimizedMotion({
  children,
  as: Component = 'div',
  variants,
  transition,
  className,
  cssAnimation,
  ...props
}, ref) {
  const { shouldAnimate, variants: defaultVariants, transition: defaultTransition } = useOptimizedAnimations();
  
  // If animations are disabled, render as regular element
  if (!shouldAnimate) {
    return (
      <Component 
        ref={ref}
        className={cn(className)} 
        {...props}
      >
        {children}
      </Component>
    );
  }
  
  // If CSS animation is specified, use CSS class instead of framer-motion
  if (cssAnimation) {
    return (
      <Component 
        ref={ref}
        className={cn(cssAnimation, className)} 
        {...props}
      >
        {children}
      </Component>
    );
  }
  
  // Use framer-motion for complex animations
  const MotionComponent = motion[Component] || motion.div;
  
  return (
    <MotionComponent
      ref={ref}
      variants={variants || defaultVariants}
      transition={transition || defaultTransition}
      className={className}
      {...props}
    >
      {children}
    </MotionComponent>
  );
}));

/**
 * Optimized AnimatePresence that respects device capabilities
 */
export const OptimizedAnimatePresence = memo(function OptimizedAnimatePresence({ 
  children, 
  ...props 
}) {
  const { shouldAnimate } = useOptimizedAnimations();
  
  if (!shouldAnimate) {
    return <>{children}</>;
  }
  
  return (
    <AnimatePresence {...props}>
      {children}
    </AnimatePresence>
  );
});

/**
 * Optimized motion.div with common animations
 */
export const MotionDiv = memo(forwardRef(function MotionDiv({
  children,
  className,
  cssAnimation,
  ...props
}, ref) {
  return (
    <OptimizedMotion
      ref={ref}
      as="div"
      className={className}
      cssAnimation={cssAnimation}
      {...props}
    >
      {children}
    </OptimizedMotion>
  );
}));

/**
 * Optimized motion.button with common animations
 */
export const MotionButton = memo(forwardRef(function MotionButton({
  children,
  className,
  cssAnimation,
  ...props
}, ref) {
  return (
    <OptimizedMotion
      ref={ref}
      as="button"
      className={className}
      cssAnimation={cssAnimation}
      {...props}
    >
      {children}
    </OptimizedMotion>
  );
}));

/**
 * Optimized list animation component
 */
export const OptimizedList = memo(function OptimizedList({
  children,
  className,
  itemCount = 5,
  ...props
}) {
  const { shouldAnimate, stagger } = useOptimizedAnimations();
  
  if (!shouldAnimate) {
    return (
      <div className={className} {...props}>
        {children}
      </div>
    );
  }
  
  return (
    <motion.div
      className={className}
      initial="hidden"
      animate="visible"
      exit="hidden"
      variants={{
        hidden: { opacity: 0 },
        visible: {
          opacity: 1,
          transition: {
            staggerChildren: stagger(itemCount)
          }
        }
      }}
      {...props}
    >
      {children}
    </motion.div>
  );
});

/**
 * Optimized list item component
 */
export const OptimizedListItem = memo(forwardRef(function OptimizedListItem({
  children,
  className,
  cssAnimation,
  ...props
}, ref) {
  const { shouldAnimate } = useOptimizedAnimations();
  
  if (!shouldAnimate) {
    return (
      <div ref={ref} className={className} {...props}>
        {children}
      </div>
    );
  }
  
  if (cssAnimation) {
    return (
      <div ref={ref} className={cn(cssAnimation, className)} {...props}>
        {children}
      </div>
    );
  }
  
  return (
    <motion.div
      ref={ref}
      className={className}
      variants={{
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
      }}
      {...props}
    >
      {children}
    </motion.div>
  );
}));

/**
 * Optimized card component with hover effects
 */
export const OptimizedCard = memo(forwardRef(function OptimizedCard({
  children,
  className,
  hover = true,
  ...props
}, ref) {
  const { shouldAnimate } = useOptimizedAnimations();
  
  const hoverClasses = hover && shouldAnimate 
    ? 'hover:transform hover:scale-105 hover:-translate-y-1 transition-transform duration-200'
    : '';
  
  return (
    <OptimizedMotion
      ref={ref}
      className={cn(
        'bg-background/50 backdrop-blur-sm border border-border/50 rounded-xl shadow-lg',
        hoverClasses,
        className
      )}
      {...props}
    >
      {children}
    </OptimizedMotion>
  );
}));

/**
 * Optimized modal/dialog component
 */
export const OptimizedModal = memo(function OptimizedModal({
  children,
  isOpen,
  className,
  ...props
}) {
  const { shouldAnimate } = useOptimizedAnimations();
  
  if (!isOpen) return null;
  
  if (!shouldAnimate) {
    return (
      <div className={cn('fixed inset-0 z-50', className)} {...props}>
        {children}
      </div>
    );
  }
  
  return (
    <motion.div
      className={cn('fixed inset-0 z-50', className)}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      {...props}
    >
      {children}
    </motion.div>
  );
});

/**
 * Optimized modal content component
 */
export const OptimizedModalContent = memo(forwardRef(function OptimizedModalContent({
  children,
  className,
  ...props
}, ref) {
  const { shouldAnimate } = useOptimizedAnimations();
  
  if (!shouldAnimate) {
    return (
      <div ref={ref} className={className} {...props}>
        {children}
      </div>
    );
  }
  
  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ opacity: 0, scale: 0.95, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: 20 }}
      transition={{
        type: "spring",
        stiffness: 300,
        damping: 25
      }}
      {...props}
    >
      {children}
    </motion.div>
  );
}));
