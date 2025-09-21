"use client";

import { useState, useCallback, memo } from 'react';
import Image from 'next/image';
import { usePerformanceOptimizations } from '@/hooks/use-performance-optimizations';
import { cn } from '@/lib/utils';

/**
 * Optimized image component that adapts to device capabilities
 * Provides better performance on mobile and low-end devices
 */
export const OptimizedImage = memo(function OptimizedImage({
  src,
  alt = '',
  width,
  height,
  className = '',
  priority = false,
  placeholder = 'blur',
  blurDataURL,
  sizes,
  quality,
  ...props
}) {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const { getImageProps, isMobile, isLowEndDevice } = usePerformanceOptimizations();

  const handleLoad = useCallback(() => {
    setIsLoading(false);
  }, []);

  const handleError = useCallback(() => {
    setHasError(true);
    setIsLoading(false);
  }, []);

  // Get optimized image properties based on device capabilities
  const optimizedProps = getImageProps(src, alt);

  // Determine if we should use lazy loading
  const shouldLazyLoad = !priority && !isMobile;

  // Optimize quality based on device
  const optimizedQuality = quality || (isMobile || isLowEndDevice ? 75 : 90);

  // Optimize sizes for mobile
  const optimizedSizes = sizes || (isMobile 
    ? '(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw'
    : '(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw'
  );

  if (hasError) {
    return (
      <div 
        className={cn(
          'flex items-center justify-center bg-muted text-muted-foreground',
          className
        )}
        style={{ width, height }}
      >
        <span className="text-sm">Failed to load image</span>
      </div>
    );
  }

  return (
    <div className={cn('relative overflow-hidden', className)}>
      {isLoading && (
        <div 
          className="absolute inset-0 bg-muted animate-pulse"
          style={{ width, height }}
        />
      )}
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        quality={optimizedQuality}
        loading={shouldLazyLoad ? 'lazy' : 'eager'}
        priority={priority}
        placeholder={placeholder}
        blurDataURL={blurDataURL}
        sizes={optimizedSizes}
        onLoad={handleLoad}
        onError={handleError}
        className={cn(
          'transition-opacity duration-300',
          isLoading ? 'opacity-0' : 'opacity-100'
        )}
        {...props}
      />
    </div>
  );
});
