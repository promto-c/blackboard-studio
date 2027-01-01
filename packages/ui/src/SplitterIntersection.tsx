import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { clampNumber } from './numeric';
import { measureSplitterJunction } from './splitterJunctionGeometry';
import type { SplitterUnit } from './Splitter';
import { SplitterGrip, useSplitterGripIntent, type SplitterJunctionTopology } from './splitterGrip';

const INTERSECTION_HIT_SIZE_PX = 24;
const DRAG_THRESHOLD_PX = 3;
const KEYBOARD_STEP_PX = 8;
const KEYBOARD_LARGE_STEP_PX = 24;

export interface SplitterIntersectionProps {
  label: string;
  /** Auto-detect the divider topology from the neighboring Splitter rails. */
  junctionTopology?: SplitterJunctionTopology | 'auto';
  xValue: number;
  xMin: number;
  xMax: number;
  onXValueChange: (value: number) => void;
  onXValueCommit?: (value: number) => void;
  /** Percentage-based X uses the measurement element's width for pointer movement. */
  xUnit?: SplitterUnit;
  xMeasurementRef?: React.RefObject<HTMLElement | null>;
  /** Direction of the panel value when the pointer moves right. */
  xDirection?: 1 | -1;
  yValue: number;
  yMin: number;
  yMax: number;
  /** Direction of the panel value when the pointer moves down. */
  yDirection?: 1 | -1;
  onYValueChange: (value: number) => void;
  onYValueCommit?: (value: number) => void;
  resetXValue?: number;
  resetYValue?: number;
}

/**
 * The shared two-axis splitter affordance.
 *
 * Straight Splitters own both cursor-proximity glow lines. This component
 * owns only the junction's small hit target and two-axis drag interaction;
 * it does not obscure either glow or render a competing third glow.
 */
export function SplitterIntersection({
  label,
  junctionTopology = 'auto',
  xValue,
  xMin,
  xMax,
  onXValueChange,
  onXValueCommit,
  xUnit = 'px',
  xMeasurementRef,
  xDirection = 1,
  yValue,
  yMin,
  yMax,
  yDirection = 1,
  onYValueChange,
  onYValueCommit,
  resetXValue,
  resetYValue,
}: SplitterIntersectionProps) {
  const targetRef = useRef<HTMLDivElement>(null);
  const dragCleanupRef = useRef<(() => void) | null>(null);
  const [isFocused, setIsFocused] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [detectedTopology, setDetectedTopology] = useState<SplitterJunctionTopology>('cross');

  const refreshTopology = useCallback(() => {
    if (junctionTopology !== 'auto' || !targetRef.current) return;
    const { topology } = measureSplitterJunction(targetRef.current);
    setDetectedTopology((current) => (current === topology ? current : topology));
  }, [junctionTopology]);

  // Read the final layout before paint, including panel sizes updated by React.
  useLayoutEffect(refreshTopology, [refreshTopology, xValue, yValue]);

  useEffect(() => {
    if (junctionTopology !== 'auto' || !targetRef.current) return;
    const target = targetRef.current;
    const { rails } = measureSplitterJunction(target);
    const root =
      target.closest('[data-workspace-shell], [data-editorial-workspace]') ??
      target.ownerDocument.body;
    const observer =
      typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(refreshTopology);
    observer?.observe(target);
    observer?.observe(root);
    rails.forEach((rail) => observer?.observe(rail));
    window.addEventListener('resize', refreshTopology);
    window.addEventListener('scroll', refreshTopology, true);
    refreshTopology();
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', refreshTopology);
      window.removeEventListener('scroll', refreshTopology, true);
    };
  }, [junctionTopology, refreshTopology]);

  const isWithinArea = useCallback((clientX: number, clientY: number) => {
    const rect = targetRef.current?.getBoundingClientRect();
    if (!rect) return false;
    return (
      Math.abs(clientX - (rect.left + rect.width / 2)) <= INTERSECTION_HIT_SIZE_PX / 2 &&
      Math.abs(clientY - (rect.top + rect.height / 2)) <= INTERSECTION_HIT_SIZE_PX / 2
    );
  }, []);

  const {
    isReady,
    clear: clearIntent,
    update: updateIntent,
    finishDrag,
  } = useSplitterGripIntent(isWithinArea);

  useEffect(() => {
    if (isDragging) return;

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType && event.pointerType !== 'mouse') {
        clearIntent();
        return;
      }
      updateIntent(event.clientX, event.clientY);
    };
    const handlePointerExit = () => clearIntent();
    window.addEventListener('pointermove', handlePointerMove);
    document.documentElement.addEventListener('mouseleave', handlePointerExit);
    window.addEventListener('blur', handlePointerExit);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      document.documentElement.removeEventListener('mouseleave', handlePointerExit);
      window.removeEventListener('blur', handlePointerExit);
    };
  }, [clearIntent, isDragging, updateIntent]);

  useEffect(
    () => () => {
      dragCleanupRef.current?.();
    },
    [],
  );

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    event.preventDefault();
    event.stopPropagation();
    clearIntent();

    const startX = event.clientX;
    const startY = event.clientY;
    const startXValue = xValue;
    const startYValue = yValue;
    let latestXValue = startXValue;
    let latestYValue = startYValue;
    const measurementWidth = xMeasurementRef?.current?.getBoundingClientRect().width ?? 0;
    const priorCursor = document.body.style.cursor;
    const priorSelection = document.body.style.userSelect;
    document.body.style.cursor = 'nwse-resize';
    document.body.style.userSelect = 'none';
    setIsDragging(true);

    const handlePointerMove = (moveEvent: PointerEvent) => {
      const dx = moveEvent.clientX - startX;
      const dy = moveEvent.clientY - startY;
      if (Math.hypot(dx, dy) < DRAG_THRESHOLD_PX) return;
      const xDelta = xUnit === 'percent' ? (dx / Math.max(measurementWidth, 1)) * 100 : dx;
      const nextX = clampNumber(startXValue + xDelta * xDirection, xMin, xMax);
      const nextY = clampNumber(startYValue + dy * yDirection, yMin, yMax);
      if (nextX !== latestXValue) {
        latestXValue = nextX;
        onXValueChange(nextX);
      }
      if (nextY !== latestYValue) {
        latestYValue = nextY;
        onYValueChange(nextY);
      }
    };

    const cleanup = () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerCancel);
      document.body.style.cursor = priorCursor;
      document.body.style.userSelect = priorSelection;
      setIsDragging(false);
      dragCleanupRef.current = null;
    };

    const handlePointerUp = (upEvent: PointerEvent) => {
      cleanup();
      finishDrag(upEvent.clientX, upEvent.clientY, upEvent.pointerType === 'mouse');
      if (latestXValue !== startXValue) onXValueCommit?.(latestXValue);
      if (latestYValue !== startYValue) onYValueCommit?.(latestYValue);
    };

    const handlePointerCancel = () => {
      cleanup();
      clearIntent();
      if (latestXValue !== startXValue) onXValueChange(startXValue);
      if (latestYValue !== startYValue) onYValueChange(startYValue);
    };

    dragCleanupRef.current = cleanup;
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerCancel);
  };

  const reset = () => {
    if (resetXValue !== undefined) {
      const next = clampNumber(resetXValue, xMin, xMax);
      onXValueChange(next);
      onXValueCommit?.(next);
    }
    if (resetYValue !== undefined) {
      const next = clampNumber(resetYValue, yMin, yMax);
      onYValueChange(next);
      onYValueCommit?.(next);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? KEYBOARD_LARGE_STEP_PX : KEYBOARD_STEP_PX;
    const xStep = xUnit === 'percent' ? (event.shiftKey ? 6 : 2) : step;
    const updateX = (next: number) => {
      const clamped = clampNumber(next, xMin, xMax);
      onXValueChange(clamped);
      onXValueCommit?.(clamped);
    };
    const updateY = (next: number) => {
      const clamped = clampNumber(next, yMin, yMax);
      onYValueChange(clamped);
      onYValueCommit?.(clamped);
    };
    switch (event.key) {
      case 'ArrowLeft':
        updateX(xValue - xDirection * xStep);
        break;
      case 'ArrowRight':
        updateX(xValue + xDirection * xStep);
        break;
      case 'ArrowUp':
        updateY(yValue - yDirection * step);
        break;
      case 'ArrowDown':
        updateY(yValue + yDirection * step);
        break;
      case 'Home':
      case 'Enter':
      case ' ':
        reset();
        break;
      default:
        return;
    }
    event.preventDefault();
  };

  const isVisible = isReady || isFocused || isDragging;

  return (
    <div
      ref={targetRef}
      role="button"
      aria-label={label}
      aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown"
      tabIndex={0}
      data-splitter-intersection=""
      data-handle-ready={isReady ? '' : undefined}
      data-dragging={isDragging ? '' : undefined}
      onPointerDown={handlePointerDown}
      onKeyDown={handleKeyDown}
      onDoubleClick={reset}
      onFocus={() => setIsFocused(true)}
      onBlur={() => setIsFocused(false)}
      className={
        'pointer-events-auto relative h-6 w-6 touch-none select-none outline-none ' +
        (isVisible ? 'cursor-nwse-resize' : 'cursor-default')
      }
    >
      <SplitterGrip
        orientation="both"
        junctionTopology={junctionTopology === 'auto' ? detectedTopology : junctionTopology}
        visible={isVisible}
        dragging={isDragging}
      />
    </div>
  );
}
