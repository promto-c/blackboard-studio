import React, { useState } from 'react';
import { Star } from '@bb-studio/icons';
import { cn } from './cn';

export type RatingValue = 1 | 2 | 3 | 4 | 5 | null;

export interface RatingFieldProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  'defaultValue' | 'onChange'
> {
  /** Accessible name for the star rating group. */
  label: string;
  /** Controlled rating; null means unrated. */
  value?: RatingValue;
  /** Initial rating for uncontrolled usage. */
  defaultValue?: RatingValue;
  onValueChange?: (value: RatingValue) => void;
  /** An aggregate selection has different ratings. A choice replaces the mixed values. */
  mixed?: boolean;
  disabled?: boolean;
  clearable?: boolean;
  showValue?: boolean;
}

/** Compact, keyboard-accessible 1–5 star editor. An unrated value is stored as null. */
export const RatingField = React.forwardRef<HTMLDivElement, RatingFieldProps>(
  (
    {
      label,
      value,
      defaultValue = null,
      onValueChange,
      mixed = false,
      disabled = false,
      clearable = true,
      showValue = true,
      className,
      onKeyDown,
      ...props
    },
    ref,
  ) => {
    const [uncontrolledValue, setUncontrolledValue] = useState<RatingValue>(defaultValue);
    const [hoveredRating, setHoveredRating] = useState<number | null>(null);
    const currentValue = value === undefined ? uncontrolledValue : value;
    const selectedRating = mixed ? null : currentValue;
    const previewRating = disabled ? selectedRating : (hoveredRating ?? selectedRating);
    const focusedRating = selectedRating ?? 1;

    const chooseRating = (next: RatingValue) => {
      if (disabled || (!mixed && currentValue === next)) return;
      if (value === undefined) setUncontrolledValue(next);
      onValueChange?.(next);
    };

    const focusRating = (container: HTMLDivElement, rating: number) => {
      container.querySelector<HTMLButtonElement>(`[data-rating="${rating}"]`)?.focus();
    };

    return (
      <div
        {...props}
        ref={ref}
        className={cn('flex min-w-0 items-center gap-2', className)}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (event.defaultPrevented || disabled || event.altKey || event.ctrlKey || event.metaKey)
            return;

          let next: RatingValue | undefined;
          if (/^[1-5]$/.test(event.key)) {
            next = Number(event.key) as Exclude<RatingValue, null>;
          } else if (event.key === '0' && clearable) {
            next = null;
          } else if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
            next = Math.min(5, (selectedRating ?? 0) + 1) as Exclude<RatingValue, null>;
          } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
            next = Math.max(1, (selectedRating ?? 2) - 1) as Exclude<RatingValue, null>;
          } else if (event.key === 'Home') {
            next = 1;
          } else if (event.key === 'End') {
            next = 5;
          }
          if (next === undefined) return;
          event.preventDefault();
          chooseRating(next);
          if (next !== null) focusRating(event.currentTarget, next);
        }}
      >
        <div
          role="radiogroup"
          aria-label={label}
          aria-disabled={disabled || undefined}
          className="flex shrink-0 items-center gap-0.5"
          onMouseLeave={() => setHoveredRating(null)}
        >
          {([1, 2, 3, 4, 5] as const).map((rating) => (
            <button
              key={rating}
              type="button"
              role="radio"
              aria-label={`${rating} star${rating === 1 ? '' : 's'}`}
              aria-checked={!mixed && currentValue === rating}
              data-rating={rating}
              tabIndex={focusedRating === rating ? 0 : -1}
              disabled={disabled}
              title={`${rating} / 5`}
              onMouseEnter={() => setHoveredRating(rating)}
              onFocus={() => setHoveredRating(null)}
              onClick={() => chooseRating(rating)}
              className={cn(
                'inline-flex h-8 w-8 shrink-0 appearance-none items-center justify-center rounded-md border-0 bg-transparent p-0',
                'transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400/60',
                'hover:bg-white/[0.06] disabled:cursor-not-allowed disabled:opacity-45',
                rating <= (previewRating ?? 0) ? 'text-amber-300' : 'text-gray-600',
              )}
            >
              <Star className={cn('h-5 w-5', rating <= (previewRating ?? 0) && 'fill-current')} />
            </button>
          ))}
        </div>
        {showValue ? (
          <span aria-live="polite" className="min-w-0 flex-1 text-right text-[11px] text-gray-400">
            {mixed ? 'Mixed' : currentValue === null ? 'Unrated' : `${currentValue} / 5`}
          </span>
        ) : null}
        {clearable ? (
          <button
            type="button"
            disabled={disabled || (!mixed && currentValue === null)}
            onClick={() => chooseRating(null)}
            className="shrink-0 appearance-none rounded border-0 bg-transparent px-1 py-1 text-[11px] text-gray-400 hover:bg-white/[0.06] hover:text-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400/60 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Clear
          </button>
        ) : null}
      </div>
    );
  },
);

RatingField.displayName = 'RatingField';
