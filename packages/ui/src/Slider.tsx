import React, { useCallback, useEffect, useRef, useState } from 'react';
import { cn } from './cn';
import { clampNumber } from './numeric';

export interface SliderProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  'children' | 'defaultValue' | 'max' | 'min' | 'step' | 'type' | 'value'
> {
  [dataAttribute: `data-${string}`]: string | number | undefined;
  /** React 19 ref passed directly to the native range input. */
  ref?: React.Ref<HTMLInputElement>;
  /** Accessible label for the native range input. */
  label: string;
  value?: number;
  defaultValue?: number;
  min?: number;
  max?: number;
  step?: number;
  onValueChange?: (value: number) => void;
  onValueCommit?: (value: number) => void;
  onInteractionStart?: () => void;
  onInteractionEnd?: () => void;
  /** Discard an interrupted gesture. Defaults to the existing end behavior. */
  onInteractionCancel?: () => void;
  displayFormatter?: (value: number) => string;
  /** Class for the non-semantic outer layout element. `className` targets the range input. */
  rootClassName?: string;
  /** Optional non-interactive content layered underneath the native range input. */
  trackOverlay?: React.ReactNode;
  /**
   * Optional semantic neutral/default value used as the visual accent origin.
   * When omitted, the historical min-to-value fill remains unchanged.
   */
  accentOrigin?: number;
  /** Optional named lower endpoint. Its value must be one track step below min.
   * Values between this endpoint and min remain numeric, not special states. */
  lowerEndpoint?: Readonly<{ value: number; label: string }>;
  /** Adds one overflow step beyond max and uses this text for its accessible value. */
  overflowLabel?: string;
}

const RANGE_KEYS = new Set([
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ArrowUp',
  'End',
  'Home',
  'PageDown',
  'PageUp',
]);

const toPercent = (value: number, min: number, max: number): number => {
  const range = max - min;
  if (!Number.isFinite(range) || range <= 0) return 0;
  return clampNumber(((value - min) / range) * 100, 0, 100);
};

/**
 * Headerless native range track with controlled/uncontrolled state, live-change/final-commit
 * semantics, and provider-independent interaction lifecycle callbacks.
 */
export function Slider({
  ref: forwardedRef,
  label,
  value,
  defaultValue,
  min = 0,
  max = 200,
  step = 1,
  onValueChange,
  onValueCommit,
  onInteractionStart,
  onInteractionEnd,
  onInteractionCancel,
  displayFormatter = (nextValue) => nextValue.toString(),
  disabled = false,
  accentOrigin,
  lowerEndpoint,
  overflowLabel,
  rootClassName,
  trackOverlay,
  className,
  'aria-label': ariaLabel,
  'aria-valuetext': ariaValueText,
  onPointerDown,
  onBlur,
  onKeyDown,
  onKeyUp,
  onInput,
  ...inputProps
}: SliderProps) {
  const [uncontrolledValue, setUncontrolledValue] = useState(() => defaultValue ?? min);
  const currentValue = value ?? uncontrolledValue;
  const cleanupRef = useRef<(() => void) | null>(null);
  const pendingValueRef = useRef(currentValue);
  const interactionStartValueRef = useRef(currentValue);
  const keyboardInteractionRef = useRef(false);
  const interactionActiveRef = useRef(false);
  const interactionCallbacksRef = useRef({
    onInteractionStart,
    onInteractionEnd,
    onInteractionCancel,
  });
  interactionCallbacksRef.current = { onInteractionStart, onInteractionEnd, onInteractionCancel };
  const isLowerEndpoint = lowerEndpoint !== undefined && currentValue === lowerEndpoint.value;
  const effectiveMin = lowerEndpoint?.value ?? min;
  const trackValue = lowerEndpoint && !isLowerEndpoint ? Math.max(min, currentValue) : currentValue;
  const isOverflow = overflowLabel !== undefined && currentValue > max;
  const effectiveMax = overflowLabel !== undefined ? max + step : max;
  const valuePercent = toPercent(trackValue, effectiveMin, effectiveMax);
  const hasAccentOrigin = accentOrigin !== undefined && Number.isFinite(accentOrigin);
  const resolvedAccentOrigin = clampNumber(accentOrigin ?? min, effectiveMin, max);
  const accentOriginPercent = toPercent(resolvedAccentOrigin, effectiveMin, effectiveMax);
  const useAccentOrigin = hasAccentOrigin && !isOverflow && !isLowerEndpoint;
  const accentStartPercent = Math.min(valuePercent, accentOriginPercent);
  const accentEndPercent = Math.max(valuePercent, accentOriginPercent);
  const legacyFillPercent = useAccentOrigin ? 0 : valuePercent;
  const showAccentOriginMarker =
    useAccentOrigin && accentOriginPercent > 0 && accentOriginPercent < 100;

  useEffect(() => {
    if (!cleanupRef.current && !keyboardInteractionRef.current) {
      pendingValueRef.current = currentValue;
    }
  }, [currentValue]);

  const startInteraction = useCallback(() => {
    if (interactionActiveRef.current) return;
    interactionActiveRef.current = true;
    interactionCallbacksRef.current.onInteractionStart?.();
  }, []);

  const endInteraction = useCallback((cancelled = false) => {
    if (!interactionActiveRef.current) return;
    interactionActiveRef.current = false;
    const callbacks = interactionCallbacksRef.current;
    if (cancelled && callbacks.onInteractionCancel) callbacks.onInteractionCancel();
    else callbacks.onInteractionEnd?.();
  }, []);

  const emitValueChange = useCallback(
    (nextValue: number) => {
      pendingValueRef.current = nextValue;
      if (value === undefined) {
        setUncontrolledValue(nextValue);
      }
      onValueChange?.(nextValue);
    },
    [onValueChange, value],
  );

  const commitPendingValue = useCallback(() => {
    const nextValue = pendingValueRef.current;
    if (Object.is(nextValue, interactionStartValueRef.current)) return;
    onValueCommit?.(nextValue);
  }, [onValueCommit]);

  const releaseInteractionListeners = useCallback(() => {
    cleanupRef.current?.();
    cleanupRef.current = null;
  }, []);

  const finishInteraction = useCallback(() => {
    releaseInteractionListeners();
    commitPendingValue();
    endInteraction();
  }, [commitPendingValue, endInteraction, releaseInteractionListeners]);

  useEffect(
    () => () => {
      releaseInteractionListeners();
      endInteraction(true);
    },
    [endInteraction, releaseInteractionListeners],
  );

  const handleInteractionStart = useCallback(
    (pointerId: number) => {
      if (disabled || interactionActiveRef.current) return;
      interactionStartValueRef.current = currentValue;
      pendingValueRef.current = currentValue;
      startInteraction();
      if (typeof window === 'undefined') return;

      const finish = (event: PointerEvent) => {
        if (event.pointerId !== pointerId) return;
        if (event.type === 'pointercancel' && interactionCallbacksRef.current.onInteractionCancel) {
          releaseInteractionListeners();
          endInteraction(true);
        } else finishInteraction();
      };
      window.addEventListener('pointerup', finish, true);
      window.addEventListener('pointercancel', finish, true);
      cleanupRef.current = () => {
        window.removeEventListener('pointerup', finish, true);
        window.removeEventListener('pointercancel', finish, true);
      };
    },
    [
      currentValue,
      disabled,
      finishInteraction,
      releaseInteractionListeners,
      startInteraction,
      endInteraction,
    ],
  );

  const handleRangeBlur = useCallback(() => {
    if (cleanupRef.current) {
      finishInteraction();
      return;
    }
    if (keyboardInteractionRef.current) {
      keyboardInteractionRef.current = false;
      commitPendingValue();
      endInteraction();
    }
  }, [commitPendingValue, endInteraction, finishInteraction]);

  const handleRangeKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (disabled || !RANGE_KEYS.has(event.key) || keyboardInteractionRef.current) return;
      keyboardInteractionRef.current = true;
      interactionStartValueRef.current = currentValue;
      pendingValueRef.current = currentValue;
      startInteraction();
    },
    [currentValue, disabled, startInteraction],
  );

  const handleRangeKeyUp = useCallback(
    (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (!keyboardInteractionRef.current || !RANGE_KEYS.has(event.key)) return;
      keyboardInteractionRef.current = false;
      commitPendingValue();
      endInteraction();
    },
    [commitPendingValue, endInteraction],
  );

  return (
    <div className={cn('bb-slider', disabled && 'opacity-50', rootClassName)}>
      <div
        className={cn('glass-slider-container', isOverflow && 'glass-slider-overflow')}
        data-slider-accent-origin={useAccentOrigin ? '' : undefined}
        data-slider-lower-endpoint={isLowerEndpoint ? '' : undefined}
        style={
          {
            '--slider-fill-percent': `${legacyFillPercent}%`,
            '--slider-value-ratio': valuePercent / 100,
            '--slider-accent-origin-percent': `${accentOriginPercent}%`,
            '--slider-accent-start-percent': `${accentStartPercent}%`,
            '--slider-accent-end-percent': `${accentEndPercent}%`,
          } as React.CSSProperties
        }
      >
        {trackOverlay ? <div className="bb-slider__track-overlay">{trackOverlay}</div> : null}
        {useAccentOrigin ? (
          <span
            aria-hidden="true"
            data-slider-accent-range=""
            style={{
              position: 'absolute',
              top: '50%',
              left: `${accentStartPercent}%`,
              width: `${accentEndPercent - accentStartPercent}%`,
              height: '2px',
              borderRadius: '999px',
              background: 'rgb(var(--bb-color-accent-400) / 0.65)',
              pointerEvents: 'none',
              transform: 'translateY(-50%)',
            }}
          />
        ) : null}
        {showAccentOriginMarker ? (
          <span
            aria-hidden="true"
            data-slider-accent-origin-marker=""
            style={{
              position: 'absolute',
              top: '50%',
              left: `${accentOriginPercent}%`,
              width: '1px',
              height: '7px',
              borderRadius: '999px',
              background: 'rgb(var(--bb-color-neutral-300) / 0.55)',
              pointerEvents: 'none',
              transform: 'translate(-50%, -50%)',
            }}
          />
        ) : null}
        <input
          {...inputProps}
          ref={forwardedRef}
          type="range"
          min={effectiveMin}
          max={effectiveMax}
          step={step}
          value={trackValue}
          disabled={disabled}
          aria-label={ariaLabel ?? label}
          aria-valuetext={
            ariaValueText ??
            (isLowerEndpoint
              ? lowerEndpoint.label
              : isOverflow
                ? overflowLabel
                : displayFormatter(currentValue))
          }
          onPointerDown={(event) => {
            onPointerDown?.(event);
            if (!event.defaultPrevented) handleInteractionStart(event.pointerId);
          }}
          onBlur={(event) => {
            onBlur?.(event);
            if (!event.defaultPrevented) handleRangeBlur();
          }}
          onKeyDown={(event) => {
            onKeyDown?.(event);
            if (!event.defaultPrevented) handleRangeKeyDown(event);
          }}
          onKeyUp={(event) => {
            onKeyUp?.(event);
            if (!event.defaultPrevented) handleRangeKeyUp(event);
          }}
          onInput={(event) => {
            onInput?.(event);
            if (!disabled && !event.defaultPrevented) {
              emitValueChange(parseFloat(event.currentTarget.value));
            }
          }}
          className={cn('glass-slider', className)}
        />
      </div>
    </div>
  );
}
