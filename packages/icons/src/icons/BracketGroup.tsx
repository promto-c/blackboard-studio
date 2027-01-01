import type { OutlineIconProps } from '../OutlineIconProps';
import React from 'react';

/** Selected graph nodes enclosed by the four corners of a group boundary. */
export function BracketGroup({ className, strokeWidth = 1.7 }: OutlineIconProps) {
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
      <path
        strokeOpacity={0.92}
        d="M8 3.5H5.5A2 2 0 003.5 5.5V9M16 3.5h2.5a2 2 0 012 2V9M3.5 15v3.5a2 2 0 002 2H8M20.5 15v3.5a2 2 0 01-2 2H16"
      />
      <g strokeOpacity={0.68}>
        <rect x="7.5" y="7.5" width="4" height="4" rx=".7" />
        <rect x="13.5" y="7.5" width="4" height="4" rx=".7" />
        <rect x="10.5" y="13.5" width="4" height="4" rx=".7" />
      </g>
    </svg>
  );
}
