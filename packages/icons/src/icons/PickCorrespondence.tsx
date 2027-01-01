import type { OutlineIconProps } from '../OutlineIconProps';
import React from 'react';

/** Select the same point in two camera images. */
export function PickCorrespondence({ className, strokeWidth = 1.5 }: OutlineIconProps) {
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
      <rect x="2.5" y="5.5" width="8" height="13" rx="1" />
      <rect x="13.5" y="5.5" width="8" height="13" rx="1" />
      <path d="M7 12h10" strokeDasharray="1.6 2" strokeOpacity={0.6} />
      <circle cx="7" cy="12" r="2.1" fill="none" />
      <circle cx="17" cy="12" r="2.1" fill="none" />
      <circle cx="7" cy="12" r="0.7" fill="currentColor" stroke="none" />
      <circle cx="17" cy="12" r="0.7" fill="currentColor" stroke="none" />
    </svg>
  );
}
