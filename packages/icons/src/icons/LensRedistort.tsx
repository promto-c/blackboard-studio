import type { OutlineIconProps } from '../OutlineIconProps';
import React from 'react';

/** Bent calibration grid: applied (redistorted) lens geometry. */
export function LensRedistort({ className, strokeWidth = 1.7 }: OutlineIconProps) {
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
      <path d="M4.2 4.2Q12 1.2 19.8 4.2Q22.8 12 19.8 19.8Q12 22.8 4.2 19.8Q1.2 12 4.2 4.2Z" />
      <path d="M9.6 2.5Q7.2 12 9.6 21.5M14.4 2.5Q16.8 12 14.4 21.5M2.5 9.6Q12 7.2 21.5 9.6M2.5 14.4Q12 16.8 21.5 14.4" />
    </svg>
  );
}
