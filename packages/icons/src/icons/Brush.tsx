import type { OutlineIconProps } from '../OutlineIconProps';
import React from 'react';

export function Brush({ className, strokeWidth = 1.5 }: OutlineIconProps) {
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
    >
      <path d="m8 12 4 4 8.1-8.1a2.12 2.12 0 0 0-3-3L8 12Z" />
      <path d="M8 12c-2.2.3-3.5 1.8-3.5 3.7 0 1.6-.8 3-2.5 4.3 4.1.5 7.4-.5 10-4" />
    </svg>
  );
}
