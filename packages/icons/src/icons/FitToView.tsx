import type { OutlineIconProps } from '../OutlineIconProps';
import React from 'react';

export function FitToView({ className, strokeWidth = 1.5 }: OutlineIconProps) {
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
        d="M9 4H4v5m11-5h5v5M9 20H4v-5m11 5h5v-5M8 8h8v8H8z"
      />
    </svg>
  );
}
