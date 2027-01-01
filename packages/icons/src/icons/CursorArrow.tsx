import type { OutlineIconProps } from '../OutlineIconProps';
import React from 'react';

/** Soft-cornered selection pointer shared by viewport tools. */
export function CursorArrow({ className, strokeWidth = 1.5 }: OutlineIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5.5 3.3Q5 3 5.1 3.7L7.8 20.1Q7.95 21 8.4 20.1L11.5 13.55L18.35 12.35Q19.35 12.15 18.5 11.6L5.5 3.3Z" />
    </svg>
  );
}
