import type { OutlineIconProps } from '../OutlineIconProps';
import React from 'react';

/** Timeline rolling-edit tool: move a shared edit point between adjacent clips. */
export function RollEdit({ className, strokeWidth = 1.5 }: OutlineIconProps) {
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
      <path d="M12 3v18" />
      <path d="m8.5 8.5-3.5 3.5 3.5 3.5M15.5 8.5 19 12l-3.5 3.5" />
      <path d="M5 12h5.5M13.5 12H19" />
    </svg>
  );
}
