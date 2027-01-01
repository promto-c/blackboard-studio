import React from 'react';
import { cn } from './cn';
import { getInputGeometryClass, type InputSize } from './inputSizeStyles';
import { RECESSED_NUMBER_SURFACE_CLASS } from './controlInputStyles';

export interface NumberInputProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  'type' | 'size'
> {
  /** Native number inputs preserve their direct onChange, min/max and step semantics. */
  size?: InputSize;
  compact?: boolean;
  align?: 'right' | 'center' | 'left';
}

/** Recessed native number input; unlike NumberField, never changes event or step semantics. */
export const NumberInput = React.forwardRef<HTMLInputElement, NumberInputProps>(
  ({ size = 'md', compact = false, align = 'right', className, ...props }, ref) => (
    <input
      {...props}
      ref={ref}
      type="number"
      className={cn(
        RECESSED_NUMBER_SURFACE_CLASS,
        'block min-w-0 font-mono tabular-nums text-gray-200 outline-none disabled:cursor-not-allowed disabled:opacity-55',
        getInputGeometryClass(size, compact),
        align === 'right' ? 'text-right' : align === 'center' ? 'text-center' : 'text-left',
        className,
      )}
    />
  ),
);

NumberInput.displayName = 'NumberInput';
