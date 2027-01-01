import React from 'react';
import { cn } from './cn';

export interface NavigationCardSurfaceProps extends React.HTMLAttributes<HTMLDivElement> {}

/** Shared smoked-glass appearance for cards that open content, not select it. */
export const NavigationCardSurface = React.forwardRef<HTMLDivElement, NavigationCardSurfaceProps>(
  ({ className, style, ...props }, ref) => (
    <div
      {...props}
      ref={ref}
      className={cn(
        'bb-soft-surface-elevation min-w-0 rounded-xl border-0 bg-white/[0.043] backdrop-blur-[14px] transition-colors duration-200 hover:bg-white/[0.074] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-300/35',
        className,
      )}
      style={style}
    />
  ),
);

NavigationCardSurface.displayName = 'NavigationCardSurface';
