import React from 'react';
import { cn } from './cn';

export interface FrameRange {
  startFrame: number;
  endFrame: number;
}

export interface FrameStatusSegment extends FrameRange {
  /** Optional semantic state such as `available`, `cached`, `caching`, or a host-defined value. */
  state?: string;
  /** Segment color. Falls back to the parent track color. */
  color?: string;
  opacity?: number;
}

export interface FrameStatusTrack {
  id: string;
  label: string;
  color?: string;
  segments: readonly FrameStatusSegment[];
}

export interface FrameStatusHit {
  track: FrameStatusTrack;
  segments: readonly FrameStatusSegment[];
}

export interface FrameStatusTracksProps {
  minFrame: number;
  maxFrame: number;
  tracks: readonly FrameStatusTrack[];
  className?: string;
  /** Gap between stacked status rows, in CSS pixels. */
  rowGap?: number;
}

export function frameNumbersToRanges(
  frames: readonly number[],
  minFrame: number,
  maxFrame: number,
): FrameRange[] {
  const sorted = [...new Set(frames)]
    .filter((frame) => Number.isFinite(frame) && frame >= minFrame && frame <= maxFrame)
    .map(Math.round)
    .sort((left, right) => left - right);
  if (sorted.length === 0) return [];

  const ranges: FrameRange[] = [];
  let startFrame = sorted[0];
  let endFrame = sorted[0];
  for (const frame of sorted.slice(1)) {
    if (frame === endFrame + 1) {
      endFrame = frame;
      continue;
    }
    ranges.push({ startFrame, endFrame });
    startFrame = frame;
    endFrame = frame;
  }
  ranges.push({ startFrame, endFrame });
  return ranges;
}

export function frameFlagsToRanges(
  frames: readonly boolean[],
  minFrame: number,
  maxFrame: number,
): FrameRange[] {
  const ranges: FrameRange[] = [];
  let startFrame: number | null = null;
  for (let frame = minFrame; frame <= maxFrame; frame += 1) {
    const active = frames[frame] === true;
    if (active && startFrame === null) {
      startFrame = frame;
    } else if (!active && startFrame !== null) {
      ranges.push({ startFrame, endFrame: frame - 1 });
      startFrame = null;
    }
  }
  if (startFrame !== null) ranges.push({ startFrame, endFrame: maxFrame });
  return ranges;
}

export function getFrameStatusHits(
  tracks: readonly FrameStatusTrack[],
  frame: number,
): FrameStatusHit[] {
  return tracks.flatMap((track) => {
    const segments = track.segments.filter(
      (segment) => frame >= segment.startFrame && frame <= segment.endFrame,
    );
    return segments.length > 0 ? [{ track, segments }] : [];
  });
}

const framePercent = (frame: number, minFrame: number, maxFrame: number) => {
  const frameCount = Math.max(1, maxFrame - minFrame + 1);
  return ((frame - minFrame) / frameCount) * 100;
};

const frameWidthPercent = (
  startFrame: number,
  endFrame: number,
  minFrame: number,
  maxFrame: number,
) => {
  const frameCount = Math.max(1, maxFrame - minFrame + 1);
  return ((endFrame - startFrame + 1) / frameCount) * 100;
};

/**
 * Pointer-inert, stacked frame-status visualization for timeline/cache stages.
 * The component owns geometry only; callers own status meaning and colors.
 */
export function FrameStatusTracks({
  minFrame,
  maxFrame,
  tracks,
  className,
  rowGap = 1,
}: FrameStatusTracksProps) {
  if (tracks.length === 0) return null;

  return (
    <div
      className={cn('bb-frame-status-tracks', className)}
      style={{ gap: rowGap }}
      aria-hidden="true"
      data-track-count={tracks.length}
    >
      {tracks.map((track) => (
        <div key={track.id} className="bb-frame-status-track" data-frame-status-track={track.id}>
          {track.segments.map((segment, index) => {
            if (segment.endFrame < minFrame || segment.startFrame > maxFrame) return null;
            const startFrame = Math.max(minFrame, Math.min(maxFrame, segment.startFrame));
            const endFrame = Math.max(startFrame, Math.min(maxFrame, segment.endFrame));
            return (
              <i
                key={`${track.id}:${segment.state ?? 'status'}:${startFrame}:${endFrame}:${index}`}
                className="bb-frame-status-segment"
                data-state={segment.state}
                style={{
                  left: `${framePercent(startFrame, minFrame, maxFrame)}%`,
                  width: `${frameWidthPercent(startFrame, endFrame, minFrame, maxFrame)}%`,
                  backgroundColor: segment.color ?? track.color ?? 'currentColor',
                  opacity: segment.opacity ?? 1,
                }}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
}
