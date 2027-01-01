import type { OutlineIconProps } from '../OutlineIconProps';
import React from 'react';

/** Add an existing file; outline document with a trailing plus action. */
export function FileAdd({ className, strokeWidth = 1.5 }: OutlineIconProps) {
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
      <path d="M13.5 3.5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h5" />
      <path d="M13.5 3.5v4a2 2 0 0 0 2 2h3.5L13.5 3.5Z" />
      <path d="M18 14.5v6m-3-3h6" />
    </svg>
  );
}
