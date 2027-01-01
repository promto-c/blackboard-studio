import type { OutlineIconProps } from '../OutlineIconProps';
import React from 'react';

/** Artist-defined planar tracking region: straight edges, corner handles, and center target. */
export function PlanarSurface({ className, strokeWidth = 1.5 }: OutlineIconProps) {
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
      <path d="M4.2 7.2 15.3 4.6 19.7 17 6 19.4Z" />
      <path d="M12 9v6m-3-3h6" strokeDasharray="2 1.5" strokeOpacity={0.6} />
      <circle cx="4.2" cy="7.2" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="15.3" cy="4.6" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="19.7" cy="17" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="6" cy="19.4" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  );
}
