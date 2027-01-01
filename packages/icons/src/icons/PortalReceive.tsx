import type { OutlineIconProps } from '../OutlineIconProps';
import React from 'react';

export function PortalReceive({ className, strokeWidth = 1.5 }: OutlineIconProps) {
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
        d="M4.5 6.5C6.6 4.4 9.2 3.3 12 3.3s5.4 1.1 7.5 3.2M7.5 8.5c1.3-1.2 2.8-1.8 4.5-1.8s3.2.6 4.5 1.8"
      />
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 10v8m-3.5-3.5L12 18l3.5-3.5" />
      <circle cx="9" cy="21" r="0.7" fill="currentColor" stroke="none" />
      <circle cx="12" cy="21" r="0.7" fill="currentColor" stroke="none" />
      <circle cx="15" cy="21" r="0.7" fill="currentColor" stroke="none" />
    </svg>
  );
}
