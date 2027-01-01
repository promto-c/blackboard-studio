import type { OutlineIconProps } from '../OutlineIconProps';
import React from 'react';
import { CameraTracking } from '../internal/CameraTracking';

/** Inspect reconstructed camera position and its viewing rays. */
export function InspectCamera({ className, strokeWidth }: OutlineIconProps) {
  return <CameraTracking className={className} strokeWidth={strokeWidth} align={false} />;
}
