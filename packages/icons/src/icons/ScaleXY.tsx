import type { OutlineIconProps } from '../OutlineIconProps';
import React from 'react';

/** Independent horizontal and vertical scaling, distinct from uniform corner scaling. */
export function ScaleXY({ className, strokeWidth = 1.5 }: OutlineIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 9V3.5m0 0-2.8 2.8M12 3.5l2.8 2.8M12 15v5.5m0 0-2.8-2.8m2.8 2.8 2.8-2.8M9 12H3.5m0 0 2.8-2.8M3.5 12l2.8 2.8M15 12h5.5m0 0-2.8-2.8m2.8 2.8-2.8 2.8" />
      <rect x="10" y="10" width="4" height="4" rx={0.6} fill="currentColor" stroke="none" />
    </svg>
  );
}
