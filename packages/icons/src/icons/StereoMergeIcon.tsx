import type { OutlineIconProps } from '../OutlineIconProps';
import React from 'react';
import { StereoChannels } from '../internal/StereoChannels';

/** Merge left and right eye branches back into one stereo stream. */
export function StereoMergeIcon({ className, strokeWidth }: OutlineIconProps) {
  return <StereoChannels className={className} strokeWidth={strokeWidth} merge />;
}
