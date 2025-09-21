"use client";

import { memo, forwardRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSwipeToReply, usePullToRefresh } from '@/hooks/use-touch-gestures';
import { usePerformanceOptimizations } from '@/hooks/use-performance-optimizations';
import { Reply, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * Swipe-to-reply message component
 */
export const SwipeToReplyMessage = memo(forwardRef(function SwipeToReplyMessage({
  children,
  onReply,
  className,
  threshold = 100,
  ...props
}, ref) {
  const { isMobile } = usePerformanceOptimizations();
  const { 
    touchHandlers, 
    swipeDistance, 
    isSwipeActive, 
    shouldReply 
  } = useSwipeToReply({
    onReply,
    threshold
  });

  if (!isMobile) {
    return (
      <div ref={ref} className={className} {...props}>
        {children}
      </div>
    );
  }

  return (
    <div
      ref={ref}
      className={cn('relative overflow-hidden', className)}
      {...touchHandlers}
      {...props}
    >
      {/* Swipe indicator */}
      <AnimatePresence>
        {isSwipeActive && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="absolute left-0 top-0 bottom-0 flex items-center justify-center bg-primary/10 backdrop-blur-sm z-10"
            style={{ width: Math.min(swipeDistance, 80) }}
          >
            <motion.div
              animate={{ 
                scale: shouldReply ? 1.2 : 1,
                rotate: shouldReply ? 360 : 0
              }}
              transition={{ duration: 0.2 }}
              className="p-2 rounded-full bg-primary/20"
            >
              <Reply className="h-4 w-4 text-primary" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Message content */}
      <motion.div
        animate={{ 
          x: isSwipeActive ? Math.min(swipeDistance, 80) : 0 
        }}
        transition={{ type: "spring", stiffness: 300, damping: 25 }}
        className="relative z-20"
      >
        {children}
      </motion.div>
    </div>
  );
}));

/**
 * Pull-to-refresh container
 */
export const PullToRefreshContainer = memo(forwardRef(function PullToRefreshContainer({
  children,
  onRefresh,
  className,
  threshold = 80,
  ...props
}, ref) {
  const { isMobile } = usePerformanceOptimizations();
  const { 
    touchHandlers, 
    pullDistance, 
    isRefreshing, 
    shouldRefresh 
  } = usePullToRefresh({
    onRefresh,
    threshold
  });

  if (!isMobile) {
    return (
      <div ref={ref} className={className} {...props}>
        {children}
      </div>
    );
  }

  return (
    <div
      ref={ref}
      className={cn('relative overflow-hidden', className)}
      {...touchHandlers}
      {...props}
    >
      {/* Pull indicator */}
      <AnimatePresence>
        {(pullDistance > 0 || isRefreshing) && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="absolute top-0 left-0 right-0 flex items-center justify-center bg-background/80 backdrop-blur-sm border-b border-border/50 z-10"
            style={{ height: Math.min(pullDistance, 60) }}
          >
            <motion.div
              animate={{ 
                scale: shouldRefresh ? 1.2 : 1,
                rotate: isRefreshing ? 360 : 0
              }}
              transition={{ 
                scale: { duration: 0.2 },
                rotate: { duration: 1, repeat: isRefreshing ? Infinity : 0, ease: "linear" }
              }}
              className="p-2 rounded-full bg-primary/20"
            >
              <RefreshCw className="h-4 w-4 text-primary" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Content */}
      <motion.div
        animate={{ 
          y: pullDistance > 0 ? Math.min(pullDistance, 60) : 0 
        }}
        transition={{ type: "spring", stiffness: 300, damping: 25 }}
        className="relative z-20"
      >
        {children}
      </motion.div>
    </div>
  );
}));

/**
 * Swipeable card component
 */
export const SwipeableCard = memo(forwardRef(function SwipeableCard({
  children,
  onSwipeLeft,
  onSwipeRight,
  leftAction,
  rightAction,
  className,
  threshold = 100,
  ...props
}, ref) {
  const { isMobile } = usePerformanceOptimizations();
  const { gestureState, touchHandlers } = useSwipeToReply({
    onReply: () => {
      if (gestureState.direction === 'left' && onSwipeLeft) {
        onSwipeLeft();
      } else if (gestureState.direction === 'right' && onSwipeRight) {
        onSwipeRight();
      }
    },
    threshold
  });

  if (!isMobile) {
    return (
      <div ref={ref} className={className} {...props}>
        {children}
      </div>
    );
  }

  const isSwipeActive = Math.abs(gestureState.deltaX) > 20;
  const swipeDirection = gestureState.direction;

  return (
    <div
      ref={ref}
      className={cn('relative overflow-hidden', className)}
      {...touchHandlers}
      {...props}
    >
      {/* Left action indicator */}
      <AnimatePresence>
        {isSwipeActive && swipeDirection === 'right' && rightAction && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="absolute left-0 top-0 bottom-0 flex items-center justify-center bg-green-500/10 backdrop-blur-sm z-10"
            style={{ width: Math.min(Math.abs(gestureState.deltaX), 80) }}
          >
            <motion.div
              animate={{ 
                scale: Math.abs(gestureState.deltaX) > threshold ? 1.2 : 1
              }}
              transition={{ duration: 0.2 }}
              className="p-2 rounded-full bg-green-500/20"
            >
              {rightAction}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Right action indicator */}
      <AnimatePresence>
        {isSwipeActive && swipeDirection === 'left' && leftAction && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="absolute right-0 top-0 bottom-0 flex items-center justify-center bg-red-500/10 backdrop-blur-sm z-10"
            style={{ width: Math.min(Math.abs(gestureState.deltaX), 80) }}
          >
            <motion.div
              animate={{ 
                scale: Math.abs(gestureState.deltaX) > threshold ? 1.2 : 1
              }}
              transition={{ duration: 0.2 }}
              className="p-2 rounded-full bg-red-500/20"
            >
              {leftAction}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Card content */}
      <motion.div
        animate={{ 
          x: isSwipeActive ? gestureState.deltaX * 0.3 : 0 
        }}
        transition={{ type: "spring", stiffness: 300, damping: 25 }}
        className="relative z-20"
      >
        {children}
      </motion.div>
    </div>
  );
}));

/**
 * Touch feedback component
 */
export const TouchFeedback = memo(forwardRef(function TouchFeedback({
  children,
  className,
  feedbackColor = 'primary',
  ...props
}, ref) {
  const { isMobile } = usePerformanceOptimizations();
  const [isPressed, setIsPressed] = useState(false);

  if (!isMobile) {
    return (
      <div ref={ref} className={className} {...props}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      ref={ref}
      className={cn('relative', className)}
      onTouchStart={() => setIsPressed(true)}
      onTouchEnd={() => setIsPressed(false)}
      onTouchCancel={() => setIsPressed(false)}
      animate={{
        scale: isPressed ? 0.95 : 1,
        opacity: isPressed ? 0.8 : 1
      }}
      transition={{ duration: 0.1 }}
      {...props}
    >
      {children}
      
      {/* Ripple effect */}
      <AnimatePresence>
        {isPressed && (
          <motion.div
            initial={{ scale: 0, opacity: 0.3 }}
            animate={{ scale: 1, opacity: 0 }}
            exit={{ scale: 1, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className={cn(
              'absolute inset-0 rounded-full pointer-events-none',
              `bg-${feedbackColor}/20`
            )}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}));
