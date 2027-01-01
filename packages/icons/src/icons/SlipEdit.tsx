import type { OutlineIconProps } from '../OutlineIconProps';
import React from 'react';

/** Timeline slip-edit tool: move source content while clip boundaries stay fixed. */
export function SlipEdit({ className, strokeWidth = 1.5 }: OutlineIconProps) {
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
      <path d="M3.5 3.5v17M20.5 3.5v17" />
      <path d="M7 5.5v13M17 5.5v13" opacity="0.55" />
      <path d="m10.5 8.5-3.5 3.5 3.5 3.5M13.5 8.5 17 12l-3.5 3.5" />
      <path d="M7 12h10" />
    </svg>
  );
}
