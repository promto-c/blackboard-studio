import React from 'react';
import { NumberField as NumberFieldPrimitive } from '@base-ui/react/number-field';
import { Minus, Plus } from '@bb-studio/icons';
import { RECESSED_NUMBER_SURFACE_CLASS } from './controlInputStyles';
import { cn } from './cn';

export type NumberFieldChangeDetails = Parameters<
  NonNullable<React.ComponentProps<typeof NumberFieldPrimitive.Root>['onValueChange']>
>[1];

export type NumberFieldCommitDetails = Parameters<
  NonNullable<React.ComponentProps<typeof NumberFieldPrimitive.Root>['onValueCommitted']>
>[1];

type NumberFieldInputProps = React.ComponentPropsWithoutRef<typeof NumberFieldPrimitive.Input>;

export type NumberFieldSize = 'sm' | 'md' | 'lg';

export interface NumberFieldProps extends Omit<
  NumberFieldInputProps,
  | 'className'
  | 'defaultValue'
  | 'disabled'
  | 'form'
  | 'id'
  | 'max'
  | 'min'
  | 'name'
  | 'onChange'
  | 'readOnly'
  | 'required'
  | 'step'
  | 'size'
  | 'type'
  | 'value'
> {
  value?: number | null;
  defaultValue?: number;
  onValueChange?: (value: number | null, details: NumberFieldChangeDetails) => void;
  onValueCommit?: (value: number | null, details: NumberFieldCommitDetails) => void;
  onChange?: React.ChangeEventHandler<HTMLInputElement>;
  min?: number;
  max?: number;
  step?: number | 'any';
  smallStep?: number;
  largeStep?: number;
  allowOutOfRange?: boolean;
  allowWheelScrub?: boolean;
  snapOnStep?: boolean;
  format?: Intl.NumberFormatOptions;
  locale?: Intl.LocalesArgument;
  id?: string;
  name?: string;
  form?: string;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  size?: NumberFieldSize;
  suffix?: React.ReactNode;
  showSteppers?: boolean;
  decrementLabel?: string;
  incrementLabel?: string;
  rootRef?: React.Ref<HTMLDivElement>;
  rootClassName?: string;
  groupClassName?: string;
  className?: string;
}

const sizeClasses: Record<NumberFieldSize, { group: string; input: string; stepper: string }> = {
  sm: { group: 'min-h-7', input: 'py-1.5', stepper: 'w-6' },
  md: { group: 'min-h-8', input: 'py-2', stepper: 'w-7' },
  lg: { group: 'min-h-9', input: 'py-2', stepper: 'w-8' },
};

/**
 * General-purpose numeric field with controlled/uncontrolled state and separate live-change and
 * commit callbacks. The forwarded ref and ordinary input props target the visible spinbutton.
 */
export const NumberField = React.forwardRef<HTMLInputElement, NumberFieldProps>(
  (
    {
      value,
      defaultValue,
      onValueChange,
      onValueCommit,
      onChange,
      min,
      max,
      step,
      smallStep,
      largeStep,
      allowOutOfRange,
      allowWheelScrub,
      snapOnStep,
      format,
      locale,
      id,
      name,
      form,
      required,
      disabled,
      readOnly,
      size = 'lg',
      suffix,
      showSteppers = true,
      decrementLabel = 'Decrease value',
      incrementLabel = 'Increase value',
      rootRef,
      rootClassName,
      groupClassName,
      className,
      ...inputProps
    },
    forwardedRef,
  ) => (
    <NumberFieldPrimitive.Root
      ref={rootRef}
      value={value}
      defaultValue={defaultValue}
      onValueChange={onValueChange}
      onValueCommitted={onValueCommit}
      min={min}
      max={max}
      step={step}
      smallStep={smallStep}
      largeStep={largeStep}
      allowOutOfRange={allowOutOfRange}
      allowWheelScrub={allowWheelScrub}
      snapOnStep={snapOnStep}
      format={format}
      locale={locale}
      id={id}
      name={name}
      form={form}
      required={required}
      disabled={disabled}
      readOnly={readOnly}
      className={cn('bb-number-field min-w-0', rootClassName)}
    >
      <NumberFieldPrimitive.Group
        className={cn(
          RECESSED_NUMBER_SURFACE_CLASS,
          'bb-number-field__group flex w-full min-w-0 items-stretch overflow-hidden',
          sizeClasses[size].group,
          disabled && 'opacity-55',
          groupClassName,
        )}
      >
        {showSteppers ? (
          <NumberFieldPrimitive.Decrement
            aria-label={decrementLabel}
            className={cn(
              'bb-number-field__stepper flex shrink-0 appearance-none items-center justify-center border-0 bg-white/[0.025] shadow-[inset_-1px_0_0_rgba(255,255,255,0.06)] p-0 text-gray-500 outline-none transition hover:bg-white/[0.07] hover:text-gray-100 focus-visible:bg-white/[0.07] focus-visible:text-white disabled:cursor-not-allowed disabled:opacity-40',
              sizeClasses[size].stepper,
            )}
          >
            <span aria-hidden="true">
              <Minus className="h-3 w-3" />
            </span>
          </NumberFieldPrimitive.Decrement>
        ) : null}
        <NumberFieldPrimitive.Input
          {...inputProps}
          ref={forwardedRef}
          onChange={onChange}
          className={cn(
            'bb-number-field__input block min-w-0 flex-1 border-0 bg-transparent px-2.5 text-right font-mono text-xs tabular-nums text-gray-200 outline-none placeholder:text-gray-500 disabled:cursor-not-allowed',
            sizeClasses[size].input,
            suffix && 'pr-1',
            className,
          )}
        />
        {suffix ? (
          <span
            aria-hidden="true"
            data-number-field-suffix
            className="flex shrink-0 items-center pr-2 text-[10px] font-medium text-gray-500"
          >
            {suffix}
          </span>
        ) : null}
        {showSteppers ? (
          <NumberFieldPrimitive.Increment
            aria-label={incrementLabel}
            className={cn(
              'bb-number-field__stepper flex shrink-0 appearance-none items-center justify-center border-0 bg-white/[0.025] shadow-[inset_1px_0_0_rgba(255,255,255,0.06)] p-0 text-gray-500 outline-none transition hover:bg-white/[0.07] hover:text-gray-100 focus-visible:bg-white/[0.07] focus-visible:text-white disabled:cursor-not-allowed disabled:opacity-40',
              sizeClasses[size].stepper,
            )}
          >
            <span aria-hidden="true">
              <Plus className="h-3 w-3" />
            </span>
          </NumberFieldPrimitive.Increment>
        ) : null}
      </NumberFieldPrimitive.Group>
    </NumberFieldPrimitive.Root>
  ),
);

NumberField.displayName = 'NumberField';
