import React from 'react';
import { Tooltip } from './Tooltip';
import { cn } from './cn';
import type { BadgeActionSize } from './badgeActionSize';
import type { FeedbackTone } from './feedbackTone';

export type IconButtonSize = 'xs' | BadgeActionSize;
const sizeClasses: Record<IconButtonSize, string> = {
  xs: 'h-4 w-4',
  sm: 'h-5 w-5',
  md: 'h-6 w-6',
  lg: 'h-7 w-7',
};

type IconComponent = React.ComponentType<{
  'aria-hidden'?: boolean | 'true' | 'false';
  className?: string;
}>;

export interface IconButtonProps extends Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  'children'
> {
  icon: IconComponent;
  tooltip: string;
  variant?: 'ghost' | 'plain';
  size?: IconButtonSize;
  tone?: FeedbackTone;
  /** Visual pressed/active state. Keep semantic aria-pressed on the caller. */
  selected?: boolean;
  iconClassName?: string;
}

export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  (
    {
      icon: Icon,
      tooltip,
      variant = 'ghost',
      size = 'sm',
      tone = 'neutral',
      type = 'button',
      className,
      iconClassName,
      disabled,
      selected = false,
      'aria-label': ariaLabel,
      ...props
    },
    ref,
  ) => (
    <Tooltip content={tooltip} disabled={disabled}>
      <button
        {...props}
        ref={ref}
        type={type}
        disabled={disabled}
        aria-label={ariaLabel ?? tooltip}
        data-disabled={disabled ? '' : undefined}
        data-selected={selected ? '' : undefined}
        data-variant={variant}
        data-tone={tone}
        className={cn(
          'bb-action-surface bb-button-ghost inline-flex shrink-0 items-center justify-center rounded border-0 p-0 transition-colors focus-visible:[outline-style:solid] focus-visible:outline-1 focus-visible:outline-offset-1 focus-visible:[outline-color:rgb(var(--bb-color-accent-300)/0.78)] disabled:cursor-not-allowed disabled:opacity-50',
          sizeClasses[size],
          tone !== 'neutral' && `bb-action-tone-${tone}`,
          variant === 'plain' && 'bb-button-plain',
          selected && 'bb-button-selected',
          className,
        )}
      >
        <Icon
          aria-hidden="true"
          className={cn(size === 'xs' ? 'h-3 w-3' : 'h-4 w-4', iconClassName)}
        />
      </button>
    </Tooltip>
  ),
);

IconButton.displayName = 'IconButton';
