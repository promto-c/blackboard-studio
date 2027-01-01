import React from 'react';
import { cn } from './cn';

export interface ChoiceSurfaceProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Highlight a suggested action without implying that the choice is selected. */
  recommended?: boolean;
}

/**
 * Borderless action tile for an immediate choice (for example, an import mode).
 *
 * Callers own the option's content, action, recommendation label, and disabled
 * reason. Unlike a persistent selection tile, this does not render a checkmark
 * or set aria-pressed: clicking makes a choice rather than toggling state.
 */
export const ChoiceSurface = React.forwardRef<HTMLButtonElement, ChoiceSurfaceProps>(
  ({ recommended = false, type = 'button', className, style, children, ...props }, ref) => (
    <button
      {...props}
      ref={ref}
      type={type}
      data-recommended={recommended ? 'true' : undefined}
      className={cn(
        'bb-soft-surface-elevation group min-w-0 appearance-none rounded-xl border-0 bg-white/[0.035] text-left transition-colors duration-150',
        'hover:bg-white/[0.055] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-300/45 active:scale-[0.98]',
        'disabled:cursor-not-allowed disabled:opacity-45 disabled:active:scale-100 disabled:hover:bg-white/[0.035]',
        recommended &&
          'bg-primary-500/[0.115] hover:bg-primary-500/[0.15] disabled:hover:bg-primary-500/[0.115]',
        className,
      )}
      style={style}
    >
      {children}
    </button>
  ),
);

ChoiceSurface.displayName = 'ChoiceSurface';
