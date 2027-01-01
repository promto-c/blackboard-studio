import React from 'react';
import { cn } from './cn';
import type { FeedbackTone } from './feedbackTone';
import { BUTTON_BASE_CLASS, BUTTON_GHOST_CLASS } from './buttonStyles';

export type ButtonVariant = 'soft' | 'raised' | 'solid' | 'outline' | 'ghost';
export type ButtonSize = 'sm' | 'md';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  tone?: FeedbackTone;
  size?: ButtonSize;
  /** Visual active/filter state without changing the button's native semantics. */
  selected?: boolean;
}

export interface ButtonStyleOptions {
  variant?: ButtonVariant;
  tone?: FeedbackTone;
  size?: ButtonSize;
  selected?: boolean;
  className?: string;
}

const variantClasses: Record<ButtonVariant, string> = {
  soft: 'bb-button-soft',
  raised: 'bb-button-raised',
  solid: 'bb-button-solid',
  outline: 'bb-button-outline',
  ghost: BUTTON_GHOST_CLASS,
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'bb-control-sm min-h-7 gap-1 px-2.5 py-1 text-[11px]',
  md: 'min-h-8 gap-1.5 px-2.5 py-1.5 text-xs',
};

export const getButtonClassName = ({
  variant = 'soft',
  tone = 'neutral',
  size = 'md',
  selected = false,
  className,
}: ButtonStyleOptions = {}): string =>
  cn(
    BUTTON_BASE_CLASS,
    variantClasses[variant],
    tone !== 'neutral' && 'bb-action-tone-' + tone,
    sizeClasses[size],
    selected && 'bb-button-selected',
    className,
  );

/**
 * Shared text/action button.
 *
 * Use IconButton for icon-only actions and ToggleButton for pressed/unpressed controls.
 */
// Keep displayName initialization inside a pure factory so unused exports can be tree-shaken.
export const Button = /* @__PURE__ */ (() => {
  const component = React.forwardRef<HTMLButtonElement, ButtonProps>(
    (
      {
        variant = 'soft',
        tone = 'neutral',
        size = 'md',
        selected = false,
        type = 'button',
        className,
        children,
        ...props
      },
      ref,
    ) => (
      <button
        {...props}
        ref={ref}
        type={type}
        data-selected={selected ? '' : undefined}
        data-variant={variant}
        data-tone={tone}
        className={getButtonClassName({ variant, tone, size, selected, className })}
      >
        {children}
      </button>
    ),
  );
  component.displayName = 'Button';
  return component;
})();
