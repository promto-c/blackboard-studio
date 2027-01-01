import React from 'react';
import { Collapsible as CollapsiblePrimitive } from '@base-ui/react/collapsible';
import { ChevronDown } from '@bb-studio/icons';
import { cn } from './cn';

type BaseCollapsibleProps = React.ComponentPropsWithoutRef<typeof CollapsiblePrimitive.Root>;

export interface CollapsibleSectionProps extends Omit<
  BaseCollapsibleProps,
  'children' | 'className' | 'defaultOpen' | 'onOpenChange' | 'open' | 'title'
> {
  title: React.ReactNode;
  /** Independent control immediately after the title, outside the disclosure button. */
  titleAccessory?: React.ReactNode;
  /** Read-only summary aligned to the right of the title; the chevron stays leading. */
  headerMeta?: React.ReactNode;
  children: React.ReactNode;
  action?: React.ReactNode;
  collapsedAction?: React.ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
  contentClassName?: string;
  /** A normal-case compact disclosure for native inspector property rows. */
  appearance?: 'default' | 'inspector';
}

export const CollapsibleSection = React.forwardRef<HTMLDivElement, CollapsibleSectionProps>(
  (
    {
      title,
      titleAccessory,
      headerMeta,
      children,
      action,
      collapsedAction,
      open,
      defaultOpen = true,
      onOpenChange,
      className,
      contentClassName,
      appearance = 'default',
      ...props
    },
    ref,
  ) => {
    const inspector = appearance === 'inspector';
    const headerMetaId = React.useId();
    const hasTitleAccessory = titleAccessory != null;
    const summary = headerMeta ? (
      <span
        id={headerMetaId}
        className={cn(
          'ml-auto min-w-0 max-w-full truncate text-right text-[10px] font-normal normal-case tracking-normal text-gray-400',
          hasTitleAccessory && 'col-start-4 row-start-1',
        )}
      >
        {headerMeta}
      </span>
    ) : null;
    const trigger = (
      <CollapsiblePrimitive.Trigger
        aria-label={headerMeta && typeof title === 'string' ? title : undefined}
        aria-describedby={headerMeta ? headerMetaId : undefined}
        className={cn(
          'bb-collapsible-trigger flex min-w-0 items-center gap-1.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary-400/40',
          hasTitleAccessory
            ? 'grid col-span-full row-start-1 grid-cols-[subgrid] self-stretch'
            : 'flex-1',
        )}
      >
        <ChevronDown
          className={cn(
            'h-3.5 w-3.5 flex-shrink-0 -rotate-90 transform text-gray-500 transition-transform duration-200 group-data-[open]:rotate-0',
            hasTitleAccessory && 'col-start-1 row-start-1',
          )}
        />
        <span
          className={cn(
            'truncate text-gray-300',
            inspector
              ? 'text-xs font-medium'
              : 'text-[10px] font-semibold uppercase tracking-[0.12em]',
            hasTitleAccessory && 'col-start-2 row-start-1',
          )}
        >
          {title}
        </span>
        {summary}
      </CollapsiblePrimitive.Trigger>
    );
    return (
      <CollapsiblePrimitive.Root
        {...props}
        ref={ref}
        open={open}
        defaultOpen={defaultOpen}
        onOpenChange={(nextOpen) => onOpenChange?.(nextOpen)}
        className={cn(
          'bb-collapsible-section group w-full min-w-0 bg-transparent',
          inspector
            ? 'overflow-visible'
            : 'overflow-hidden border-b border-white/10 transition-colors last:border-b-0 hover:bg-white/[0.02] [&+.bb-collapsible-section]:!mt-0',
          className,
        )}
      >
        <div
          className={cn(
            'flex w-full items-center justify-between gap-1.5 text-left',
            inspector ? 'min-h-8 py-1' : 'px-2 py-1.5 transition-colors hover:bg-white/[0.03]',
          )}
        >
          {hasTitleAccessory ? (
            <div className="grid min-w-0 flex-1 grid-cols-[auto_minmax(0,max-content)_auto_minmax(0,1fr)] items-center gap-x-1.5">
              {trigger}
              <div className="relative z-[1] col-start-3 row-start-1 flex items-center">
                {titleAccessory}
              </div>
            </div>
          ) : (
            trigger
          )}
          {action || collapsedAction ? (
            <div className="shrink-0">
              {collapsedAction ? (
                <>
                  <span className="hidden group-data-[open]:contents">{action}</span>
                  <span className="contents group-data-[open]:hidden">{collapsedAction}</span>
                </>
              ) : (
                action
              )}
            </div>
          ) : null}
        </div>
        <CollapsiblePrimitive.Panel>
          <div className={cn(inspector ? 'py-1' : 'px-4 py-2', contentClassName)}>{children}</div>
        </CollapsiblePrimitive.Panel>
      </CollapsiblePrimitive.Root>
    );
  },
);

CollapsibleSection.displayName = 'CollapsibleSection';
