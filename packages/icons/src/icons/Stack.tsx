import type { OutlineIconProps } from '../OutlineIconProps';
import React from 'react';

export function Stack({ className, strokeWidth = 1.5 }: OutlineIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={strokeWidth}
    >
      {/* Three stacked horizontal lines with slight offsets to convey depth */}
      <path strokeLinecap="round" strokeLinejoin="round" d="M7 7h10M5 12h14M7 17h10" />
    </svg>
  );
}
