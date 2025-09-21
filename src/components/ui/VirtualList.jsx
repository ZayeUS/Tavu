"use client";

import { useState, useEffect, useRef, useCallback, useMemo, memo } from 'react';
import { usePerformanceOptimizations } from '@/hooks/use-performance-optimizations';
import { cn } from '@/lib/utils';

/**
 * Virtual scrolling component for better performance with large lists
 * Only renders visible items plus a small buffer
 */
export const VirtualList = memo(function VirtualList({
  items = [],
  itemHeight = 60,
  containerHeight = 400,
  renderItem,
  className = '',
  overscan = 5,
  ...props
}) {
  const [scrollTop, setScrollTop] = useState(0);
  const containerRef = useRef(null);
  const { getVisibleItems, isMobile } = usePerformanceOptimizations();

  // Calculate visible range
  const visibleRange = useMemo(() => {
    const startIndex = Math.floor(scrollTop / itemHeight);
    const endIndex = Math.min(
      items.length - 1,
      Math.ceil((scrollTop + containerHeight) / itemHeight)
    );
    
    return { startIndex, endIndex };
  }, [scrollTop, itemHeight, containerHeight, items.length]);

  // Get visible items with buffer
  const visibleItems = useMemo(() => {
    const buffer = isMobile ? 3 : overscan;
    const startIndex = Math.max(0, visibleRange.startIndex - buffer);
    const endIndex = Math.min(items.length - 1, visibleRange.endIndex + buffer);
    
    return items.slice(startIndex, endIndex + 1).map((item, index) => ({
      ...item,
      index: startIndex + index,
      top: (startIndex + index) * itemHeight
    }));
  }, [items, visibleRange, itemHeight, overscan, isMobile]);

  // Handle scroll events
  const handleScroll = useCallback((e) => {
    setScrollTop(e.target.scrollTop);
  }, []);

  // Throttled scroll handler for better performance
  const throttledScrollHandler = useMemo(
    () => {
      let timeoutId;
      return (e) => {
        if (timeoutId) return;
        timeoutId = setTimeout(() => {
          handleScroll(e);
          timeoutId = null;
        }, 16); // ~60fps
      };
    },
    [handleScroll]
  );

  // Calculate total height
  const totalHeight = items.length * itemHeight;

  // Don't virtualize if list is small
  if (items.length <= 20) {
    return (
      <div 
        ref={containerRef}
        className={cn('overflow-y-auto', className)}
        style={{ height: containerHeight }}
        {...props}
      >
        {items.map((item, index) => renderItem(item, index))}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={cn('overflow-y-auto', className)}
      style={{ height: containerHeight }}
      onScroll={throttledScrollHandler}
      {...props}
    >
      <div style={{ height: totalHeight, position: 'relative' }}>
        {visibleItems.map((item) => (
          <div
            key={item.id || item.index}
            style={{
              position: 'absolute',
              top: item.top,
              left: 0,
              right: 0,
              height: itemHeight
            }}
          >
            {renderItem(item, item.index)}
          </div>
        ))}
      </div>
    </div>
  );
});

/**
 * Hook for managing virtual list state
 */
export function useVirtualList(items, itemHeight, containerHeight) {
  const [scrollTop, setScrollTop] = useState(0);
  const { isMobile } = usePerformanceOptimizations();

  const visibleRange = useMemo(() => {
    const startIndex = Math.floor(scrollTop / itemHeight);
    const endIndex = Math.min(
      items.length - 1,
      Math.ceil((scrollTop + containerHeight) / itemHeight)
    );
    
    return { startIndex, endIndex };
  }, [scrollTop, itemHeight, containerHeight, items.length]);

  const visibleItems = useMemo(() => {
    const buffer = isMobile ? 3 : 5;
    const startIndex = Math.max(0, visibleRange.startIndex - buffer);
    const endIndex = Math.min(items.length - 1, visibleRange.endIndex + buffer);
    
    return items.slice(startIndex, endIndex + 1).map((item, index) => ({
      ...item,
      index: startIndex + index,
      top: (startIndex + index) * itemHeight
    }));
  }, [items, visibleRange, itemHeight, isMobile]);

  const totalHeight = items.length * itemHeight;

  return {
    visibleItems,
    totalHeight,
    setScrollTop,
    visibleRange
  };
}
