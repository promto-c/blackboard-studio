import React from 'react';

export function Waveform({ className, ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <path d="M2 10.5v3M6 6.5v11M10 2.5v19M14 7.5v9M18 4.5v15M22 10.5v3" />
    </svg>
  );
}
