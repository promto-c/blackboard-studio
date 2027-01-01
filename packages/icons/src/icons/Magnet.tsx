import type { OutlineIconProps } from '../OutlineIconProps';
import React from 'react';

export function Magnet({ className, strokeWidth = 1.5 }: OutlineIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={strokeWidth}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M5 3.75v7.5a7 7 0 0014 0v-7.5M5 7.5h4M15 7.5h4"
      />
    </svg>
  );
}
