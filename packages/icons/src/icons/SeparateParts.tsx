import type { OutlineIconProps } from '../OutlineIconProps';
import React from 'react';

/** A contour with a cut line, used for automatic part separation. */
export function SeparateParts({ className, strokeWidth = 1.5 }: OutlineIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      fill="none"
      viewBox="2 2 20 20"
      stroke="currentColor"
      strokeWidth={strokeWidth}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray="1.4 2"
        d="M11.95 4.35c1.2 0 1.72 1.38 2.9 1.58 1.68.28 3.18.88 3.78 2.55.43 1.18 1.7 1.95 1.52 3.38-.16 1.27-.95 2.05-1.08 3.34-.18 1.72-1.45 2.38-3.02 2.42-1.46.03-2.63-.16-4.05.38-1.38.52-2.54 1.18-3.91.42-1.5-.83-1.24-2.5-1.83-3.84-.55-1.25-1.82-1.87-1.98-3.33-.18-1.65.78-3.17 2.15-4.02 1.15-.72 2.53-.29 3.55-1.37.62-.66 1.02-1.5 1.97-1.5Z"
      />
      <path strokeLinecap="round" strokeDasharray="2 2" d="M12 2.65v13.2" />
      <path strokeLinecap="round" strokeLinejoin="round" d="m9.15 14.9 2.85 3.95 2.85-3.95" />
      <path strokeLinecap="round" d="m12 18.85-.95 1.05M12 18.85l.95 1.05" />
      <circle cx="9.95" cy="20.2" r="1.1" />
      <circle cx="14.05" cy="20.2" r="1.1" />
    </svg>
  );
}
