import type { OutlineIconProps } from '../OutlineIconProps';
import React from 'react';

export function PortalSend({ className, strokeWidth = 1.5 }: OutlineIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={strokeWidth}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.5v10m-3.5-3.5 3.5 3.5 3.5-3.5" />
      <path
        strokeLinecap="round"
        d="M7.8 8.8C6.6 9.8 6 10.9 6 12s.6 2.2 1.8 3.2M16.2 8.8c1.2 1 1.8 2.1 1.8 3.2s-.6 2.2-1.8 3.2M5.5 6.5C3.4 8.2 2.5 10.2 2.5 12s.9 3.8 3 5.5M18.5 6.5c2.1 1.7 3 3.7 3 5.5s-.9 3.8-3 5.5"
      />
      <circle cx="12" cy="2.75" r="0.7" fill="currentColor" stroke="none" />
      <circle cx="12" cy="4.5" r="0.7" fill="currentColor" stroke="none" />
    </svg>
  );
}
