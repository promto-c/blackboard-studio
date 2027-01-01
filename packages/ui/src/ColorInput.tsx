import React from 'react';
import { CONTROL_INPUT_SURFACE_CLASS } from './controlInputStyles';
import { cn } from './cn';

export interface ColorInputProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  'type' | 'value' | 'defaultValue' | 'onChange'
> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  onChange?: React.ChangeEventHandler<HTMLInputElement>;
}

export const ColorInput = React.forwardRef<HTMLInputElement, ColorInputProps>(
  (
    {
      value,
      defaultValue,
      onValueChange,
      onChange,
      className,
      disabled,
      readOnly,
      onClick,
      ...props
    },
    ref,
  ) => (
    <input
      {...props}
      ref={ref}
      type="color"
      value={value}
      defaultValue={defaultValue}
      disabled={disabled}
      readOnly={readOnly}
      onClick={(event) => {
        if (readOnly) event.preventDefault();
        onClick?.(event);
      }}
      data-disabled={disabled ? '' : undefined}
      data-readonly={readOnly ? '' : undefined}
      onChange={(event) => {
        if (readOnly || disabled) return;
        onChange?.(event);
        if (!event.defaultPrevented) onValueChange?.(event.currentTarget.value);
      }}
      className={cn(CONTROL_INPUT_SURFACE_CLASS, 'h-9 w-12 shrink-0 p-1', className)}
    />
  ),
);

ColorInput.displayName = 'ColorInput';
