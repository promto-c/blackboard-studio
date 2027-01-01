import type { OutlineIconProps } from '../OutlineIconProps';
import React from 'react';

/** General editing preferences: timeline segments and a playhead. */
export function TimelineEditing({ className, strokeWidth = 1.5 }: OutlineIconProps) {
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
      <rect x="3" y="6.5" width="18" height="11" rx="1.7" />
      <path d="M3 11h18M9 11v6.5M15.5 11v6.5" strokeOpacity={0.6} />
      <rect x="5" y="8.2" width="5.3" height="1.3" rx={0.5} fill="currentColor" stroke="none" />
      <rect
        x="12"
        y="8.2"
        width="6.7"
        height="1.3"
        rx={0.5}
        fill="currentColor"
        stroke="none"
        opacity={0.55}
      />
      <path d="M13.2 3v17.7M10.9 3.2h4.6l-2.3 2.9Z" fill="currentColor" />
    </svg>
  );
}
