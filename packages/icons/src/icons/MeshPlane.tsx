import type { OutlineIconProps } from '../OutlineIconProps';
import React from 'react';
import { SurfacePlane } from '../internal/SurfacePlane';

/** A projected surface with an internal mesh for local deformation tracking. */
export function MeshPlane({ className, strokeWidth }: OutlineIconProps) {
  return <SurfacePlane className={className} strokeWidth={strokeWidth} mesh />;
}
