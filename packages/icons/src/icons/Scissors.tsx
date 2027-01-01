import type { OutlineIconProps } from '../OutlineIconProps';
import React from 'react';

/** Cut selected graph nodes to the clipboard. */
export function Scissors({ className, strokeWidth = 1.5 }: OutlineIconProps) {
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
    >
      <circle cx="6" cy="6" r="3" />
      <circle cx="6" cy="18" r="3" />
      <path d="m8.12 8.12 11.88 11.88M14.8 9.2 20 4M8.12 15.88 12 12" />
    </svg>
  );
}
