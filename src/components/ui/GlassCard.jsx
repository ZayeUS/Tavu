import React from 'react';
import { cn } from '@/lib/utils';

const GlassCard = React.forwardRef(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      'bg-glass backdrop-blur-xl border border-white/20 rounded-2xl shadow-lg',
      className
    )}
    {...props}
  />
));

GlassCard.displayName = 'GlassCard';

export { GlassCard };
