import React from 'react';
import { ExclamationCircle } from '@bb-studio/icons';
import { cn } from './cn';

export type FieldValidationMessageProps = React.HTMLAttributes<HTMLSpanElement>;

/** Compact, text-only field feedback; use with the owning control's aria-errormessage. */
export const FieldValidationMessage = React.forwardRef<
  HTMLSpanElement,
  FieldValidationMessageProps
>(({ className, children, role = 'alert', ...props }, ref) => (
  <span
    {...props}
    ref={ref}
    role={role}
    className={cn(
      'inline-flex min-w-0 items-start gap-1.5 text-[11px] leading-4 text-[#d6afb4] break-words',
      className,
    )}
  >
    <ExclamationCircle className="mt-0.5 h-3 w-3 shrink-0 text-[#bc9298]" />
    <span className="min-w-0">{children}</span>
  </span>
));

FieldValidationMessage.displayName = 'FieldValidationMessage';
