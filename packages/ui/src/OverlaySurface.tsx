import React from 'react';
import { cn } from './cn';
import type { FeedbackTone } from './feedbackTone';

export type OverlaySurfaceVariant = 'hud' | 'caption' | 'feedback';
export type OverlaySurfaceTone = Extract<FeedbackTone, 'error' | 'warning'>;

export interface OverlaySurfaceProps extends React.HTMLAttributes<HTMLDivElement> {
  /** HUD labels, readable media captions, or tinted playback feedback. */
  variant?: OverlaySurfaceVariant;
  /** Feedback-only semantic color. The caller owns announcements and error roles. */
  tone?: OverlaySurfaceTone;
}

/**
 * Borderless visual surface for timeline and media overlays.
 *
 * The caller owns position, playback state, hit testing, and live-region semantics.
 * This keeps the same subtle top highlight as ordinary feedback surfaces without
 * imposing a layout or a visible outer shadow on frames or track markers.
 */
export const OverlaySurface = React.forwardRef<HTMLDivElement, OverlaySurfaceProps>(
  ({ variant = 'hud', tone = 'warning', className, style, children, ...props }, ref) => (
    <div
      {...props}
      ref={ref}
      data-tone={variant === 'feedback' ? tone : undefined}
      className={cn(
        'bb-soft-surface-elevation min-w-0 rounded-lg border-0 px-2 py-1 text-[11px] leading-4 break-words',
        variant === 'feedback' && 'bb-feedback bb-overlay-feedback',
        variant === 'hud' && 'bb-overlay-hud',
        variant === 'caption' &&
          'bg-[#0d0e11]/[0.88] px-3 py-1.5 text-sm font-medium leading-snug text-[#ffffff] whitespace-pre-line [text-shadow:0_1px_2px_rgb(0_0_0/0.9)]',
        variant === 'feedback' && 'px-2.5 py-2',
        className,
      )}
      style={style}
    >
      {children}
    </div>
  ),
);

OverlaySurface.displayName = 'OverlaySurface';
