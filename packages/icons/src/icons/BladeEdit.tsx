import type { OutlineIconProps } from '../OutlineIconProps';
import React from 'react';

/** Timeline blade/razor edit tool. */
export function BladeEdit({ className, strokeWidth = 1.5 }: OutlineIconProps) {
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
      <path d="M4 20.25 10 3.75h10L14 20.25H4Z" />
      <path d="M13.25 3.75 7.25 20.25" />
    </svg>
  );
}
