import type { OutlineIconProps } from '../OutlineIconProps';
import React from 'react';

/** The same simplified camera silhouette, with inspection or alignment annotation. */
export function CameraTracking({
  className,
  strokeWidth = 1.5,
  align,
}: OutlineIconProps & { align: boolean }) {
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
      <rect x="2.3" y="8.1" width="8.5" height="7.8" rx="1.3" />
      <path d="m10.8 10.2 3.6-2v7.6l-3.6-2" />
      {align ? (
        <>
          <path d="M14.8 12h2.4" strokeDasharray="1.2 1.2" strokeOpacity={0.55} />
          <circle cx="19.65" cy="12" r="2.3" />
          <path d="M19.65 7.5v2.2M19.65 14.3v2.2M15.15 12h2.2M21.95 12h1.2" />
        </>
      ) : (
        <>
          <path d="m15.5 8.7 5.8-4M15.5 15.3l5.8 4" strokeDasharray="2 2" strokeOpacity={0.65} />
          <circle cx="21" cy="5" r="1.2" fill="currentColor" stroke="none" />
          <circle cx="21.1" cy="19" r="1.2" fill="currentColor" stroke="none" />
        </>
      )}
    </svg>
  );
}
