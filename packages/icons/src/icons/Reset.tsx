import type { OutlineIconProps } from '../OutlineIconProps';
import React from 'react';

export function Reset({ className, strokeWidth = 1.5 }: OutlineIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      aria-hidden="true"
    >
      <g transform="rotate(60 12 12)">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12.2 20A8 8 0 1 0 4.2 12V16.8" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M1.3 12.8 4.2 16.8 7.1 12.8" />
      </g>
    </svg>
  );
}
