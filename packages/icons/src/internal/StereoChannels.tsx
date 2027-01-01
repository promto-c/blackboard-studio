import type { OutlineIconProps } from '../OutlineIconProps';
import React from 'react';

/** One stereo stream branching into two eye views, or the reverse. */
export function StereoChannels({
  className,
  strokeWidth = 1.5,
  merge,
}: OutlineIconProps & { merge: boolean }) {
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
      <g transform={merge ? 'translate(24 0) scale(-1 1)' : undefined}>
        <rect x="2.5" y="9" width="5.5" height="6" rx="1" />
        <path d="M8 12h2l5.1-5.5M10 12l5.1 5.5" />
        <path d="m13.1 6.5 2 0-0.2 2M13.1 17.5h2l-0.2-2" />
        <rect x="16" y="3.5" width="5.5" height="6" rx="1" />
        <rect x="16" y="14.5" width="5.5" height="6" rx="1" />
        <circle cx="18.75" cy="6.5" r="1.1" fill="currentColor" stroke="none" />
        <circle cx="18.75" cy="17.5" r="1.1" fill="currentColor" stroke="none" />
      </g>
    </svg>
  );
}
