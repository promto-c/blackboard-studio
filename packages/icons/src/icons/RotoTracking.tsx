import type { OutlineIconProps } from '../OutlineIconProps';
import React from 'react';

/** A tracked point and its trajectory, rather than a playback button. */
export function RotoTracking({ className, strokeWidth = 1.5 }: OutlineIconProps) {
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
      <path
        d="M3.5 19c2.8-1.2 4.4-2.3 6-4.8 1.5-2.4 2.6-3.7 5.2-4.2"
        strokeDasharray="1.7 2.6"
        opacity={0.55}
      />
      <circle cx="4.1" cy="18.6" r="1.6" strokeOpacity={0.45} />
      <circle cx="10" cy="13.6" r="1.7" strokeOpacity={0.65} />
      <circle cx="17.1" cy="7.6" r="4.3" />
      <path d="M17.1 1.6v2M17.1 11.9v2M11.1 7.6h2M21.4 7.6h2" />
      <circle cx="17.1" cy="7.6" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  );
}
