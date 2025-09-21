import { useRef, useCallback, useState, useEffect } from 'react';
import { usePerformanceOptimizations } from './use-performance-optimizations';

/**
 * Hook for handling touch gestures with performance optimizations
 */
export function useTouchGestures() {
  const { isMobile, throttle } = usePerformanceOptimizations();
  const [gestureState, setGestureState] = useState({
    isDragging: false,
    startX: 0,
    startY: 0,
    currentX: 0,
    currentY: 0,
    deltaX: 0,
    deltaY: 0,
    velocity: 0,
    direction: null
  });

  const touchRef = useRef(null);
  const lastTouchTime = useRef(0);
  const velocityTracker = useRef([]);

  // Throttled gesture handler
  const handleGesture = useCallback((gestureData) => {
    // This will be called by the gesture handlers
  }, []);

  const throttledGestureHandler = useCallback(
    throttle(handleGesture, 16), // ~60fps
    [handleGesture, throttle]
  );

  // Touch start handler
  const handleTouchStart = useCallback((e) => {
    if (!isMobile) return;
    
    const touch = e.touches[0];
    const now = Date.now();
    
    setGestureState(prev => ({
      ...prev,
      isDragging: true,
      startX: touch.clientX,
      startY: touch.clientY,
      currentX: touch.clientX,
      currentY: touch.clientY,
      deltaX: 0,
      deltaY: 0,
      velocity: 0,
      direction: null
    }));

    // Track velocity
    velocityTracker.current = [{
      x: touch.clientX,
      y: touch.clientY,
      time: now
    }];

    lastTouchTime.current = now;
  }, [isMobile]);

  // Touch move handler
  const handleTouchMove = useCallback((e) => {
    if (!isMobile || !gestureState.isDragging) return;
    
    const touch = e.touches[0];
    const now = Date.now();
    
    const deltaX = touch.clientX - gestureState.startX;
    const deltaY = touch.clientY - gestureState.startY;
    
    // Determine direction
    let direction = null;
    if (Math.abs(deltaX) > Math.abs(deltaY)) {
      direction = deltaX > 0 ? 'right' : 'left';
    } else {
      direction = deltaY > 0 ? 'down' : 'up';
    }

    // Track velocity
    velocityTracker.current.push({
      x: touch.clientX,
      y: touch.clientY,
      time: now
    });

    // Keep only recent velocity data (last 100ms)
    velocityTracker.current = velocityTracker.current.filter(
      point => now - point.time < 100
    );

    // Calculate velocity
    let velocity = 0;
    if (velocityTracker.current.length > 1) {
      const first = velocityTracker.current[0];
      const last = velocityTracker.current[velocityTracker.current.length - 1];
      const distance = Math.sqrt(
        Math.pow(last.x - first.x, 2) + Math.pow(last.y - first.y, 2)
      );
      const time = (last.time - first.time) / 1000;
      velocity = time > 0 ? distance / time : 0;
    }

    setGestureState(prev => ({
      ...prev,
      currentX: touch.clientX,
      currentY: touch.clientY,
      deltaX,
      deltaY,
      velocity,
      direction
    }));

    // Call throttled gesture handler
    throttledGestureHandler({
      type: 'move',
      deltaX,
      deltaY,
      velocity,
      direction,
      gestureState: { ...gestureState, deltaX, deltaY, velocity, direction }
    });
  }, [isMobile, gestureState, throttledGestureHandler]);

  // Touch end handler
  const handleTouchEnd = useCallback((e) => {
    if (!isMobile || !gestureState.isDragging) return;
    
    const now = Date.now();
    const duration = now - lastTouchTime.current;
    
    setGestureState(prev => ({
      ...prev,
      isDragging: false,
      deltaX: 0,
      deltaY: 0,
      velocity: 0,
      direction: null
    }));

    // Call gesture handler with end event
    throttledGestureHandler({
      type: 'end',
      deltaX: gestureState.deltaX,
      deltaY: gestureState.deltaY,
      velocity: gestureState.velocity,
      direction: gestureState.direction,
      duration,
      gestureState
    });

    // Clear velocity tracker
    velocityTracker.current = [];
  }, [isMobile, gestureState, throttledGestureHandler]);

  return {
    gestureState,
    touchHandlers: {
      onTouchStart: handleTouchStart,
      onTouchMove: handleTouchMove,
      onTouchEnd: handleTouchEnd
    },
    touchRef
  };
}

/**
 * Hook for swipe gestures
 */
export function useSwipeGesture({
  onSwipeLeft,
  onSwipeRight,
  onSwipeUp,
  onSwipeDown,
  threshold = 50,
  velocityThreshold = 0.3
}) {
  const { gestureState, touchHandlers } = useTouchGestures();

  const handleGesture = useCallback((gestureData) => {
    if (gestureData.type === 'end') {
      const { deltaX, deltaY, velocity, direction } = gestureData;
      
      // Check if gesture meets threshold requirements
      const meetsDistanceThreshold = Math.abs(deltaX) > threshold || Math.abs(deltaY) > threshold;
      const meetsVelocityThreshold = velocity > velocityThreshold;
      
      if (meetsDistanceThreshold || meetsVelocityThreshold) {
        switch (direction) {
          case 'left':
            onSwipeLeft?.(gestureData);
            break;
          case 'right':
            onSwipeRight?.(gestureData);
            break;
          case 'up':
            onSwipeUp?.(gestureData);
            break;
          case 'down':
            onSwipeDown?.(gestureData);
            break;
        }
      }
    }
  }, [onSwipeLeft, onSwipeRight, onSwipeUp, onSwipeDown, threshold, velocityThreshold]);

  // Override the gesture handler
  useEffect(() => {
    // This would need to be integrated with the useTouchGestures hook
    // For now, we'll handle it in the component
  }, [handleGesture]);

  return {
    gestureState,
    touchHandlers
  };
}

/**
 * Hook for pull-to-refresh gesture
 */
export function usePullToRefresh({
  onRefresh,
  threshold = 80,
  resistance = 0.5
}) {
  const { gestureState, touchHandlers } = useTouchGestures();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [pullDistance, setPullDistance] = useState(0);

  const handleGesture = useCallback((gestureData) => {
    if (gestureData.type === 'move' && gestureData.direction === 'down') {
      // Apply resistance to pull distance
      const resistanceDistance = gestureData.deltaY * resistance;
      setPullDistance(Math.max(0, resistanceDistance));
    } else if (gestureData.type === 'end') {
      if (pullDistance > threshold && !isRefreshing) {
        setIsRefreshing(true);
        onRefresh?.().finally(() => {
          setIsRefreshing(false);
          setPullDistance(0);
        });
      } else {
        setPullDistance(0);
      }
    }
  }, [pullDistance, threshold, resistance, isRefreshing, onRefresh]);

  return {
    gestureState,
    touchHandlers,
    pullDistance,
    isRefreshing,
    shouldRefresh: pullDistance > threshold
  };
}

/**
 * Hook for swipe-to-reply gesture
 */
export function useSwipeToReply({
  onReply,
  threshold = 100,
  resistance = 0.3
}) {
  const { gestureState, touchHandlers } = useTouchGestures();
  const [swipeDistance, setSwipeDistance] = useState(0);
  const [isSwipeActive, setIsSwipeActive] = useState(false);

  const handleGesture = useCallback((gestureData) => {
    if (gestureData.type === 'move' && gestureData.direction === 'right') {
      // Apply resistance to swipe distance
      const resistanceDistance = gestureData.deltaX * resistance;
      setSwipeDistance(Math.max(0, resistanceDistance));
      setIsSwipeActive(resistanceDistance > 20);
    } else if (gestureData.type === 'end') {
      if (swipeDistance > threshold) {
        onReply?.();
      }
      setSwipeDistance(0);
      setIsSwipeActive(false);
    }
  }, [swipeDistance, threshold, resistance, onReply]);

  return {
    gestureState,
    touchHandlers,
    swipeDistance,
    isSwipeActive,
    shouldReply: swipeDistance > threshold
  };
}
