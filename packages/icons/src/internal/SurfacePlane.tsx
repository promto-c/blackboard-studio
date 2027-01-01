import type { OutlineIconProps } from '../OutlineIconProps';
import React from 'react';

/** Shared projected plane: only the mesh variant draws internal deformation lines. */
export function SurfacePlane({
  className,
  strokeWidth = 1.5,
  mesh,
}: OutlineIconProps & { mesh: boolean }) {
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
      aria-hidden="true"
    >
      <path d="M4.2 7.2 15.3 4.6 19.7 17 6 19.4Z" />
      {mesh && <path d="M9.65 5.9 11.8 18.38M5.07 13.1 17.5 10.8" strokeOpacity={0.55} />}
      <circle cx="4.2" cy="7.2" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="15.3" cy="4.6" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="19.7" cy="17" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="6" cy="19.4" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  );
}
