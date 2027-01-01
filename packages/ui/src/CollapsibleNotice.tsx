import React from 'react';
import { Collapsible as CollapsiblePrimitive } from '@base-ui/react/collapsible';
import { ChevronRight } from '@bb-studio/icons';
import { cn } from './cn';
import { InlineNotice, type InlineNoticeProps } from './InlineNotice';

export interface CollapsibleNoticeProps extends Omit<InlineNoticeProps, 'title' | 'children'> {
  title: React.ReactNode;
  description?: React.ReactNode;
  icon?: React.ReactNode;
  children: React.ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Accessible name for the whole header disclosure trigger. */
  triggerLabel?: string;
  contentClassName?: string;
}

/** A feedback-colored collapsible surface with one full-width disclosure header. */
export const CollapsibleNotice = React.forwardRef<HTMLDivElement, CollapsibleNoticeProps>(
  (
    {
      title,
      description,
      icon,
      children,
      open,
      defaultOpen = true,
      onOpenChange,
      triggerLabel,
      tone = 'warning',
      className,
      contentClassName,
      ...props
    },
    ref,
  ) => (
    <InlineNotice
      {...props}
      ref={ref}
      tone={tone}
      className={cn('bb-collapsible-notice overflow-hidden p-0', className)}
    >
      <CollapsiblePrimitive.Root
        className="bb-collapsible-notice__root group"
        open={open}
        defaultOpen={defaultOpen}
        onOpenChange={onOpenChange}
      >
        <CollapsiblePrimitive.Trigger
          aria-label={triggerLabel}
          className="bb-collapsible-trigger bb-collapsible-notice__trigger flex w-full min-w-0 items-center gap-2.5 p-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-200/50"
        >
          {icon != null ? (
            <span
              className={cn('shrink-0', tone === 'warning' && 'bb-warning-emphasis')}
              aria-hidden="true"
            >
              {icon}
            </span>
          ) : null}
          <span className="min-w-0 flex-1">
            <span className="block text-xs font-semibold leading-4">{title}</span>
            {description != null ? (
              <span className="mt-1 block text-[11px] leading-5 opacity-80">{description}</span>
            ) : null}
          </span>
          <ChevronRight
            className="h-3.5 w-3.5 shrink-0 opacity-75 transition-transform duration-150 group-data-[open]:rotate-90"
            aria-hidden="true"
          />
        </CollapsiblePrimitive.Trigger>
        <CollapsiblePrimitive.Panel>
          <div className={cn('px-3 pb-3', contentClassName)}>{children}</div>
        </CollapsiblePrimitive.Panel>
      </CollapsiblePrimitive.Root>
    </InlineNotice>
  ),
);

CollapsibleNotice.displayName = 'CollapsibleNotice';
