import type { OutlineIconProps } from '../OutlineIconProps';
import React from 'react';

/** Timeline slide-edit tool: move a clip while neighboring edit points follow. */
export function SlideEdit({ className, strokeWidth = 1.5 }: OutlineIconProps) {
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
      <rect x="7" y="4.5" width="10" height="15" rx="1.5" />
      <path d="m6 8.5-3.5 3.5L6 15.5M18 8.5l3.5 3.5-3.5 3.5" />
      <path d="M2.5 12H7M17 12h4.5" />
    </svg>
  );
}
