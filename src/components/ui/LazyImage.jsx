"use client";

import { memo, forwardRef } from 'react';
import Image from 'next/image';
import { useLazyLoading, useProgressiveImage } from '@/hooks/use-lazy-loading';
import { usePerformanceOptimizations } from '@/hooks/use-performance-optimizations';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

/**
 * Lazy-loaded image component with progressive loading
 */
export const LazyImage = memo(forwardRef(function LazyImage({
  src,
  alt = '',
  width,
  height,
  className = '',
  placeholder = '/placeholder-image.png',
  quality = 75,
  priority = false,
  sizes,
  ...props
}, ref) {
  const { isMobile, isLowEndDevice } = usePerformanceOptimizations();
  const { elementRef, isIntersecting, hasLoaded } = useLazyLoading({
    threshold: 0.1,
    rootMargin: '50px',
    triggerOnce: true
  });
  
  const { src: imageSrc, isLoaded, isError } = useProgressiveImage(
    isIntersecting ? src : null,
    placeholder
  );

  // On mobile or low-end devices, load immediately
  const shouldLoad = priority || isMobile || isLowEndDevice || hasLoaded;

  // Optimize quality for mobile
  const optimizedQuality = isMobile || isLowEndDevice ? 60 : quality;

  // Optimize sizes for mobile
  const optimizedSizes = isMobile 
    ? '(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw'
    : sizes;

  if (isError) {
    return (
      <div 
        ref={ref}
        className={cn(
          'flex items-center justify-center bg-muted text-muted-foreground',
          className
        )}
        style={{ width, height }}
        {...props}
      >
        <span className="text-sm">Failed to load</span>
      </div>
    );
  }

  return (
    <div
      ref={elementRef}
      className={cn('relative overflow-hidden', className)}
      style={{ width, height }}
      {...props}
    >
      {/* Loading skeleton */}
      {!shouldLoad && (
        <Skeleton className="absolute inset-0" />
      )}
      
      {/* Progressive image */}
      {shouldLoad && (
        <Image
          ref={ref}
          src={imageSrc}
          alt={alt}
          width={width}
          height={height}
          quality={optimizedQuality}
          sizes={optimizedSizes}
          className={cn(
            'transition-opacity duration-300',
            isLoaded ? 'opacity-100' : 'opacity-0'
          )}
          onLoad={() => {
            // Image loaded successfully
          }}
          onError={() => {
            // Error handled by useProgressiveImage
          }}
        />
      )}
    </div>
  );
}));

/**
 * Lazy-loaded avatar component
 */
export const LazyAvatar = memo(forwardRef(function LazyAvatar({
  src,
  alt = '',
  size = 40,
  className = '',
  fallback,
  ...props
}, ref) {
  const { elementRef, isIntersecting } = useLazyLoading({
    threshold: 0.1,
    rootMargin: '20px',
    triggerOnce: true
  });

  const { src: imageSrc, isLoaded, isError } = useProgressiveImage(
    isIntersecting ? src : null,
    null
  );

  if (isError || !imageSrc) {
    return (
      <div
        ref={ref}
        className={cn(
          'flex items-center justify-center bg-muted text-muted-foreground rounded-full',
          className
        )}
        style={{ width: size, height: size }}
        {...props}
      >
        {fallback || <span className="text-sm font-medium">{alt?.[0]?.toUpperCase()}</span>}
      </div>
    );
  }

  return (
    <div
      ref={elementRef}
      className={cn('relative overflow-hidden rounded-full', className)}
      style={{ width: size, height: size }}
      {...props}
    >
      <Image
        ref={ref}
        src={imageSrc}
        alt={alt}
        width={size}
        height={size}
        quality={60}
        className={cn(
          'transition-opacity duration-200',
          isLoaded ? 'opacity-100' : 'opacity-0'
        )}
      />
    </div>
  );
}));

/**
 * Lazy-loaded background image component
 */
export const LazyBackgroundImage = memo(forwardRef(function LazyBackgroundImage({
  src,
  alt = '',
  className = '',
  children,
  ...props
}, ref) {
  const { elementRef, isIntersecting } = useLazyLoading({
    threshold: 0.1,
    rootMargin: '100px',
    triggerOnce: true
  });

  const { src: imageSrc, isLoaded } = useProgressiveImage(
    isIntersecting ? src : null,
    null
  );

  return (
    <div
      ref={elementRef}
      className={cn('relative overflow-hidden', className)}
      {...props}
    >
      {/* Background image */}
      {imageSrc && (
        <div
          className={cn(
            'absolute inset-0 bg-cover bg-center bg-no-repeat transition-opacity duration-500',
            isLoaded ? 'opacity-100' : 'opacity-0'
          )}
          style={{
            backgroundImage: `url(${imageSrc})`
          }}
          aria-label={alt}
        />
      )}
      
      {/* Content */}
      <div ref={ref} className="relative z-10">
        {children}
      </div>
    </div>
  );
}));

/**
 * Lazy-loaded gallery component
 */
export const LazyGallery = memo(function LazyGallery({
  images = [],
  className = '',
  itemClassName = '',
  ...props
}) {
  const { isMobile } = usePerformanceOptimizations();

  return (
    <div className={cn('grid gap-4', className)} {...props}>
      {images.map((image, index) => (
        <LazyImage
          key={image.id || index}
          src={image.src}
          alt={image.alt || ''}
          width={image.width || 300}
          height={image.height || 200}
          className={cn('rounded-lg', itemClassName)}
          priority={index < 2} // Prioritize first 2 images
        />
      ))}
    </div>
  );
});
