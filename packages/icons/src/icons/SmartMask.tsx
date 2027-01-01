import type { OutlineIconProps } from '../OutlineIconProps';
import React from 'react';

/** A prompted mask contour with an on-device intelligence sparkle. */
export function SmartMask({ className, strokeWidth = 1.5 }: OutlineIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      fill="none"
      viewBox="2 2 20 20"
      stroke="currentColor"
      strokeWidth={strokeWidth}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray="1.25 2"
        d="M4.55 7.42c.28-2.34 2.36-4.06 4.92-3.92 2.1.12 3.22 1.48 4.68 2.61 1.56 1.2 3.62 1.72 4.3 3.72.73 2.12-.43 4.34-2.12 5.81-1.74 1.51-4.15 3.17-6.48 2.77-2.21-.38-3.06-2.78-3.81-4.83-.5-1.36-2.12-2.26-1.58-3.91.18-.57.13-1.56.09-2.25Z"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M18.25 2.75c.26 1.82 1.18 2.74 3 3-1.82.26-2.74 1.18-3 3-.26-1.82-1.18-2.74-3-3 1.82-.26 2.74-1.18 3-3Z"
      />
    </svg>
  );
}
