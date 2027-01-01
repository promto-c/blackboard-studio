import React, { useCallback, useRef, useState } from 'react';
import { cn } from './cn';
import { clampNumber } from './numeric';

export type RangeSliderValue = readonly [low: number, high: number];

export interface RangeSliderProps {
  label: string;
  value?: RangeSliderValue;
  defaultValue?: RangeSliderValue;
  onValueChange?: (value: [number, number]) => void;
  onValueCommit?: (value: [number, number]) => void;
  min?: number;
  max?: number;
  step?: number;
  minGap?: number;
  onInteractionStart?: () => void;
  onInteractionEnd?: () => void;
  displayFormatter?: (value: number) => string;
  trackBackground?: string;
  disabled?: boolean;
}

type RangeHandle = 'low' | 'high';
type MutableRangeSliderValue = [low: number, high: number];
type RangeDragState =
  | { type: 'handle'; handle: RangeHandle }
  | {
      type: 'range';
      pointerStart: number;
      lowStart: number;
      highStart: number;
    };

const getStepPrecision = (step: number): number => {
  const value = step.toString().toLowerCase();
  if (value.includes('e-')) return Number(value.split('e-')[1]) || 0;
  return value.includes('.') ? (value.split('.')[1]?.length ?? 0) : 0;
};

const valuesEqual = (left: RangeSliderValue, right: RangeSliderValue): boolean =>
  Object.is(left[0], right[0]) && Object.is(left[1], right[1]);

/**
 * Headerless multi-thumb value track with controlled/uncontrolled state and separate live-change,
 * commit, and interaction-lifecycle callbacks. Visual labels, reset actions, and editor history
 * composition belong to higher-level consumers.
 */
export function RangeSlider({
  label,
  value,
  defaultValue,
  onValueChange,
  onValueCommit,
  min = 0,
  max = 1,
  step = 0.01,
  minGap = 0,
  onInteractionStart,
  onInteractionEnd,
  displayFormatter = (nextValue) => `${Math.round(nextValue * 100)}%`,
  trackBackground,
  disabled = false,
}: RangeSliderProps) {
  const [uncontrolledValue, setUncontrolledValue] = useState<RangeSliderValue>(
    () => defaultValue ?? [min, max],
  );
  const currentValue = value ?? uncontrolledValue;
  const dragStateRef = useRef<RangeDragState | null>(null);
  const interactionStartValueRef = useRef<MutableRangeSliderValue>([
    currentValue[0],
    currentValue[1],
  ]);
  const pendingValueRef = useRef<MutableRangeSliderValue>([currentValue[0], currentValue[1]]);
  const precision = Math.min(8, getStepPrecision(step));
  const safeSpan = Math.max(Number.EPSILON, max - min);
  const low = clampNumber(Math.min(currentValue[0], currentValue[1]), min, max);
  const high = clampNumber(Math.max(currentValue[0], currentValue[1]), min, max);
  const lowPercent = ((low - min) / safeSpan) * 100;
  const highPercent = ((high - min) / safeSpan) * 100;

  if (!dragStateRef.current) {
    pendingValueRef.current = [low, high];
  }

  const quantize = useCallback(
    (nextValue: number) => {
      const stepped = min + Math.round((nextValue - min) / step) * step;
      return Number(clampNumber(stepped, min, max).toFixed(precision));
    },
    [max, min, precision, step],
  );

  const emitValueChange = useCallback(
    (nextValue: MutableRangeSliderValue) => {
      pendingValueRef.current = nextValue;
      if (value === undefined) {
        setUncontrolledValue(nextValue);
      }
      onValueChange?.(nextValue);
    },
    [onValueChange, value],
  );

  const commitValue = useCallback(
    (nextValue: MutableRangeSliderValue) => {
      if (valuesEqual(nextValue, interactionStartValueRef.current)) return;
      onValueCommit?.(nextValue);
    },
    [onValueCommit],
  );

  const updateHandle = useCallback(
    (handle: RangeHandle, nextValue: number): MutableRangeSliderValue | null => {
      const quantized = quantize(nextValue);
      const next: MutableRangeSliderValue =
        handle === 'low'
          ? [Math.min(quantized, high - minGap), high]
          : [low, Math.max(quantized, low + minGap)];
      next[0] = clampNumber(next[0], min, max);
      next[1] = clampNumber(next[1], min, max);
      if (Object.is(next[0], low) && Object.is(next[1], high)) return null;
      emitValueChange(next);
      return next;
    },
    [emitValueChange, high, low, max, min, minGap, quantize],
  );

  const offsetRange = useCallback(
    (
      dragState: Extract<RangeDragState, { type: 'range' }>,
      pointerValue: number,
    ): MutableRangeSliderValue | null => {
      const minOffset = min - dragState.lowStart;
      const maxOffset = max - dragState.highStart;
      const rawOffset = pointerValue - dragState.pointerStart;
      const steppedOffset = Math.round(rawOffset / step) * step;
      const offset = clampNumber(steppedOffset, minOffset, maxOffset);
      const next: MutableRangeSliderValue = [
        Number((dragState.lowStart + offset).toFixed(precision)),
        Number((dragState.highStart + offset).toFixed(precision)),
      ];
      if (Object.is(next[0], low) && Object.is(next[1], high)) return null;
      emitValueChange(next);
      return next;
    },
    [emitValueChange, high, low, max, min, precision, step],
  );

  const valueFromPointer = (event: React.PointerEvent<HTMLDivElement>): number => {
    const rect = event.currentTarget.getBoundingClientRect();
    const ratio = rect.width > 0 ? clampNumber((event.clientX - rect.left) / rect.width, 0, 1) : 0;
    return min + ratio * safeSpan;
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (disabled || event.button !== 0) return;
    event.preventDefault();
    const pointerValue = valueFromPointer(event);
    interactionStartValueRef.current = [low, high];
    pendingValueRef.current = [low, high];
    const requestedRange = (event.target as HTMLElement).closest('[data-range-fill]');
    if (requestedRange) {
      dragStateRef.current = {
        type: 'range',
        pointerStart: pointerValue,
        lowStart: low,
        highStart: high,
      };
      event.currentTarget.setPointerCapture(event.pointerId);
      onInteractionStart?.();
      return;
    }
    const requestedHandle = (event.target as HTMLElement).dataset.rangeHandle as
      | RangeHandle
      | undefined;
    const handle =
      requestedHandle ??
      (Math.abs(pointerValue - low) <= Math.abs(pointerValue - high) ? 'low' : 'high');
    dragStateRef.current = { type: 'handle', handle };
    event.currentTarget.setPointerCapture(event.pointerId);
    onInteractionStart?.();
    updateHandle(handle, pointerValue);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const dragState = dragStateRef.current;
    if (!dragState || disabled) return;
    const pointerValue = valueFromPointer(event);
    if (dragState.type === 'range') {
      offsetRange(dragState, pointerValue);
    } else {
      updateHandle(dragState.handle, pointerValue);
    }
  };

  const finishPointerInteraction = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current) return;
    dragStateRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    commitValue(pendingValueRef.current);
    onInteractionEnd?.();
  };

  const handleKeyDown = (handle: RangeHandle, event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    const direction =
      event.key === 'ArrowLeft' || event.key === 'ArrowDown'
        ? -1
        : event.key === 'ArrowRight' || event.key === 'ArrowUp'
          ? 1
          : 0;
    if (direction === 0) return;
    event.preventDefault();
    interactionStartValueRef.current = [low, high];
    pendingValueRef.current = [low, high];
    onInteractionStart?.();
    const nextValue = updateHandle(handle, (handle === 'low' ? low : high) + direction * step);
    if (nextValue) {
      commitValue(nextValue);
    }
    onInteractionEnd?.();
  };

  return (
    <div
      className={cn('bb-range-slider', disabled && 'opacity-50')}
      data-custom-track={trackBackground ? 'true' : undefined}
      data-disabled={disabled ? '' : undefined}
    >
      <div
        className={cn(
          'relative h-[18px] touch-none select-none',
          disabled ? 'cursor-not-allowed' : 'cursor-pointer',
        )}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishPointerInteraction}
        onPointerCancel={finishPointerInteraction}
      >
        <div
          className="bb-range-slider__track absolute inset-x-0 top-1/2 -translate-y-1/2 rounded-full"
          style={trackBackground ? { background: trackBackground } : undefined}
        />
        <div
          data-range-fill
          title={`Drag to offset the ${label} range`}
          className={cn(
            'group absolute inset-y-0 touch-none',
            disabled ? 'cursor-not-allowed' : 'cursor-grab active:cursor-grabbing',
          )}
          style={{ left: `${lowPercent}%`, right: `${100 - highPercent}%` }}
        >
          <div className="bb-range-slider__selection pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 rounded-full transition group-hover:brightness-125" />
        </div>
        {(['low', 'high'] as const).map((handle) => {
          const handleValue = handle === 'low' ? low : high;
          const percent = handle === 'low' ? lowPercent : highPercent;
          return (
            <button
              key={handle}
              type="button"
              role="slider"
              aria-label={`${label} ${handle}`}
              aria-valuemin={min}
              aria-valuemax={max}
              aria-valuenow={handleValue}
              aria-valuetext={displayFormatter(handleValue)}
              disabled={disabled}
              data-range-handle={handle}
              onKeyDown={(event) => handleKeyDown(handle, event)}
              className="bb-range-slider__handle group appearance-none absolute top-0 z-[1] flex h-[18px] w-[18px] -translate-x-1/2 cursor-ew-resize items-center justify-center rounded-sm border-0 bg-transparent p-0 outline-none focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-1 focus-visible:outline-primary-400/55 disabled:cursor-not-allowed"
              style={{ left: `${percent}%` }}
            >
              <span
                aria-hidden="true"
                className="bb-range-slider__handle-marker pointer-events-none"
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
