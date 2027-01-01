import React from 'react';
import { cn } from './cn';
import type { FeedbackTone } from './feedbackTone';

export type InlineNoticeTone = Exclude<FeedbackTone, 'accent'>;
export type InlineNoticeSurface = 'auto' | 'solid' | 'glass';

export interface InlineNoticeProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Visual meaning only. Consumers control the announcement role as appropriate. */
  tone?: InlineNoticeTone;
  /** Auto follows the global Frosted/Solid panel style for every semantic tone. */
  surface?: InlineNoticeSurface;
}

/** Borderless, softly elevated inline feedback; not a badge, button, or blocking dialog. */
export const InlineNotice = React.forwardRef<HTMLDivElement, InlineNoticeProps>(
  ({ tone = 'info', surface = 'auto', className, style, children, ...props }, ref) => (
    <div
      {...props}
      ref={ref}
      data-tone={tone}
      data-surface={surface}
      className={cn(
        'bb-feedback min-w-0 rounded-lg border-0 px-2.5 py-2 text-[11px] leading-4 break-words',
        className,
      )}
      style={style}
    >
      {children}
    </div>
  ),
);

InlineNotice.displayName = 'InlineNotice';
