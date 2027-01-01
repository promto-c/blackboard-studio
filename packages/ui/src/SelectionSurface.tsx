import React from 'react';
import * as Icons from '@bb-studio/icons';
import { cn } from './cn';
import { getSelectionOptionStateClasses, SelectionOptionCheck } from './selectionState';

/** Shared persistent selection surfaces with borderless and outlined appearances. */
export type SelectionSurfaceVariant = 'borderless' | 'outlined';

export const getSelectionSurfaceClassName = (
  selected: boolean,
  variant: SelectionSurfaceVariant = 'borderless',
): string =>
  variant === 'outlined'
    ? cn(
        'w-full min-w-0 rounded-md border px-2.5 py-2 transition',
        selected
          ? 'border-primary-300/30 bg-primary-300/10 text-primary-50'
          : 'border-white/10 bg-gray-950/40 text-gray-400 hover:border-white/20 hover:bg-white/[0.04] hover:text-gray-100',
      )
    : cn(
        'bb-soft-surface-elevation min-w-0 rounded-xl border-0 transition-colors duration-150',
        selected
          ? 'bg-primary-500/[0.115] hover:bg-primary-500/[0.15]'
          : 'bg-white/[0.035] hover:bg-white/[0.055]',
      );

export interface SelectionSurfaceProps extends React.HTMLAttributes<HTMLDivElement> {
  selected?: boolean;
  variant?: SelectionSurfaceVariant;
}

/** Compound selection card: callers own its separate select and action buttons. */
export const SelectionSurface = React.forwardRef<HTMLDivElement, SelectionSurfaceProps>(
  ({ selected = false, variant = 'borderless', className, style, ...props }, ref) => (
    <div
      {...props}
      ref={ref}
      className={cn(getSelectionSurfaceClassName(selected, variant), className)}
      style={style}
    />
  ),
);
SelectionSurface.displayName = 'SelectionSurface';

export interface SelectionCheckProps {
  selected: boolean;
  className?: string;
}

/** Selection marker without a circle or background, rendered only for the selected item. */
export function SelectionCheck({ selected, className }: SelectionCheckProps) {
  if (!selected) return null;
  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex h-[18px] w-[18px] shrink-0 items-center justify-center text-primary-200',
        className,
      )}
    >
      <Icons.Check className="h-[18px] w-[18px]" />
    </span>
  );
}

export interface SelectionRowProps extends Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  'aria-pressed'
> {
  selected: boolean;
  /** Show the shared trailing checkmark when the row is selected. */
  showCheck?: boolean;
  /** Compact option-menu appearance; card rows keep their existing surface. */
  variant?: 'surface' | 'option';
}

/** Single-action row with the same surface and an accessible persistent selected state. */
export const SelectionRow = React.forwardRef<HTMLButtonElement, SelectionRowProps>(
  (
    {
      selected,
      showCheck = true,
      variant = 'surface',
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
      aria-pressed={selected}
      className={cn(
        variant === 'option'
          ? cn(
              'min-w-0 gap-3 rounded-lg border-0 px-3 py-1.5 text-sm transition-colors duration-150',
              getSelectionOptionStateClasses(selected, false),
              'disabled:cursor-not-allowed disabled:opacity-40',
            )
          : cn(
              getSelectionSurfaceClassName(selected),
              selected
                ? 'disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-primary-500/[0.115]'
                : 'disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white/[0.035]',
            ),
        'flex w-full items-center text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-300/45',
        'appearance-none',
        variant === 'option' && 'justify-between',
        className,
      )}
      style={style}
    >
      {children}
      {showCheck && selected ? (
        variant === 'option' ? (
          <SelectionOptionCheck />
        ) : (
          <SelectionCheck selected />
        )
      ) : null}
    </button>
  ),
);
SelectionRow.displayName = 'SelectionRow';
