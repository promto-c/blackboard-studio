import React from 'react';
import { Switch as SwitchPrimitive } from '@base-ui/react/switch';
import { FieldHeader } from './FieldHeader';
import { cn } from './cn';

type BaseSwitchProps = React.ComponentPropsWithoutRef<typeof SwitchPrimitive.Root>;

export interface SwitchProps extends Omit<
  BaseSwitchProps,
  | 'checked'
  | 'children'
  | 'className'
  | 'defaultChecked'
  | 'nativeButton'
  | 'onCheckedChange'
  | 'render'
> {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  label?: React.ReactNode;
  description?: React.ReactNode;
  size?: 'sm' | 'md';
  variant?: 'default' | 'outlined';
  className?: string;
}

const sizeClasses = {
  sm: {
    track: 'h-4 w-7',
    thumb: 'h-3 w-3',
    checked: 'translate-x-3.5',
    unchecked: 'translate-x-0.5',
  },
  md: {
    track: 'h-6 w-11',
    thumb: 'h-4 w-4',
    checked: 'translate-x-6',
    unchecked: 'translate-x-1',
  },
} as const;

export const Switch = React.forwardRef<HTMLButtonElement, SwitchProps>(
  (
    {
      checked,
      defaultChecked,
      onCheckedChange,
      label,
      description,
      size = 'md',
      variant = 'default',
      className,
      disabled,
      'aria-label': ariaLabel,
      'aria-labelledby': ariaLabelledBy,
      'aria-describedby': ariaDescribedBy,
      ...switchProps
    },
    ref,
  ) => {
    const labelId = React.useId();
    const descriptionId = React.useId();
    const hasLabel = label !== undefined && label !== null;
    const hasDescription = description !== undefined && description !== null;
    const descriptionTitle = typeof description === 'string' ? description : undefined;
    const classes = sizeClasses[size];
    const trackVariantClass =
      variant === 'outlined'
        ? 'border border-white/10 bg-white/10 group-data-[checked]:border-primary-300/30 group-data-[checked]:bg-primary-500/50'
        : '';
    const thumbVariantClass = variant === 'outlined' ? 'shadow-sm' : 'bb-soft-surface-elevation';

    const control = (
      <SwitchPrimitive.Root
        {...switchProps}
        ref={ref}
        render={<button type="button" />}
        nativeButton
        checked={checked}
        defaultChecked={defaultChecked}
        disabled={disabled}
        onCheckedChange={(nextChecked) => onCheckedChange?.(nextChecked)}
        aria-label={hasLabel ? undefined : ariaLabel}
        aria-labelledby={hasLabel ? labelId : ariaLabelledBy}
        aria-describedby={hasDescription ? descriptionId : ariaDescribedBy}
        className={cn(
          'bb-toggle-switch group rounded-full align-middle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400/45 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-900 disabled:cursor-not-allowed disabled:opacity-50',
          className,
        )}
      >
        <span
          className={cn(
            'bb-control-well bb-toggle-track relative inline-flex items-center rounded-full bg-gray-600 transition-colors group-data-[checked]:bg-primary-600',
            classes.track,
            trackVariantClass,
          )}
        >
          <SwitchPrimitive.Thumb
            className={({ checked: isChecked }) =>
              cn(
                'bb-toggle-thumb inline-block transform rounded-full bg-white transition-transform',
                classes.thumb,
                isChecked ? classes.checked : classes.unchecked,
                thumbVariantClass,
              )
            }
          />
        </span>
      </SwitchPrimitive.Root>
    );

    if (!hasLabel) {
      if (hasDescription) {
        return (
          <div className="flex items-center justify-between gap-3">
            <span
              id={descriptionId}
              title={descriptionTitle}
              className="min-w-0 flex-1 truncate text-[11px] leading-4 text-gray-500"
            >
              {description}
            </span>
            {control}
          </div>
        );
      }

      return control;
    }

    return (
      <FieldHeader
        label={label}
        description={description}
        labelId={labelId}
        descriptionId={descriptionId}
        actions={control}
      />
    );
  },
);

Switch.displayName = 'Switch';
