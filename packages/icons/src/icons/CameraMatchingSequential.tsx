import type { OutlineIconProps } from '../OutlineIconProps';
import React from 'react';
import { CameraMatchingGraph } from '../internal/CameraMatchingGraph';

/** Neighbor-to-neighbor matching without a non-local edge. */
export function CameraMatchingSequential({ className, strokeWidth }: OutlineIconProps) {
  return (
    <CameraMatchingGraph className={className} strokeWidth={strokeWidth}>
      <path d="M8 16h5m6 0h5" />
      <circle cx="5" cy="16" r="3" />
      <circle cx="16" cy="16" r="3" />
      <circle cx="27" cy="16" r="3" />
    </CameraMatchingGraph>
  );
}
