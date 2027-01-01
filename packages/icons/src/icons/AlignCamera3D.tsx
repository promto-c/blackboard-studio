import type { OutlineIconProps } from '../OutlineIconProps';
import React from 'react';
import { CameraTracking } from '../internal/CameraTracking';

/** Align a camera against a reconstruction target. */
export function AlignCamera3D({ className, strokeWidth }: OutlineIconProps) {
  return <CameraTracking className={className} strokeWidth={strokeWidth} align />;
}
