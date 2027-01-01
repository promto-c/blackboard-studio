import React from 'react';
import { RadioGroup as RadioGroupPrimitive } from '@base-ui/react/radio-group';
import { Radio as RadioPrimitive } from '@base-ui/react/radio';
import { cn } from './cn';

type BaseRadioGroupProps = React.ComponentPropsWithoutRef<typeof RadioGroupPrimitive>;

export interface SegmentedControlOption<T extends string | number> {
  value: T;
  label: string;
  disabled?: boolean;
  title?: string;
  /** Accessible option label when an additional status count is displayed. */
  ariaLabel?: string;
  /** Optional decorative icon, excluded from the accessible option name. */
  icon?: React.ReactNode;
  /** Supporting description shown below the primary label. */
  description?: React.ReactNode;
  trailing?: React.ReactNode;
  /** Optional responsive/visual label; the stable label remains the accessible name. */
  displayLabel?: React.ReactNode;
}

export interface SegmentedControlProps<T extends string | number> extends Omit<
  BaseRadioGroupProps,
  'children' | 'className' | 'defaultValue' | 'onValueChange' | 'value'
> {
  options: readonly SegmentedControlOption<T>[];
  value?: T;
  defaultValue?: T;
  onValueChange?: (value: T) => void;
  className?: string;
  /** Outer single-line height: xs 24px, sm 28px, md 32px (default). */
  size?: 'xs' | 'sm' | 'md';
  /** Render only option icons while retaining accessible labels and radio behavior. */
  iconOnly?: boolean;
  /** Fill the available width and distribute space equally between options. */
  layout?: 'content' | 'fill';
}

/**
 * Fixed, single-choice recessed segmented control.
 *
 * Prefer Select/Combobox when options are dynamic, numerous, or searchable.
 * Radio semantics, form integration, roving focus, and keyboard navigation
 * are delegated to Base UI.
 */
export function SegmentedControl<T extends string | number>({
  options,
  value,
  defaultValue,
  onValueChange,
  className,
  size = 'md',
  iconOnly = false,
  layout = 'content',
  style,
  ...props
}: SegmentedControlProps<T>) {
  return (
    <RadioGroupPrimitive<T>
      {...props}
      value={value}
      defaultValue={defaultValue}
      onValueChange={(nextValue) => onValueChange?.(nextValue)}
      style={style}
      data-size={size}
      className={cn(
        'bb-segmented-control box-border inline-flex flex-nowrap items-center gap-0.5 border-0 bg-black/20 p-0.5',
        size === 'xs'
          ? 'min-h-6 rounded-md'
          : size === 'sm'
            ? 'min-h-7 rounded-lg'
            : 'min-h-8 rounded-[10px]',
        layout === 'fill' ? 'w-full' : 'w-fit',
        className,
      )}
    >
      {options.map((option) => (
        <RadioPrimitive.Root<T>
          key={option.value}
          value={option.value}
          disabled={option.disabled}
          aria-label={option.ariaLabel ?? option.label}
          title={option.title}
          className={({ checked }) =>
            cn(
              'box-border inline-flex shrink-0 appearance-none cursor-pointer items-center justify-center gap-1 border-0 text-[11px] font-medium leading-[1.2] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-white/40 data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40',
              size === 'xs'
                ? 'min-h-5 rounded px-1.5 py-0.5'
                : size === 'sm'
                  ? 'min-h-6 rounded-md px-1.5 py-1'
                  : 'min-h-7 rounded-lg px-2.5 py-1.5',
              layout === 'fill' && 'min-w-0 flex-1',
              option.description !== undefined && 'flex-col text-center',
              checked
                ? 'bb-soft-surface-elevation bg-white/[0.085] text-gray-100'
                : 'bg-transparent text-gray-400 hover:bg-white/[0.04] hover:text-gray-200',
            )
          }
        >
          {iconOnly && option.icon ? (
            <span className="inline-flex items-center justify-center" aria-hidden="true">
              {option.icon}
            </span>
          ) : option.icon || option.description !== undefined ? (
            <span
              className={cn(
                'flex min-w-0 items-center justify-center gap-1.5',
                option.description !== undefined && 'flex-col',
              )}
            >
              <span className="inline-flex min-w-0 items-center justify-center gap-1.5">
                {option.icon ? (
                  <span
                    className="inline-flex shrink-0 items-center justify-center"
                    aria-hidden="true"
                  >
                    {option.icon}
                  </span>
                ) : null}
                <span className="min-w-0 truncate">{option.displayLabel ?? option.label}</span>
              </span>
              {option.description !== undefined ? (
                <span className="mt-0.5 block truncate font-mono text-[11px] font-normal text-gray-500">
                  {option.description}
                </span>
              ) : null}
            </span>
          ) : (
            (option.displayLabel ?? option.label)
          )}
          {!iconOnly && option.trailing}
        </RadioPrimitive.Root>
      ))}
    </RadioGroupPrimitive>
  );
}
