import type { OutlineIconProps } from '../OutlineIconProps';
import React from 'react';

export function CompareDividerHorizontal({ className, strokeWidth = 1.5 }: OutlineIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
    >
      <rect
        x={3}
        y={4}
        width={18}
        height={16}
        rx={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M0.75 12h22.5" strokeLinecap="round" />
    </svg>
  );
}
