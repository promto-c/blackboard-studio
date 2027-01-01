import React from 'react';
import { ChevronRight } from '@bb-studio/icons';
import { NavigationCardSurface } from './NavigationCardSurface';
import { cn } from './cn';

export interface NavigationListItemProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  'title' | 'onClick' | 'children'
> {
  title: React.ReactNode;
  openLabel: string;
  leading?: React.ReactNode;
  badge?: React.ReactNode;
  secondary?: React.ReactNode;
  details?: React.ReactNode;
  actions?: React.ReactNode;
  onOpen: () => void;
}

/** Generic document/navigation row. Open and secondary actions are sibling controls. */
export const NavigationListItem = React.forwardRef<HTMLDivElement, NavigationListItemProps>(
  (
    { title, openLabel, leading, badge, secondary, details, actions, onOpen, className, ...props },
    ref,
  ) => (
    <NavigationCardSurface
      {...props}
      ref={ref}
      data-navigation-list-item=""
      className={cn('group flex items-center gap-2 p-3 text-left sm:gap-3 sm:p-4', className)}
    >
      <button
        type="button"
        aria-label={openLabel}
        onClick={onOpen}
        className="flex min-w-0 flex-1 items-center gap-3 rounded-lg border-0 bg-transparent p-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-300/35 sm:gap-4"
      >
        {leading ? (
          <span className="flex h-12 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gray-800 sm:h-14 sm:w-24">
            {leading}
          </span>
        ) : null}
        <span className="min-w-0 flex-1 overflow-hidden">
          <span className="flex min-w-0 flex-wrap items-center gap-1.5 sm:gap-2">
            <span
              className="min-w-0 flex-1 truncate text-sm font-medium text-white transition-colors duration-200 group-hover:text-primary-200"
              title={typeof title === 'string' ? title : undefined}
            >
              {title}
            </span>
            {badge}
          </span>
          {secondary ? (
            <span className="mt-0.5 block truncate text-xs text-gray-500">{secondary}</span>
          ) : null}
          {details ? (
            <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">{details}</span>
          ) : null}
        </span>
      </button>
      {actions ? (
        <div className="shrink-0" data-navigation-list-actions>
          {actions}
        </div>
      ) : null}
      <span
        aria-hidden="true"
        className="pointer-events-none flex h-4 w-4 shrink-0 items-center justify-center"
      >
        <ChevronRight className="h-3.5 w-3.5 text-gray-600 transition group-hover:translate-x-0.5 group-hover:text-gray-400 group-focus-within:text-gray-400" />
      </span>
    </NavigationCardSurface>
  ),
);
NavigationListItem.displayName = 'NavigationListItem';
