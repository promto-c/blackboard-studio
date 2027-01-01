import type { OutlineIconProps } from '../OutlineIconProps';
import React from 'react';

export function Home({ className, strokeWidth = 1.5 }: OutlineIconProps) {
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
        d="m2.25 12 9.204-7.363a.85.85 0 0 1 1.092 0L21.75 12M4.5 9.75v9.375a1.125 1.125 0 0 0 1.125 1.125h3.75v-5.625h5.25v5.625h3.75a1.125 1.125 0 0 0 1.125-1.125V9.75"
      />
    </svg>
  );
}
