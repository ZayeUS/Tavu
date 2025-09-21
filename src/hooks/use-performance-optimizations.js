import { useCallback, useMemo, useRef, useEffect } from 'react';
import { useMobilePerformance } from './use-mobile-performance';

/**
 * Hook that provides performance optimizations based on device capabilities
 * Combines mobile performance detection with React optimization utilities
 */
export function usePerformanceOptimizations() {
  const { isMobile, isLowEndDevice, prefersReducedMotion } = useMobilePerformance();
  const timeoutRefs = useRef(new Set());

  // Cleanup timeouts on unmount
  useEffect(() => {
    return () => {
      timeoutRefs.current.forEach(timeout => clearTimeout(timeout));
    };
  }, []);

  // Optimized debounce function that cleans up timeouts
  const debounce = useCallback((func, delay) => {
    return (...args) => {
      // Clear existing timeout for this function
      const existingTimeout = timeoutRefs.current.values().next().value;
      if (existingTimeout) {
        clearTimeout(existingTimeout);
        timeoutRefs.current.delete(existingTimeout);
      }

      const timeout = setTimeout(() => {
        func(...args);
        timeoutRefs.current.delete(timeout);
      }, delay);
      
      timeoutRefs.current.add(timeout);
    };
  }, []);

  // Optimized throttle function
  const throttle = useCallback((func, delay) => {
    let lastCall = 0;
    return (...args) => {
      const now = Date.now();
      if (now - lastCall >= delay) {
        lastCall = now;
        func(...args);
      }
    };
  }, []);

  // Memoized performance settings
  const performanceSettings = useMemo(() => ({
    // Reduce animation complexity on mobile/low-end devices
    animationDuration: isMobile || isLowEndDevice ? 0.15 : 0.3,
    animationStagger: isMobile || isLowEndDevice ? 0.05 : 0.1,
    
    // Reduce list item rendering on mobile
    maxListItems: isMobile ? 20 : 50,
    virtualScrollThreshold: isMobile ? 10 : 25,
    
    // Image optimization settings
    imageQuality: isMobile || isLowEndDevice ? 75 : 90,
    imageLazyLoad: true,
    
    // Network optimization
    requestTimeout: isMobile ? 8000 : 10000,
    retryAttempts: isMobile ? 2 : 3,
    
    // Memory optimization
    cacheSize: isMobile ? 50 : 100,
    cleanupInterval: isMobile ? 30000 : 60000, // 30s vs 60s
  }), [isMobile, isLowEndDevice]);

  // Optimized scroll handler
  const createScrollHandler = useCallback((callback, delay = 16) => {
    if (isMobile || isLowEndDevice) {
      return throttle(callback, delay);
    }
    return callback;
  }, [isMobile, isLowEndDevice, throttle]);

  // Optimized resize handler
  const createResizeHandler = useCallback((callback, delay = 100) => {
    return debounce(callback, delay);
  }, [debounce]);

  // Memory-efficient list rendering
  const getVisibleItems = useCallback((items, startIndex, endIndex) => {
    if (!items || items.length === 0) return [];
    
    const maxItems = performanceSettings.maxListItems;
    if (items.length <= maxItems) {
      return items.slice(startIndex, endIndex);
    }
    
    // For large lists, only render visible items plus buffer
    const buffer = isMobile ? 3 : 5;
    const safeStart = Math.max(0, startIndex - buffer);
    const safeEnd = Math.min(items.length, endIndex + buffer);
    
    return items.slice(safeStart, safeEnd);
  }, [performanceSettings.maxListItems, isMobile]);

  // Optimized image loading
  const getImageProps = useCallback((src, alt = '') => {
    return {
      src,
      alt,
      loading: performanceSettings.imageLazyLoad ? 'lazy' : 'eager',
      quality: performanceSettings.imageQuality,
      // Add mobile-specific optimizations
      ...(isMobile && {
        sizes: '(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw',
        placeholder: 'blur',
      }),
    };
  }, [performanceSettings, isMobile]);

  return {
    // Device capabilities
    isMobile,
    isLowEndDevice,
    prefersReducedMotion,
    
    // Performance utilities
    debounce,
    throttle,
    createScrollHandler,
    createResizeHandler,
    
    // Rendering optimizations
    getVisibleItems,
    getImageProps,
    
    // Performance settings
    performanceSettings,
  };
}
