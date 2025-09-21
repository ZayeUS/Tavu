import { useState, useEffect, useRef, useCallback } from 'react';
import { usePerformanceOptimizations } from './use-performance-optimizations';

/**
 * Hook for lazy loading images and components
 */
export function useLazyLoading(options = {}) {
  const {
    threshold = 0.1,
    rootMargin = '50px',
    triggerOnce = true
  } = options;
  
  const { isMobile } = usePerformanceOptimizations();
  const [isIntersecting, setIsIntersecting] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);
  const elementRef = useRef(null);

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    // On mobile, load immediately for better UX
    if (isMobile) {
      setIsIntersecting(true);
      setHasLoaded(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        const isVisible = entry.isIntersecting;
        setIsIntersecting(isVisible);
        
        if (isVisible && !hasLoaded) {
          setHasLoaded(true);
        }
        
        if (triggerOnce && isVisible) {
          observer.unobserve(element);
        }
      },
      {
        threshold,
        rootMargin
      }
    );

    observer.observe(element);

    return () => {
      observer.unobserve(element);
    };
  }, [threshold, rootMargin, triggerOnce, isMobile, hasLoaded]);

  return {
    elementRef,
    isIntersecting,
    hasLoaded
  };
}

/**
 * Hook for lazy loading with preloading
 */
export function useLazyLoadingWithPreload(options = {}) {
  const {
    preloadDistance = 200,
    ...lazyOptions
  } = options;
  
  const { isIntersecting, hasLoaded, elementRef } = useLazyLoading(lazyOptions);
  const [shouldPreload, setShouldPreload] = useState(false);

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        const rect = entry.boundingClientRect;
        const isNearViewport = rect.top < window.innerHeight + preloadDistance;
        setShouldPreload(isNearViewport);
      },
      {
        threshold: 0,
        rootMargin: `${preloadDistance}px`
      }
    );

    observer.observe(element);

    return () => {
      observer.unobserve(element);
    };
  }, [preloadDistance]);

  return {
    elementRef,
    isIntersecting,
    hasLoaded,
    shouldPreload
  };
}

/**
 * Hook for progressive image loading
 */
export function useProgressiveImage(src, placeholder) {
  const [imageSrc, setImageSrc] = useState(placeholder);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    if (!src) return;

    const img = new Image();
    
    img.onload = () => {
      setImageSrc(src);
      setIsLoaded(true);
    };
    
    img.onerror = () => {
      setIsError(true);
    };
    
    img.src = src;
  }, [src]);

  return {
    src: imageSrc,
    isLoaded,
    isError
  };
}

/**
 * Hook for lazy loading components with error boundaries
 */
export function useLazyComponent(importFunction, fallback = null) {
  const [Component, setComponent] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadComponent = useCallback(async () => {
    if (Component || isLoading) return;

    setIsLoading(true);
    setError(null);

    try {
      const importedModule = await importFunction();
      setComponent(() => importedModule.default || importedModule);
    } catch (err) {
      setError(err);
    } finally {
      setIsLoading(false);
    }
  }, [Component, isLoading]);

  return {
    Component,
    isLoading,
    error,
    loadComponent
  };
}

/**
 * Hook for lazy loading with retry mechanism
 */
export function useLazyLoadingWithRetry(importFunction, maxRetries = 3) {
  const [Component, setComponent] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  const loadComponent = useCallback(async () => {
    if (Component || isLoading) return;

    setIsLoading(true);
    setError(null);

    try {
      const importedModule = await importFunction();
      setComponent(() => importedModule.default || importedModule);
      setRetryCount(0);
    } catch (err) {
      if (retryCount < maxRetries) {
        setRetryCount(prev => prev + 1);
        // Retry after a delay
        setTimeout(() => {
          loadComponent();
        }, 1000 * (retryCount + 1));
      } else {
        setError(err);
      }
    } finally {
      setIsLoading(false);
    }
  }, [Component, isLoading, retryCount, maxRetries, importFunction]);

  const retry = useCallback(() => {
    setRetryCount(0);
    setError(null);
    loadComponent();
  }, [loadComponent]);

  return {
    Component,
    isLoading,
    error,
    retryCount,
    loadComponent,
    retry
  };
}

/**
 * Hook for lazy loading with priority
 */
export function usePriorityLazyLoading(importFunction, priority = 'normal') {
  const { isMobile } = usePerformanceOptimizations();
  const [Component, setComponent] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const loadComponent = async () => {
      if (Component || isLoading) return;

      setIsLoading(true);

      try {
        const importedModule = await importFunction();
        setComponent(() => importedModule.default || importedModule);
      } catch (error) {
        console.error('Failed to load component:', error);
      } finally {
        setIsLoading(false);
      }
    };

    // Load immediately for high priority or mobile
    if (priority === 'high' || isMobile) {
      loadComponent();
    } else {
      // Use requestIdleCallback for lower priority
      if (window.requestIdleCallback) {
        window.requestIdleCallback(loadComponent, { timeout: 2000 });
      } else {
        setTimeout(loadComponent, 100);
      }
    }
  }, [Component, isLoading, priority, isMobile, importFunction]);

  return {
    Component,
    isLoading
  };
}
