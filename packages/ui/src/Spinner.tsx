import React from 'react';
import { cn } from './cn';

export type SpinnerProps = React.SVGAttributes<SVGSVGElement>;

export const Spinner = React.forwardRef<SVGSVGElement, SpinnerProps>(
  ({ className = 'h-4 w-4', 'aria-label': ariaLabel, role, ...props }, ref) => (
    <svg
      {...props}
      ref={ref}
      aria-label={ariaLabel}
      aria-hidden={ariaLabel ? undefined : true}
      role={role ?? (ariaLabel ? 'status' : undefined)}
      className={cn('animate-spin', className)}
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  ),
);

Spinner.displayName = 'Spinner';
