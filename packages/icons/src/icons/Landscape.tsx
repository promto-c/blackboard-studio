import type { OutlineIconProps } from '../OutlineIconProps';
import React from 'react';

export function Landscape({ className, strokeWidth = 1.5 }: OutlineIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={strokeWidth}
    >
      <rect x="3" y="6" width="18" height="12" rx="2" />
    </svg>
  );
}
