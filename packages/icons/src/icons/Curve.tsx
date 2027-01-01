import type { OutlineIconProps } from '../OutlineIconProps';
import React from 'react';

export function Curve({ className, strokeWidth = 1.5 }: OutlineIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={strokeWidth}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 15C3 15 6 9 12 9C18 9 21 15 21 15" />
    </svg>
  );
}
