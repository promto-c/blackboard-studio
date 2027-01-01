import type { OutlineIconProps } from '../OutlineIconProps';
import React from 'react';

/** Several measured feature trajectories for Match Move track inspection. */
export function InspectTracks({ className, strokeWidth = 1.5 }: OutlineIconProps) {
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
        d="M3.5 5.5Q8 3.2 13.6 7.2M4.2 12.7Q11 14.4 18.5 10.6M5 20Q10.6 14.5 15.9 18.3"
        strokeDasharray="2 2"
        strokeOpacity={0.55}
      />
      <circle cx="3.5" cy="5.5" r="1.2" strokeOpacity={0.5} />
      <circle cx="4.2" cy="12.7" r="1.2" strokeOpacity={0.5} />
      <circle cx="5" cy="20" r="1.2" strokeOpacity={0.5} />
      <circle cx="13.6" cy="7.2" r="2" />
      <circle cx="18.5" cy="10.6" r="2" />
      <circle cx="15.9" cy="18.3" r="2" />
    </svg>
  );
}
