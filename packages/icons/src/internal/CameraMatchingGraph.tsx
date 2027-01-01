import type { OutlineIconProps } from '../OutlineIconProps';
import React from 'react';

/** Shared frame-node geometry for the three camera pair-selection strategies. */
export function CameraMatchingGraph({
  className,
  strokeWidth = 1.5,
  children,
}: OutlineIconProps & { children: React.ReactNode }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}
