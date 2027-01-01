import React from 'react';
import { cn } from './cn';
import { BADGE_ACTION_SIZE_CLASSES, type BadgeActionSize } from './badgeActionSize';
import type { FeedbackTone } from './feedbackTone';
import type { InlineNoticeSurface } from './InlineNotice';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Semantic status tone. Destructive buttons use Button tone="error". */
  tone?: FeedbackTone;
  /** Auto follows the global Frosted/Solid Panel style; explicit surfaces override it. */
  surface?: InlineNoticeSurface;
  /** Compact (sm), standard (md), and prominent (lg) static badge geometry. */
  size?: 'sm' | 'md' | 'lg';
  /** Render text in uppercase with letter-spacing */
  uppercase?: boolean;
  /** Truncate long content with ellipsis */
  truncate?: boolean;
  /** Prevent the badge from shrinking in a flex container */
  shrink?: boolean;
}

const sizeStyles: Record<NonNullable<BadgeProps['size']>, string> = {
  sm: 'px-1.5 py-0.5 text-[9px]',
  md: 'px-2.5 py-1 text-[11px]',
  lg: 'px-3 py-1.5 text-xs',
};

interface BadgeClassOptions {
  size: NonNullable<BadgeProps['size']>;
  uppercase?: boolean;
  shrink?: boolean;
  className?: string;
}

/** One visual source of truth for static badges and badge-style actions. */
const getBadgeClassName = ({
  size,
  uppercase = false,
  shrink = false,
  className,
}: BadgeClassOptions): string =>
  cn(
    'bb-feedback inline-flex min-w-0 max-w-full items-center rounded-md border-0 font-medium',
    sizeStyles[size],
    uppercase && 'uppercase tracking-[0.12em]',
    shrink && 'shrink-0',
    className,
  );

/** Compact status indicator using the same borderless feedback tones as InlineNotice. */
// Keep displayName initialization inside a pure factory so unused exports can be tree-shaken.
export const Badge = /* @__PURE__ */ (() => {
  const component = React.forwardRef<HTMLSpanElement, BadgeProps>(
    (
      {
        children,
        tone = 'neutral',
        surface = 'auto',
        size = 'sm',
        uppercase = false,
        truncate = false,
        shrink = false,
        className = '',
        style,
        ...props
      },
      ref,
    ) => (
      <span
        {...props}
        ref={ref}
        data-tone={tone}
        data-surface={surface}
        className={getBadgeClassName({
          size,
          uppercase,
          shrink,
          className: cn(tone === 'warning' && 'bb-warning-emphasis', className),
        })}
        style={style}
      >
        {truncate ? <span className="min-w-0 truncate">{children}</span> : children}
      </span>
    ),
  );
  component.displayName = 'Badge';
  return component;
})();

/**
 * A badge-sized native action, without the full-height/glass treatment of Button.
 * At rest it uses the exact Badge tones/elevation; hover and focus signal interactivity.
 */
export type BadgeButtonVariant = 'soft' | 'flat' | 'raised' | 'recessed' | 'ghost' | 'dashed';

type BadgeButtonAppearance =
  | {
      /** Filled appearance; soft is the existing default micro-elevation. */
      variant?: 'soft' | 'flat' | 'raised' | 'recessed';
      /** Background material; auto follows the global Panel style. */
      surface?: InlineNoticeSurface;
    }
  | {
      /** Transparent actions have no material or elevation setting. */
      variant: 'ghost' | 'dashed';
      surface?: never;
    };

export type BadgeButtonProps = Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'size'> & {
  tone?: BadgeProps['tone'];
  size?: BadgeActionSize;
} & BadgeButtonAppearance;

/** Share BadgeButton geometry and micro-elevation with native dropdown triggers. */
export const getBadgeButtonClassName = ({
  size = 'sm',
  className,
}: {
  size?: BadgeActionSize;
  className?: string;
} = {}): string =>
  cn(
    'bb-feedback bb-badge-button inline-flex min-w-0 max-w-full shrink-0 items-center justify-center gap-1 rounded-md border-0 font-medium',
    'min-h-5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 disabled:cursor-not-allowed disabled:opacity-45',
    BADGE_ACTION_SIZE_CLASSES[size].geometry,
    BADGE_ACTION_SIZE_CLASSES[size].padding,
    className,
  );

export const BadgeButton = /* @__PURE__ */ (() => {
  const component = React.forwardRef<HTMLButtonElement, BadgeButtonProps>(
    (
      {
        tone = 'neutral',
        size = 'sm',
        surface = 'auto',
        variant = 'soft',
        type = 'button',
        className,
        style,
        children,
        ...props
      },
      ref,
    ) => (
      <button
        {...props}
        ref={ref}
        type={type}
        data-tone={tone}
        data-surface={surface}
        data-variant={variant}
        data-size={size}
        className={getBadgeButtonClassName({ size, className })}
        style={style}
      >
        {children}
      </button>
    ),
  );
  component.displayName = 'BadgeButton';
  return component;
})();

/** Native link for badge-sized navigation and download actions. */
export type BadgeLinkProps = React.AnchorHTMLAttributes<HTMLAnchorElement> & {
  tone?: BadgeProps['tone'];
  size?: BadgeActionSize;
} & BadgeButtonAppearance;

export const BadgeLink = /* @__PURE__ */ (() => {
  const component = React.forwardRef<HTMLAnchorElement, BadgeLinkProps>(
    (
      {
        tone = 'neutral',
        size = 'sm',
        surface = 'auto',
        variant = 'soft',
        className,
        children,
        ...props
      },
      ref,
    ) => (
      <a
        {...props}
        ref={ref}
        data-tone={tone}
        data-surface={surface}
        data-variant={variant}
        data-size={size}
        className={getBadgeButtonClassName({ size, className: cn('no-underline', className) })}
      >
        {children}
      </a>
    ),
  );
  component.displayName = 'BadgeLink';
  return component;
})();
