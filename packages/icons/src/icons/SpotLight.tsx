import type { OutlineIconProps } from '../OutlineIconProps';
import React from 'react';

/** A single emitter and cone, distinct from directional sun and point bulb. */
export function SpotLight({ className, strokeWidth = 1.5 }: OutlineIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="5" r="2" />
      <path d="M10.5 7 4 20M13.5 7 20 20M6 17h12" />
    </svg>
  );
}
