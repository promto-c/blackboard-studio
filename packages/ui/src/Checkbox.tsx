import React from 'react';
import { Checkbox as CheckboxPrimitive } from '@base-ui/react/checkbox';
import * as Icons from '@bb-studio/icons';
import { cn } from './cn';

type BaseCheckboxProps = React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root>;

export interface CheckboxProps extends Omit<
  BaseCheckboxProps,
  'checked' | 'children' | 'className' | 'defaultChecked' | 'onCheckedChange' | 'render'
> {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  className?: string;
  indicatorClassName?: string;
}

export const Checkbox = React.forwardRef<HTMLElement, CheckboxProps>(
  (
    {
      checked,
      defaultChecked,
      onCheckedChange,
      className,
      indicatorClassName,
      disabled,
      indeterminate,
      ...checkboxProps
    },
    ref,
  ) => (
    <CheckboxPrimitive.Root
      {...checkboxProps}
      ref={ref}
      checked={checked}
      defaultChecked={defaultChecked}
      disabled={disabled}
      indeterminate={indeterminate}
      onCheckedChange={(nextChecked) => onCheckedChange?.(nextChecked)}
      className={cn(
        'bb-checkbox inline-flex h-4 w-4 shrink-0 items-center justify-center rounded border border-gray-700 bg-gray-950 text-primary-100 outline-none transition focus-visible:ring-2 focus-visible:ring-primary-300/40 focus-visible:ring-offset-1 focus-visible:ring-offset-gray-900 data-[checked]:border-transparent data-[checked]:bg-primary-300/10 data-[disabled]:cursor-not-allowed data-[disabled]:opacity-45 data-[indeterminate]:border-transparent data-[indeterminate]:bg-primary-300/10',
        className,
      )}
    >
      <CheckboxPrimitive.Indicator
        keepMounted
        className={cn(
          'flex h-full w-full items-center justify-center data-[unchecked]:invisible',
          indicatorClassName,
        )}
        render={(props, state) => (
          <span {...props}>
            {state.indeterminate ? (
              <Icons.Minus className="h-2.5 w-2.5" />
            ) : (
              <Icons.Check className="h-2.5 w-2.5" />
            )}
          </span>
        )}
      />
    </CheckboxPrimitive.Root>
  ),
);

Checkbox.displayName = 'Checkbox';
