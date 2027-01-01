import type { ReactNode } from 'react';
import { Check } from '@bb-studio/icons';
import { cn } from './cn';

export interface PreferenceSelectionTileProps {
  label: string;
  description: ReactNode;
  preview: ReactNode;
  selected: boolean;
  onSelect: () => void;
  ariaLabel?: string;
  className?: string;
}

/** Single-select Preferences tile with a borderless, accent-tinted selected state. */
export function PreferenceSelectionTile({
  label,
  description,
  preview,
  selected,
  onSelect,
  ariaLabel,
  className,
}: PreferenceSelectionTileProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      aria-label={ariaLabel ?? label}
      className={cn(
        'bb-elevated-surface bb-elevated-surface--subtle rounded-xl',
        'group flex min-h-[3.625rem] min-w-0 items-center gap-2.5 px-2.5 py-2.5 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400/50 active:scale-[0.98]',
        selected
          ? 'bg-primary-500/[0.115] hover:bg-primary-500/[0.15]'
          : 'bb-elevated-surface--interactive',
        className,
      )}
    >
      <span className="shrink-0" aria-hidden="true">
        {preview}
      </span>
      <span className="min-w-0 flex-1">
        <span
          className={cn(
            'block truncate text-xs font-medium',
            selected ? 'text-primary-100' : 'text-gray-200',
          )}
        >
          {label}
        </span>
        <span
          className={cn(
            'mt-0.5 block truncate text-[10px]',
            selected ? 'text-primary-200/70' : 'text-gray-500',
          )}
        >
          {description}
        </span>
      </span>
      {selected ? (
        <span
          className="flex w-[18px] shrink-0 items-center justify-center text-primary-200"
          aria-hidden="true"
        >
          <Check className="h-[18px] w-[18px]" />
        </span>
      ) : null}
    </button>
  );
}
