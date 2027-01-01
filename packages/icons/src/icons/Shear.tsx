import type { OutlineIconProps } from '../OutlineIconProps';
import React from 'react';

export function Shear({ className, strokeWidth = 1.5 }: OutlineIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={strokeWidth}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 20l4-16m8 16l4-16M6 20h8m-4-16h8" />
    </svg>
  );
}
