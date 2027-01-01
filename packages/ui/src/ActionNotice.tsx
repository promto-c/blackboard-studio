import React from 'react';
import { cn } from './cn';
import { InlineNotice, type InlineNoticeProps } from './InlineNotice';

export interface ActionNoticeProps extends Omit<InlineNoticeProps, 'title'> {
  title?: React.ReactNode;
  description?: React.ReactNode;
  /** A single related control (for example, the security acknowledgment switch). */
  trailing?: React.ReactNode;
  /** Confirmation or recovery actions placed below the message, aligned to the end. */
  actions?: React.ReactNode;
}

/** One feedback surface for explanatory text and its directly related controls. */
export const ActionNotice = React.forwardRef<HTMLDivElement, ActionNoticeProps>(
  (
    { title, description, trailing, actions, children, tone = 'warning', className, ...props },
    ref,
  ) => (
    <InlineNotice {...props} ref={ref} tone={tone} className={cn('p-3', className)}>
      {(title != null || description != null || trailing != null) && (
        <div className="flex min-w-0 items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            {title != null && <div className="text-xs font-semibold leading-4">{title}</div>}
            {description != null && (
              <div className="mt-1 text-[11px] leading-5 opacity-80">{description}</div>
            )}
          </div>
          {trailing != null && <div className="flex shrink-0 items-center">{trailing}</div>}
        </div>
      )}
      {children}
      {actions != null && (
        <div className="mt-3 flex flex-wrap items-center justify-end gap-2">{actions}</div>
      )}
    </InlineNotice>
  ),
);

ActionNotice.displayName = 'ActionNotice';
