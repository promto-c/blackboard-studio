import type { OutlineIconProps } from '../OutlineIconProps';
import React from 'react';
import { StereoChannels } from '../internal/StereoChannels';

/** Split a stereo stream into left and right eye branches. */
export function StereoSplitIcon({ className, strokeWidth }: OutlineIconProps) {
  return <StereoChannels className={className} strokeWidth={strokeWidth} merge={false} />;
}
