import type { OutlineIconProps } from '../OutlineIconProps';
import React from 'react';

/** A temporal motion path with fading parallel echoes, distinct from a tracking reticle. */
export function MotionCue({ className, strokeWidth = 1.5 }: OutlineIconProps) {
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
      <path d="M3.6 13.5C7.6 13.3 8.4 8.8 12.5 8.2c2.6-.4 3.8-2.2 5.9-3.4" strokeOpacity={0.3} />
      <path d="M5.6 20C10 19.3 11.7 15.3 15.5 14.3c1.7-.5 3.1-1.3 4.6-2.6" strokeOpacity={0.4} />
      <path d="M4.5 17.2c4.3-.6 5.7-4.9 9.1-5.7 2.7-.7 4.1-2.4 6-4.9" />
      <circle cx="4.5" cy="17.2" r="1.25" strokeOpacity={0.45} />
      <circle cx="13.6" cy="11.5" r="1.45" strokeOpacity={0.7} />
      <circle cx="19.6" cy="6.6" r="1.7" fill="currentColor" stroke="none" />
    </svg>
  );
}
