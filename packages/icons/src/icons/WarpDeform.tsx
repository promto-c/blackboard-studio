import type { OutlineIconProps } from '../OutlineIconProps';
import React from 'react';

/** A curved control lattice depicting non-rigid image deformation. */
export function WarpDeform({ className, strokeWidth = 1.5 }: OutlineIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4.2 5.5Q12.5 2.6 19.5 6.5L18 18.5Q10.5 14.7 5.5 19.5Z" />
      <path
        d="M9.1 4.45Q12.3 10.2 10.1 16.8M14.5 4.65Q16.7 10.2 14.65 16.9M4.9 12.1Q12 8.9 18.7 12.25"
        strokeOpacity={0.6}
      />
      <circle cx="4.2" cy="5.5" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="19.5" cy="6.5" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="18" cy="18.5" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="5.5" cy="19.5" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  );
}
