import type { OutlineIconProps } from '../OutlineIconProps';
import React from 'react';

export function Volume({ className, strokeWidth = 1.5 }: OutlineIconProps) {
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
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3 9v6h4l5 4V5L7 9H3m12.5-.5a5 5 0 010 7M18.5 5.5a9 9 0 010 13"
      />
    </svg>
  );
}
