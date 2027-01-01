import React from 'react';
import { XMark } from '@bb-studio/icons';
import { cn } from './cn';
import { IconButton } from './IconButton';
import type { InlineNoticeTone } from './InlineNotice';

export type ToastSurfaceTone = InlineNoticeTone;

export interface ToastSurfaceProps extends Omit<React.HTMLAttributes<HTMLElement>, 'title'> {
  /** Visual tone only; the consumer chooses role="status" or role="alert". */
  tone?: ToastSurfaceTone;
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Decorative leading icon; the title and description carry its meaning. */
  icon?: React.ReactNode;
  /** Action buttons are always placed at the bottom-right, independent of dismissal. */
  actions?: React.ReactNode;
  /** Omit to make the toast non-dismissible (for example, unsaved work). */
  onDismiss?: () => void;
  dismissLabel?: string;
}

/**
 * Translucent, blurred floating-notification content with the same semantic
 * colors and micro-elevation as InlineNotice. Placement, lifetime and actions
 * are owned by the caller; this component does not introduce a portal or timer.
 */
export const ToastSurface = React.forwardRef<HTMLElement, ToastSurfaceProps>(
  (
    {
      title,
      description,
      icon,
      actions,
      children,
      tone = 'neutral',
      onDismiss,
      dismissLabel = 'Dismiss notification',
      className,
      style,
      ...props
    },
    ref,
  ) => (
    <aside
      {...props}
      ref={ref}
      data-tone={tone}
      className={cn(
        'bb-feedback bb-toast-surface pointer-events-auto relative min-w-0 rounded-xl border-0 p-3 text-xs break-words backdrop-blur-xl transition-colors duration-200',
        className,
      )}
      style={style}
    >
      <div className={cn('flex min-w-0 items-start gap-2.5', onDismiss && 'pr-8')}>
        {icon ? (
          <span
            aria-hidden="true"
            className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-lg bg-white/[0.055]"
          >
            {icon}
          </span>
        ) : null}
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-semibold leading-[19px]">{title}</p>
          {description !== undefined && description !== null ? (
            <div className="mt-0.5 text-[11px] leading-[17px] opacity-75">{description}</div>
          ) : null}
        </div>
      </div>
      {children !== undefined && children !== null ? (
        <div className="mt-3 space-y-1.5 text-[11px] leading-[18px]">{children}</div>
      ) : null}
      {actions !== undefined && actions !== null ? (
        <div data-toast-actions="" className="mt-4 flex flex-wrap items-center justify-end gap-2">
          {actions}
        </div>
      ) : null}
      {onDismiss ? (
        <IconButton
          icon={XMark}
          tooltip={dismissLabel}
          size="lg"
          onClick={onDismiss}
          className="absolute right-2.5 top-2.5"
        />
      ) : null}
    </aside>
  ),
);

ToastSurface.displayName = 'ToastSurface';

export interface ToastActionProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary';
}

/** Compact, borderless action styles for the right-aligned ToastSurface footer. */
export const ToastAction = React.forwardRef<HTMLButtonElement, ToastActionProps>(
  ({ variant = 'secondary', className, type = 'button', ...props }, ref) => (
    <button
      {...props}
      ref={ref}
      type={type}
      className={cn(
        'inline-flex min-h-7 appearance-none items-center justify-center gap-1.5 rounded-lg border-0 px-3 py-1.5 text-[11px] leading-4 text-inherit transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 disabled:cursor-not-allowed disabled:opacity-50',
        variant === 'primary'
          ? 'bg-white/[0.13] font-semibold hover:bg-white/[0.18]'
          : 'bg-white/[0.045] font-medium hover:bg-white/[0.085]',
        className,
      )}
    />
  ),
);

ToastAction.displayName = 'ToastAction';
