import React from 'react';
import { Pause, Play, SkipEnd, SkipStart, StepBackward, StepForward } from '@bb-studio/icons';
import { FrameSlider, type FrameSliderProps } from './FrameSlider';
import { IconButton } from './IconButton';
import { cn } from './cn';

export interface FrameTransportLabels {
  first: string;
  previous: string;
  play: string;
  pause: string;
  next: string;
  last: string;
}

export interface FrameTransportProps {
  frame: number;
  minFrame: number;
  maxFrame: number;
  isPlaying?: boolean;
  onFrameChange: (frame: number) => void;
  onPlayPause?: () => void;
  slider?: React.ReactNode;
  sliderProps?: Omit<
    FrameSliderProps,
    'label' | 'maxFrame' | 'minFrame' | 'onFrameChange' | 'value'
  >;
  label?: string;
  labels?: Partial<FrameTransportLabels>;
  className?: string;
  controlsClassName?: string;
  sliderClassName?: string;
  showBoundaryButtons?: boolean;
  readout?: React.ReactNode;
}

/** Domain-neutral frame transport. Supply `slider` when the host needs a richer timeline scrubber. */
export function FrameTransport({
  frame,
  minFrame,
  maxFrame,
  isPlaying = false,
  onFrameChange,
  onPlayPause,
  slider,
  sliderProps,
  label = 'Frame transport',
  labels,
  className,
  controlsClassName,
  sliderClassName,
  showBoundaryButtons = true,
  readout,
}: FrameTransportProps) {
  const seek = (nextFrame: number) =>
    onFrameChange(Math.max(minFrame, Math.min(maxFrame, nextFrame)));
  const actionLabels: FrameTransportLabels = {
    first: labels?.first ?? 'First frame',
    previous: labels?.previous ?? 'Previous frame',
    play: labels?.play ?? 'Play',
    pause: labels?.pause ?? 'Pause',
    next: labels?.next ?? 'Next frame',
    last: labels?.last ?? 'Last frame',
  };

  return (
    <div className={cn('bb-frame-transport', className)} role="group" aria-label={label}>
      <div className={cn('bb-frame-transport__controls', controlsClassName)}>
        {showBoundaryButtons ? (
          <IconButton
            icon={SkipStart}
            tooltip={actionLabels.first}
            size="lg"
            data-frame-transport-action="first"
            disabled={frame <= minFrame}
            onClick={() => seek(minFrame)}
          />
        ) : null}
        <IconButton
          icon={StepBackward}
          tooltip={actionLabels.previous}
          size="lg"
          data-frame-transport-action="previous"
          disabled={frame <= minFrame}
          onClick={() => seek(frame - 1)}
        />
        {onPlayPause ? (
          <IconButton
            icon={isPlaying ? Pause : Play}
            tooltip={isPlaying ? actionLabels.pause : actionLabels.play}
            size="lg"
            data-frame-transport-action="play-pause"
            selected={isPlaying}
            onClick={onPlayPause}
          />
        ) : null}
        <IconButton
          icon={StepForward}
          tooltip={actionLabels.next}
          size="lg"
          data-frame-transport-action="next"
          disabled={frame >= maxFrame}
          onClick={() => seek(frame + 1)}
        />
        {showBoundaryButtons ? (
          <IconButton
            icon={SkipEnd}
            tooltip={actionLabels.last}
            size="lg"
            data-frame-transport-action="last"
            disabled={frame >= maxFrame}
            onClick={() => seek(maxFrame)}
          />
        ) : null}
      </div>
      <div className={cn('bb-frame-transport__slider', sliderClassName)}>
        {slider ?? (
          <FrameSlider
            {...sliderProps}
            label="Frame"
            value={frame}
            minFrame={minFrame}
            maxFrame={maxFrame}
            onFrameChange={onFrameChange}
          />
        )}
      </div>
      {readout ? <div className="bb-frame-transport__readout">{readout}</div> : null}
    </div>
  );
}
