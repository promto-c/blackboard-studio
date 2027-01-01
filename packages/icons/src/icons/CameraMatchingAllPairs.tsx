import type { OutlineIconProps } from '../OutlineIconProps';
import React from 'react';
import { CameraMatchingGraph } from '../internal/CameraMatchingGraph';

/** Every frame node connects to each other frame node. */
export function CameraMatchingAllPairs({ className, strokeWidth }: OutlineIconProps) {
  return (
    <CameraMatchingGraph className={className} strokeWidth={strokeWidth}>
      <path d="M14.6 7.2 6 22.5m11.5-15.3L26 22.5M8 25.5h16M7 23.5l7-3m4 0 7 3m-9-4V7.5" />
      <circle cx="16" cy="4.5" r="3" />
      <circle cx="4.5" cy="25.5" r="3" />
      <circle cx="27.5" cy="25.5" r="3" />
      <circle cx="16" cy="19" r="2.5" />
    </CameraMatchingGraph>
  );
}
