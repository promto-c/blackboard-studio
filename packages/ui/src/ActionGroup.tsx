import React from 'react';
import type { BadgeButtonVariant } from './Badge';
import { cn } from './cn';
import { BADGE_ACTION_SIZE_CLASSES, type BadgeActionSize } from './badgeActionSize';
import type { FeedbackTone } from './feedbackTone';
import type { InlineNoticeSurface } from './InlineNotice';

export type ActionGroupVariant = Exclude<BadgeButtonVariant, 'ghost' | 'dashed'>;

type ActionGroupName =
  | { 'aria-label': string; 'aria-labelledby'?: string }
  | { 'aria-labelledby': string; 'aria-label'?: string };

export type ActionGroupProps = Omit<
  React.HTMLAttributes<HTMLDivElement>,
  'role' | 'aria-label' | 'aria-labelledby'
> &
  ActionGroupName & {
    /** A single shared surface for independent actions, not an exclusive selection. */
    variant?: ActionGroupVariant;
    /** Auto follows the global solid/glass panel preference. */
    surface?: InlineNoticeSurface;
    tone?: FeedbackTone;
    /** Shared BadgeButton geometry: sm 20px, md 24px, lg 28px. */
    size?: BadgeActionSize;
    /** Split gives the first primary action more text inset, leaving other slots compact. */
    layout?: 'compact' | 'split';
  };

/**
 * Groups adjacent BadgeButton variant="ghost" actions into one raised surface.
 * Popover triggers wrapping a BadgeButton also occupy a single joined slot.
 *
 * Use a descriptive aria-label (or aria-labelledby). Actions remain native
 * buttons with independent focus, disabled states and click handlers. Use
 * SegmentedControl for exclusive choices and SplitButton for an action + menu.
 */
export const ActionGroup = React.forwardRef<HTMLDivElement, ActionGroupProps>(
  (
    {
      variant = 'raised',
      surface = 'auto',
      tone = 'neutral',
      size = 'sm',
      layout = 'compact',
      className,
      children,
      ...props
    },
    ref,
  ) => (
    <div
      {...props}
      ref={ref}
      role="group"
      data-variant={variant}
      data-surface={surface}
      data-tone={tone}
      data-size={size}
      data-layout={layout}
      className={cn(
        'bb-feedback bb-action-group inline-flex min-w-0 shrink-0 items-stretch overflow-hidden rounded-md border-0',
        BADGE_ACTION_SIZE_CLASSES[size].geometry,
        className,
      )}
    >
      {children}
    </div>
  ),
);

ActionGroup.displayName = 'ActionGroup';
