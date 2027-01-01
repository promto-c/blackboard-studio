import type { OutlineIconProps } from '../OutlineIconProps';
import React from 'react';
import { CameraMatchingGraph } from '../internal/CameraMatchingGraph';

/** Temporal neighbors with an additional distant-frame loop-closure edge. */
export function CameraMatchingTemporalLoop({ className, strokeWidth }: OutlineIconProps) {
  return (
    <CameraMatchingGraph className={className} strokeWidth={strokeWidth}>
      <path d="M7.5 21h6m5 0h6M27 17C26 4 7 4 5 17m0 0-2.5-4m2.5 4 3-3" />
      <circle cx="5" cy="21" r="2.5" />
      <circle cx="16" cy="21" r="2.5" />
      <circle cx="27" cy="21" r="2.5" />
    </CameraMatchingGraph>
  );
}
