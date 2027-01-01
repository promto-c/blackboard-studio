import type { OutlineIconProps } from '../OutlineIconProps';
import React from 'react';

/** A single held target with faint echoes of its unstabilized motion. */
export function StabilizeMotion({ className, strokeWidth = 1.5 }: OutlineIconProps) {
  const motionMaskId = React.useId();

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M8 3.75H5.75a2 2 0 0 0-2 2V8m12-4.25h2.5a2 2 0 0 1 2 2V8M3.75 16v2.25a2 2 0 0 0 2 2H8M20.25 16v2.25a2 2 0 0 1-2 2H16"
      />
      <defs>
        <mask id={motionMaskId} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
          <rect width="24" height="24" fill="white" stroke="none" />
          <circle cx="12" cy="12" r="4.15" fill="black" stroke="none" />
        </mask>
      </defs>
      {/* Keep the original motion circles visible only outside the held target. */}
      <g mask={`url(#${motionMaskId})`}>
        <circle cx="8" cy="12" r="3.15" opacity={0.4} />
        <circle cx="14.4" cy="12" r="3.15" opacity={0.6} />
      </g>
      <circle cx="12" cy="12" r="3.15" />
    </svg>
  );
}
