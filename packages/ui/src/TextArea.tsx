import React from 'react';
import { cn } from './cn';
import { RECESSED_MULTILINE_SURFACE_CLASS } from './controlInputStyles';

export interface TextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  onValueChange?: (value: string) => void;
}

/** Native resizable multiline input with the canonical recessed surface. */
export const TextArea = React.forwardRef<HTMLTextAreaElement, TextAreaProps>(
  ({ className, onChange, onValueChange, ...props }, ref) => (
    <textarea
      {...props}
      ref={ref}
      onChange={(event) => {
        onChange?.(event);
        if (!event.defaultPrevented) onValueChange?.(event.currentTarget.value);
      }}
      className={cn(
        RECESSED_MULTILINE_SURFACE_CLASS,
        'block min-w-0 w-full resize-y px-2.5 py-2 text-xs leading-5 text-gray-200 outline-none placeholder:text-gray-500 disabled:cursor-not-allowed disabled:opacity-55',
        className,
      )}
    />
  ),
);

TextArea.displayName = 'TextArea';
