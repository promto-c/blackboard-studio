import type { OutlineIconProps } from '../OutlineIconProps';
import React from 'react';
import { SurfacePlane } from '../internal/SurfacePlane';

/** The same projected surface without a mesh, for perspective-only motion. */
export function PerspectivePlane({ className, strokeWidth }: OutlineIconProps) {
  return <SurfacePlane className={className} strokeWidth={strokeWidth} mesh={false} />;
}
