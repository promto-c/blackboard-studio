import type { OutlineIconProps } from '../OutlineIconProps';
import React from 'react';

/** Two fixed correction keys with a measured tracking span between them. */
export function BetweenKeys({ className, strokeWidth = 1.5 }: OutlineIconProps) {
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
      <path d="m2 12 4-4 4 4-4 4-4-4ZM14 12l4-4 4 4-4 4-4-4Z" />
      <path d="M10.5 12h3" strokeDasharray="1 1.5" strokeOpacity={0.75} />
    </svg>
  );
}
