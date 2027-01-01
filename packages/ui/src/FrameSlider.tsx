import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Slider, type SliderProps } from './Slider';
import {
  FrameStatusTracks,
  getFrameStatusHits,
  type FrameStatusHit,
  type FrameStatusTrack,
} from './FrameStatusTracks';
import { cn } from './cn';
import { TOOLTIP_LAYER_CLASS } from './layerClasses';
import { TOOLTIP_SURFACE_CLASS } from './tooltipStyles';

export interface FrameSliderProps extends Omit<
  SliderProps,
  'displayFormatter' | 'max' | 'min' | 'onValueChange' | 'step' | 'trackOverlay' | 'value'
> {
  value: number;
  minFrame: number;
  maxFrame: number;
  onFrameChange: (frame: number) => void;
  markers?: readonly number[];
  /** Optional decorative marker content, centered at each bounded frame without affecting snapping. */
  renderMarker?: (frame: number) => React.ReactNode;
  /** Structured, stacked status/cache tracks rendered beneath the playhead. */
  statusTracks?: readonly FrameStatusTrack[];
  /** Additional pointer-inert host content rendered beneath markers and the playhead. */
  trackOverlay?: React.ReactNode;
  snapToMarkersWithShift?: boolean;
  formatValue?: (frame: number) => string;
  renderHoverContent?: (frame: number, statusHits: readonly FrameStatusHit[]) => React.ReactNode;
  hoverDelayMs?: number;
  /** Visual-density behavior: adaptive keeps a stable hit area while the track expands on interaction. */
  density?: 'default' | 'adaptive';
}

const clampFrame = (frame: number, minFrame: number, maxFrame: number) =>
  Math.max(minFrame, Math.min(maxFrame, Math.round(frame)));

const nearestMarker = (frame: number, markers: readonly number[]): number => {
  if (markers.length === 0) return frame;
  let nearest = markers[0];
  let bestDistance = Math.abs(frame - nearest);
  for (let index = 1; index < markers.length; index += 1) {
    const candidate = markers[index];
    const distance = Math.abs(frame - candidate);
    if (distance < bestDistance || (distance === bestDistance && candidate < nearest)) {
      nearest = candidate;
      bestDistance = distance;
    }
  }
  return nearest;
};

const framePercent = (frame: number, minFrame: number, maxFrame: number) => {
  const span = maxFrame - minFrame;
  if (span <= 0) return 0;
  return ((frame - minFrame) / span) * 100;
};

/** Temporal slider for frame-based media. Domain-specific cache/status visuals belong in trackOverlay. */
export function FrameSlider({
  value,
  minFrame,
  maxFrame,
  onFrameChange,
  markers = [],
  renderMarker,
  statusTracks = [],
  trackOverlay,
  snapToMarkersWithShift = true,
  formatValue = (frame) => `Frame ${frame}`,
  renderHoverContent,
  hoverDelayMs = 800,
  density = 'default',
  onInteractionStart,
  onInteractionEnd,
  ref: forwardedRef,
  rootClassName,
  className,
  onPointerMove,
  onPointerLeave,
  onPointerDown,
  onPointerUp,
  onPointerCancel,
  ...sliderProps
}: FrameSliderProps) {
  const hoverTimerRef = useRef<number | null>(null);
  const shiftPressedRef = useRef(false);
  const [hoverFrame, setHoverFrame] = useState<number | null>(null);
  const [hoverPoint, setHoverPoint] = useState<{ left: number; top: number } | null>(null);
  const [hoverVisible, setHoverVisible] = useState(false);
  const [isInteracting, setIsInteracting] = useState(false);
  const boundedMarkers = useMemo(
    () =>
      [...new Set(markers)]
        .filter((frame) => frame >= minFrame && frame <= maxFrame)
        .sort((a, b) => a - b),
    [markers, maxFrame, minFrame],
  );

  const clearHoverTimer = () => {
    if (hoverTimerRef.current === null) return;
    window.clearTimeout(hoverTimerRef.current);
    hoverTimerRef.current = null;
  };

  useEffect(
    () => () => {
      if (hoverTimerRef.current !== null) window.clearTimeout(hoverTimerRef.current);
    },
    [],
  );

  const scheduleHover = () => {
    clearHoverTimer();
    if (!renderHoverContent) return;
    hoverTimerRef.current = window.setTimeout(() => {
      hoverTimerRef.current = null;
      setHoverVisible(true);
    }, hoverDelayMs);
  };

  const updateHoverFromPointer = (event: React.PointerEvent<HTMLInputElement>) => {
    shiftPressedRef.current = event.shiftKey;
    const rect = event.currentTarget.getBoundingClientRect();
    const ratio =
      rect.width > 0 ? Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)) : 0;
    let frame = minFrame + Math.round(ratio * Math.max(0, maxFrame - minFrame));
    if (snapToMarkersWithShift && event.shiftKey && boundedMarkers.length > 0) {
      frame = nearestMarker(frame, boundedMarkers);
    }
    setHoverFrame(frame);
    setHoverPoint({ left: event.clientX, top: rect.top - 8 });
    setHoverVisible(false);
    scheduleHover();
  };

  const stopHover = () => {
    clearHoverTimer();
    setHoverFrame(null);
    setHoverPoint(null);
    setHoverVisible(false);
    shiftPressedRef.current = false;
  };

  return (
    <>
      <Slider
        {...sliderProps}
        ref={forwardedRef}
        rootClassName={cn(
          'bb-frame-slider',
          statusTracks.length > 0 && 'bb-frame-slider--status',
          density === 'adaptive' && 'bb-frame-slider--adaptive',
          density === 'adaptive' && statusTracks.length > 1 && 'bb-frame-slider--multi-status',
          density === 'adaptive' && isInteracting && 'bb-frame-slider--scrubbing',
          rootClassName,
        )}
        className={cn('bb-frame-slider__input', className)}
        value={clampFrame(value, minFrame, maxFrame)}
        min={minFrame}
        max={Math.max(minFrame, maxFrame)}
        step={1}
        displayFormatter={formatValue}
        trackOverlay={
          <div className="bb-frame-slider__overlay">
            {statusTracks.length > 0 ? (
              <FrameStatusTracks minFrame={minFrame} maxFrame={maxFrame} tracks={statusTracks} />
            ) : null}
            {trackOverlay}
            {boundedMarkers.map((frame) =>
              renderMarker ? (
                <span
                  key={frame}
                  aria-hidden="true"
                  className="bb-frame-slider__marker-slot"
                  style={{ left: `${framePercent(frame, minFrame, maxFrame)}%` }}
                >
                  {renderMarker(frame)}
                </span>
              ) : (
                <i
                  key={frame}
                  className="bb-frame-slider__marker"
                  style={{ left: `${framePercent(frame, minFrame, maxFrame)}%` }}
                />
              ),
            )}
            {hoverFrame !== null ? (
              <i
                className="bb-frame-slider__hover-guide"
                style={{ left: `${framePercent(hoverFrame, minFrame, maxFrame)}%` }}
              />
            ) : null}
          </div>
        }
        onInteractionStart={() => {
          if (density === 'adaptive') setIsInteracting(true);
          onInteractionStart?.();
        }}
        onInteractionEnd={() => {
          if (density === 'adaptive') setIsInteracting(false);
          onInteractionEnd?.();
        }}
        onValueChange={(nextValue) => {
          const frame = clampFrame(nextValue, minFrame, maxFrame);
          onFrameChange(
            snapToMarkersWithShift && shiftPressedRef.current && boundedMarkers.length > 0
              ? nearestMarker(frame, boundedMarkers)
              : frame,
          );
        }}
        onPointerMove={(event) => {
          onPointerMove?.(event);
          if (!event.defaultPrevented) updateHoverFromPointer(event);
        }}
        onPointerLeave={(event) => {
          onPointerLeave?.(event);
          if (!event.defaultPrevented) stopHover();
        }}
        onPointerDown={(event) => {
          onPointerDown?.(event);
          if (!event.defaultPrevented) shiftPressedRef.current = event.shiftKey;
        }}
        onPointerUp={(event) => {
          onPointerUp?.(event);
          shiftPressedRef.current = false;
        }}
        onPointerCancel={(event) => {
          onPointerCancel?.(event);
          shiftPressedRef.current = false;
        }}
      />
      {hoverVisible && hoverFrame !== null && hoverPoint && renderHoverContent
        ? createPortal(
            <div
              className={cn(
                TOOLTIP_LAYER_CLASS,
                TOOLTIP_SURFACE_CLASS,
                'bb-frame-slider__tooltip max-w-none rounded-md px-[7px] py-1 font-mono text-[10px] leading-tight',
              )}
              style={{ left: hoverPoint.left, top: hoverPoint.top }}
              role="tooltip"
            >
              {renderHoverContent(hoverFrame, getFrameStatusHits(statusTracks, hoverFrame))}
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
