import type { OutlineIconProps } from '../OutlineIconProps';
import React from 'react';

export function Portrait({ className, strokeWidth = 1.5 }: OutlineIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={strokeWidth}
    >
      <rect x="6" y="3" width="12" height="18" rx="2" />
    </svg>
  );
}
