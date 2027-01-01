import type { OutlineIconProps } from '../OutlineIconProps';
import React from 'react';

/** Detected image keypoints within an inspection frame. */
export function InspectFeatures({ className, strokeWidth = 1.5 }: OutlineIconProps) {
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
        d="M3 7V4.5A1.5 1.5 0 0 1 4.5 3H7M17 3h2.5A1.5 1.5 0 0 1 21 4.5V7M3 17v2.5A1.5 1.5 0 0 0 4.5 21H7M17 21h2.5A1.5 1.5 0 0 0 21 19.5V17"
        opacity={0.65}
      />
      <circle cx="8" cy="8" r="1.5" />
      <circle cx="16.4" cy="6.8" r="1.15" fill="currentColor" stroke="none" />
      <circle cx="6.8" cy="16.5" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="16.3" cy="16.4" r="1.6" />
      <path d="M12.3 10.2v3.9m-2-1.95h4" />
      <circle cx="12.3" cy="12.15" r="4.2" strokeOpacity={0.3} />
    </svg>
  );
}
