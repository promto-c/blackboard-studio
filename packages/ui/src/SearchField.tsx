import React, { useRef, useState } from 'react';
import { MagnifyingGlass, XMark } from '@bb-studio/icons';
import { cn } from './cn';
import { IconButton } from './IconButton';
import { TextInput, type TextInputProps } from './TextInput';
import { useNativeFormReset } from './useNativeFormReset';

export interface SearchFieldProps extends Omit<
  TextInputProps,
  'type' | 'children' | 'value' | 'defaultValue' | 'onValueChange' | 'className'
> {
  /** Controlled search text. Omit to use defaultValue for an uncontrolled search. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Class for the outer icon/input/clear layout; inputClassName styles the input itself. */
  className?: string;
  inputClassName?: string;
  clearLabel?: string;
  /** Optional side effect after clearing; resetting the query is automatic. */
  onClear?: () => void;
  /** Specialized input with its own keyboard and value semantics, such as Base UI Combobox.Input. */
  input?: React.ReactElement;
}

/** Complete search control; ordinary consumers need only value and onValueChange. */
export const SearchField = React.forwardRef<HTMLInputElement, SearchFieldProps>(
  (
    {
      value,
      defaultValue = '',
      onValueChange,
      onClear,
      clearLabel = 'Clear search',
      className,
      inputClassName,
      input,
      size = 'md',
      compact = true,
      ...inputProps
    },
    forwardedRef,
  ) => {
    const [internalValue, setInternalValue] = useState(defaultValue);
    const rootRef = useRef<HTMLDivElement>(null);
    React.useImperativeHandle(forwardedRef, () => rootRef.current!.querySelector('input')!);
    const query = value === undefined ? internalValue : value;

    // The native input is controlled by SearchField even in its uncontrolled
    // mode. Its owned state follows successful native form resets.
    const getInput = React.useCallback(() => rootRef.current?.querySelector('input') ?? null, []);
    const resetOwnedValue = React.useCallback(() => setInternalValue(defaultValue), [defaultValue]);
    useNativeFormReset(
      getInput,
      value === undefined && !input ? resetOwnedValue : undefined,
      inputProps.form,
    );

    const updateValue = (nextValue: string) => {
      if (value === undefined) setInternalValue(nextValue);
      onValueChange?.(nextValue);
    };

    return (
      <div
        ref={rootRef}
        className={cn(
          'bb-search-field relative min-w-0 [&>input]:w-full [&>input]:pl-7 [&>input]:pr-8',
          className,
        )}
      >
        <MagnifyingGlass
          aria-hidden="true"
          className="pointer-events-none absolute left-2 top-1/2 z-10 h-3.5 w-3.5 -translate-y-1/2 text-gray-500"
        />
        {input ?? (
          <TextInput
            {...inputProps}
            type="search"
            size={size}
            compact={compact}
            value={query}
            onValueChange={updateValue}
            className={inputClassName}
          />
        )}
        {query && !inputProps.disabled && !inputProps.readOnly ? (
          <IconButton
            icon={XMark}
            tooltip={clearLabel}
            iconClassName="h-3 w-3"
            onPointerDown={(event) => event.preventDefault()}
            onClick={() => {
              updateValue('');
              onClear?.();
              rootRef.current?.querySelector('input')?.focus();
            }}
            size="md"
            className="absolute right-1 top-1/2 z-10  -translate-y-1/2 rounded-md"
          />
        ) : null}
      </div>
    );
  },
);
SearchField.displayName = 'SearchField';
