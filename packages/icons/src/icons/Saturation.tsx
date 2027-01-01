import type { OutlineIconProps } from '../OutlineIconProps';
import React from 'react';

export function Saturation({ className, strokeWidth = 1.5 }: OutlineIconProps) {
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
        d="M12 3C10.4 6.2 5.1 10.9 5.1 15.3C5.1 19.1 8.2 21.6 12 21.6C15.8 21.6 18.9 19.1 18.9 15.3C18.9 10.9 13.6 6.2 12 3Z"
      />
    </svg>
  );
}
