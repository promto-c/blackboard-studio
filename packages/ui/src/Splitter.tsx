import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { cn } from './cn';
import { clampNumber } from './numeric';
import { SplitterGrip, useSplitterGripIntent } from './splitterGrip';

export type SplitterOrientation = 'horizontal' | 'vertical';
export type SplitterUnit = 'px' | 'percent';
export interface SplitterInteractionRange {
  start?: number;
  end?: number;
}
type RailBounds = { offset: number; size: number };
const RAIL_PROXIMITY_PX = 28;
const RAIL_END_MARGIN_PX = 16;
const HANDLE_INTENT_RADIUS_PX = 8;
const DRAG_THRESHOLD_PX = 3;

export interface SplitterProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  'defaultValue' | 'onChange'
> {
  orientation: SplitterOrientation;
  label: string;
  value: number;
  min: number;
  max: number;
  onValueChange: (value: number) => void;
  onValueCommit?: (value: number) => void;
  resetValue?: number;
  measurementRef?: React.RefObject<HTMLElement | null>;
  unit?: SplitterUnit;
  direction?: 1 | -1;
  step?: number;
  largeStep?: number;
  formatValue?: (value: number) => string;
  interactionRange?: SplitterInteractionRange;
  disabled?: boolean;
  rootClassName?: string;
  /** Optional overlay anchored to this measured rail (e.g. a two-axis junction). */
  endAdornment?: React.ReactNode;
}

const mixChannel = (from: number, to: number, amount: number) =>
  Math.round(from + (to - from) * amount);
const getEdgeVisibility = (
  interactionRatio: number,
  hideHandleBeforeRatio: number,
  hideHandleAfterRatio: number,
) => {
  const beforeVisibility =
    hideHandleBeforeRatio <= 0 ? 1 : clampNumber(interactionRatio / hideHandleBeforeRatio, 0, 1);
  const afterVisibility =
    hideHandleAfterRatio >= 1
      ? 1
      : clampNumber((1 - interactionRatio) / (1 - hideHandleAfterRatio), 0, 1);
  return Math.min(beforeVisibility, afterVisibility);
};

const findVisibleRailReferenceElement = (element: Element | null): HTMLElement | null => {
  if (!(element instanceof HTMLElement)) return null;

  // The splitter separates sibling panels, not their first children. A panel's
  // first child may only be a header, toolbar, or one column of a wider row.
  // Measuring it truncates the hit area even though the panel fills the edge.
  const rect = element.getBoundingClientRect();
  if (rect.width > 0 && rect.height > 0) return element;

  // A zero-sized wrapper can still host the actual panel (e.g. an overlay).
  const firstElementChild = element.firstElementChild;
  if (firstElementChild instanceof HTMLElement) {
    const childRect = firstElementChild.getBoundingClientRect();
    if (childRect.width > 0 && childRect.height > 0) return firstElementChild;
  }

  return null;
};

const areRailBoundsEqual = (a: RailBounds | null, b: RailBounds | null): boolean => {
  if (a === b) return true;
  if (!a || !b) return false;
  return Math.abs(a.offset - b.offset) < 0.5 && Math.abs(a.size - b.size) < 0.5;
};

export const Splitter = React.forwardRef<HTMLDivElement, SplitterProps>(function Splitter(
  {
    orientation,
    label,
    value,
    min,
    max,
    onValueChange,
    onValueCommit,
    resetValue,
    measurementRef,
    unit = 'px',
    direction = 1,
    step = unit === 'percent' ? 2 : 8,
    largeStep = unit === 'percent' ? 6 : 24,
    formatValue,
    interactionRange,
    disabled = false,
    rootClassName = '',
    endAdornment,
    className = '',
    title,
    tabIndex,
    onBlur,
    onDoubleClick,
    onFocus,
    onKeyDown,
    onPointerDown,
    onPointerEnter,
    onPointerLeave,
    onPointerMove,
    'aria-label': ariaLabel,
    ...separatorProps
  },
  forwardedRef,
) {
  const railRootRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<HTMLDivElement>(null);
  const cleanupRef = useRef<(() => void) | null>(null);
  const latestValueRef = useRef(value);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [proximityStrength, setProximityStrength] = useState(0);
  const [railBounds, setRailBounds] = useState<RailBounds | null>(null);

  // Splitters are persistent resize affordances, so keep labels for accessibility without
  // showing hover/focus tooltips over nearby editing controls.
  const resolvedLabel = ariaLabel ?? title ?? `Resize ${label.toLowerCase()}`;
  const isVerticalRail = orientation === 'vertical';
  const movementAxis = isVerticalRail ? 'x' : 'y';
  const hideHandleBeforeRatio = clampNumber(interactionRange?.start ?? 0, 0, 1);
  const hideHandleAfterRatio = clampNumber(interactionRange?.end ?? 1, 0, 1);
  const [interactionRatio, setInteractionRatio] = useState(0.5);
  const interactionStrength = isDragging
    ? 1
    : Math.max(isHovered || isFocused ? 1 : 0, proximityStrength);
  const handleVisibility = getEdgeVisibility(
    interactionRatio,
    hideHandleBeforeRatio,
    hideHandleAfterRatio,
  );

  const displayValue = useMemo(() => {
    if (formatValue) return formatValue(value);
    const roundedValue = Math.round(value);
    return unit === 'percent' ? `${roundedValue}%` : `${roundedValue}px`;
  }, [formatValue, unit, value]);

  useEffect(() => {
    if (!isDragging) latestValueRef.current = value;
  }, [isDragging, value]);

  const releasePointerListeners = useCallback(() => {
    cleanupRef.current?.();
    cleanupRef.current = null;
  }, []);

  useEffect(() => releasePointerListeners, [releasePointerListeners]);

  const isPointerInHandleArea = useCallback(
    (clientX: number, clientY: number) => {
      const railRect = handleRef.current?.getBoundingClientRect();
      if (!railRect) return false;

      const alongValue = isVerticalRail ? clientY : clientX;
      const alongStart = isVerticalRail ? railRect.top : railRect.left;
      const alongEnd = isVerticalRail ? railRect.bottom : railRect.right;
      const crossCenter = isVerticalRail
        ? railRect.left + railRect.width / 2
        : railRect.top + railRect.height / 2;
      const crossValue = isVerticalRail ? clientX : clientY;

      return (
        alongValue >= alongStart &&
        alongValue <= alongEnd &&
        Math.abs(crossValue - crossCenter) <= HANDLE_INTENT_RADIUS_PX
      );
    },
    [isVerticalRail],
  );

  const {
    isReady: hasHandleIntent,
    clear: clearHandleIntent,
    update: updateHandleIntent,
    finishDrag: finishHandleDrag,
  } = useSplitterGripIntent(isPointerInHandleArea);
  const isHandleVisible = (hasHandleIntent || isFocused || isDragging) && handleVisibility > 0;

  const syncRailBounds = useCallback(() => {
    const railRoot = railRootRef.current;
    const parentElement = railRoot?.parentElement;
    if (!railRoot || !parentElement) {
      setRailBounds((current) => (current === null ? current : null));
      return;
    }

    const parentRect = parentElement.getBoundingClientRect();
    const referenceElement =
      findVisibleRailReferenceElement(railRoot.previousElementSibling) ??
      findVisibleRailReferenceElement(railRoot.nextElementSibling);

    if (!referenceElement) {
      setRailBounds((current) => (current === null ? current : null));
      return;
    }

    const referenceRect = referenceElement.getBoundingClientRect();
    const nextBounds = isVerticalRail
      ? { offset: referenceRect.top - parentRect.top, size: referenceRect.height }
      : { offset: referenceRect.left - parentRect.left, size: referenceRect.width };

    if (nextBounds.size <= 0) {
      setRailBounds((current) => (current === null ? current : null));
      return;
    }

    setRailBounds((current) => (areRailBoundsEqual(current, nextBounds) ? current : nextBounds));
  }, [isVerticalRail]);

  useEffect(() => {
    const railRoot = railRootRef.current;
    const parentElement = railRoot?.parentElement;
    if (!railRoot || !parentElement) return;

    syncRailBounds();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', syncRailBounds);
      return () => window.removeEventListener('resize', syncRailBounds);
    }

    const resizeObserver = new ResizeObserver(() => syncRailBounds());
    resizeObserver.observe(parentElement);
    resizeObserver.observe(railRoot);

    const observeSibling = (element: Element | null) => {
      if (!(element instanceof HTMLElement)) return;
      resizeObserver.observe(element);
      const firstElementChild = element.firstElementChild;
      if (firstElementChild instanceof HTMLElement) {
        resizeObserver.observe(firstElementChild);
      }
    };

    observeSibling(railRoot.previousElementSibling);
    observeSibling(railRoot.nextElementSibling);

    window.addEventListener('resize', syncRailBounds);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', syncRailBounds);
    };
  }, [syncRailBounds]);

  const getMeasurementSize = useCallback(() => {
    const measurementElement = measurementRef?.current ?? handleRef.current?.parentElement;
    if (!measurementElement) return 0;
    const rect = measurementElement.getBoundingClientRect();
    return movementAxis === 'x' ? rect.width : rect.height;
  }, [measurementRef, movementAxis]);

  const updateInteractionPosition = useCallback(
    (clientX: number, clientY: number) => {
      const railRect = handleRef.current?.getBoundingClientRect();
      if (!railRect) return;

      const railLength = isVerticalRail ? railRect.height : railRect.width;
      if (railLength <= 0) return;

      const offset = isVerticalRail ? clientY - railRect.top : clientX - railRect.left;
      setInteractionRatio(clampNumber(offset / railLength, 0, 1));
    },
    [isVerticalRail],
  );

  const getProximityStrength = useCallback(
    (clientX: number, clientY: number) => {
      const railRect = handleRef.current?.getBoundingClientRect();
      if (!railRect) return 0;

      const alongValue = isVerticalRail ? clientY : clientX;
      const alongStart = isVerticalRail ? railRect.top : railRect.left;
      const alongEnd = isVerticalRail ? railRect.bottom : railRect.right;

      if (
        alongValue < alongStart - RAIL_END_MARGIN_PX ||
        alongValue > alongEnd + RAIL_END_MARGIN_PX
      ) {
        return 0;
      }

      const railCenter = isVerticalRail
        ? railRect.left + railRect.width / 2
        : railRect.top + railRect.height / 2;
      const crossValue = isVerticalRail ? clientX : clientY;
      return clampNumber(1 - Math.abs(crossValue - railCenter) / RAIL_PROXIMITY_PX, 0, 1);
    },
    [isVerticalRail],
  );

  const syncPointerProximity = useCallback(
    (clientX: number, clientY: number) => {
      const nextStrength = getProximityStrength(clientX, clientY);
      setProximityStrength(nextStrength);
      if (nextStrength > 0) {
        updateInteractionPosition(clientX, clientY);
      }
    },
    [getProximityStrength, updateInteractionPosition],
  );

  const emitValue = useCallback(
    (nextValue: number, commit = false) => {
      const clampedValue = clampNumber(nextValue, min, max);
      latestValueRef.current = clampedValue;
      onValueChange(clampedValue);
      if (commit) onValueCommit?.(clampedValue);
    },
    [max, min, onValueChange, onValueCommit],
  );

  const handlePointerDown = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      onPointerDown?.(event);
      if (event.defaultPrevented || disabled || event.button !== 0) return;

      event.preventDefault();
      updateInteractionPosition(event.clientX, event.clientY);
      setProximityStrength(1);
      clearHandleIntent();

      const startValue = value;
      const startX = event.clientX;
      const startY = event.clientY;
      let hasResized = false;
      const previousCursor = document.body.style.cursor;
      const previousUserSelect = document.body.style.userSelect;

      document.body.style.cursor = movementAxis === 'x' ? 'col-resize' : 'row-resize';
      document.body.style.userSelect = 'none';
      setIsDragging(true);

      const handlePointerMove = (moveEvent: PointerEvent) => {
        updateInteractionPosition(moveEvent.clientX, moveEvent.clientY);
        const delta =
          movementAxis === 'x' ? moveEvent.clientX - startX : moveEvent.clientY - startY;
        if (Math.abs(delta) < DRAG_THRESHOLD_PX) return;
        const normalizedDelta =
          unit === 'percent'
            ? ((direction * delta) / Math.max(getMeasurementSize(), 1)) * 100
            : direction * delta;

        hasResized = true;
        emitValue(startValue + normalizedDelta);
      };

      const cleanup = () => {
        window.removeEventListener('pointermove', handlePointerMove);
        window.removeEventListener('pointerup', handlePointerUp);
        window.removeEventListener('pointercancel', handlePointerUp);
        document.body.style.cursor = previousCursor;
        document.body.style.userSelect = previousUserSelect;
        setIsDragging(false);
      };

      const handlePointerUp = (upEvent: PointerEvent) => {
        cleanup();
        syncPointerProximity(upEvent.clientX, upEvent.clientY);
        finishHandleDrag(upEvent.clientX, upEvent.clientY, upEvent.pointerType === 'mouse');
        if (hasResized) onValueCommit?.(latestValueRef.current);
        cleanupRef.current = null;
      };

      cleanupRef.current = cleanup;

      window.addEventListener('pointermove', handlePointerMove);
      window.addEventListener('pointerup', handlePointerUp);
      window.addEventListener('pointercancel', handlePointerUp);
    },
    [
      clearHandleIntent,
      disabled,
      direction,
      emitValue,
      finishHandleDrag,
      getMeasurementSize,
      movementAxis,
      onPointerDown,
      onValueCommit,
      syncPointerProximity,
      unit,
      updateInteractionPosition,
      value,
    ],
  );

  useEffect(() => {
    if (disabled) {
      setProximityStrength(0);
      clearHandleIntent();
      return;
    }

    const handleWindowPointerMove = (event: PointerEvent) => {
      if (isDragging) return;
      if (event.pointerType && event.pointerType !== 'mouse') {
        setProximityStrength(0);
        clearHandleIntent();
        return;
      }

      syncPointerProximity(event.clientX, event.clientY);
      updateHandleIntent(event.clientX, event.clientY);
    };

    const handleWindowMouseLeave = () => {
      if (!isDragging) {
        setProximityStrength(0);
        clearHandleIntent();
      }
    };

    window.addEventListener('pointermove', handleWindowPointerMove);
    document.documentElement.addEventListener('mouseleave', handleWindowMouseLeave);
    window.addEventListener('blur', handleWindowMouseLeave);

    return () => {
      window.removeEventListener('pointermove', handleWindowPointerMove);
      document.documentElement.removeEventListener('mouseleave', handleWindowMouseLeave);
      window.removeEventListener('blur', handleWindowMouseLeave);
    };
  }, [clearHandleIntent, disabled, isDragging, syncPointerProximity, updateHandleIntent]);

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(event);
      if (event.defaultPrevented || disabled) return;
      const deltaStep = event.shiftKey ? largeStep : step;
      const positiveKeys = movementAxis === 'x' ? ['ArrowRight'] : ['ArrowDown'];
      const negativeKeys = movementAxis === 'x' ? ['ArrowLeft'] : ['ArrowUp'];

      if (positiveKeys.includes(event.key)) {
        event.preventDefault();
        emitValue(value + direction * deltaStep, true);
        return;
      }

      if (negativeKeys.includes(event.key)) {
        event.preventDefault();
        emitValue(value - direction * deltaStep, true);
        return;
      }

      if (event.key === 'Home') {
        event.preventDefault();
        emitValue(min, true);
        return;
      }

      if (event.key === 'End') {
        event.preventDefault();
        emitValue(max, true);
        return;
      }

      if (resetValue !== undefined && (event.key === 'Enter' || event.key === ' ')) {
        event.preventDefault();
        emitValue(resetValue, true);
      }
    },
    [
      direction,
      disabled,
      emitValue,
      largeStep,
      max,
      min,
      movementAxis,
      onKeyDown,
      resetValue,
      step,
      value,
    ],
  );

  const handleDoubleClick = useCallback(
    (event: React.MouseEvent<HTMLDivElement>) => {
      onDoubleClick?.(event);
      if (event.defaultPrevented || disabled || resetValue === undefined) return;
      emitValue(resetValue, true);
    },
    [disabled, emitValue, onDoubleClick, resetValue],
  );

  const interactionPositionStyle: React.CSSProperties = isVerticalRail
    ? { top: `${interactionRatio * 100}%` }
    : { left: `${interactionRatio * 100}%` };
  const interactionPercent = interactionRatio * 100;
  const lineGlowHalfSpan = 50 + interactionStrength * 22;
  const lineCoreHalfSpan = 0.75 + interactionStrength * 4.25;
  const lineFadeStart = Math.max(interactionPercent - lineGlowHalfSpan, 0);
  const lineCoreStart = Math.max(interactionPercent - lineCoreHalfSpan, 0);
  const lineCoreEnd = Math.min(interactionPercent + lineCoreHalfSpan, 100);
  const lineFadeEnd = Math.min(interactionPercent + lineGlowHalfSpan, 100);
  const lineAccentColor = `rgb(${mixChannel(255, 45, interactionStrength)} ${mixChannel(
    255,
    212,
    interactionStrength,
  )} ${mixChannel(255, 191, interactionStrength)} / ${0.08 + interactionStrength * 0.52})`;
  const lineShoulderColor = `rgb(${mixChannel(255, 45, interactionStrength)} ${mixChannel(
    255,
    212,
    interactionStrength,
  )} ${mixChannel(255, 191, interactionStrength)} / ${0.03 + interactionStrength * 0.22})`;
  const railBoundsStyle: React.CSSProperties = railBounds
    ? isVerticalRail
      ? { top: railBounds.offset, height: railBounds.size }
      : { left: railBounds.offset, width: railBounds.size }
    : {};
  const lineStyle: React.CSSProperties = {
    // Endpoint masks are for grips, not for the cursor-following line. At a
    // crossed splitter, the line must continue into the junction.
    opacity: interactionStrength > 0 ? 0.18 + interactionStrength * 0.82 : 0,
    backgroundImage: isVerticalRail
      ? `linear-gradient(to bottom, transparent 0%, transparent ${lineFadeStart}%, ${lineShoulderColor} ${lineCoreStart}%, ${lineAccentColor} ${interactionPercent}%, ${lineShoulderColor} ${lineCoreEnd}%, transparent ${lineFadeEnd}%, transparent 100%)`
      : `linear-gradient(to right, transparent 0%, transparent ${lineFadeStart}%, ${lineShoulderColor} ${lineCoreStart}%, ${lineAccentColor} ${interactionPercent}%, ${lineShoulderColor} ${lineCoreEnd}%, transparent ${lineFadeEnd}%, transparent 100%)`,
  };
  const handleStyle: React.CSSProperties = {
    ...interactionPositionStyle,
    opacity: handleVisibility,
  };

  return (
    <div
      ref={railRootRef}
      className={cn(
        'relative shrink-0 overflow-visible pointer-events-none',
        endAdornment ? 'z-30' : 'z-20',
        isVerticalRail ? 'h-full w-0' : 'h-0 w-full',
        rootClassName,
      )}
      style={railBoundsStyle}
    >
      <div
        {...separatorProps}
        ref={(node) => {
          handleRef.current = node;
          if (typeof forwardedRef === 'function') forwardedRef(node);
          else if (forwardedRef) forwardedRef.current = node;
        }}
        role="separator"
        tabIndex={disabled ? -1 : (tabIndex ?? 0)}
        aria-disabled={disabled || undefined}
        aria-label={resolvedLabel}
        aria-orientation={orientation}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={displayValue}
        data-disabled={disabled ? '' : undefined}
        data-dragging={isDragging ? '' : undefined}
        data-handle-ready={hasHandleIntent ? '' : undefined}
        data-orientation={orientation}
        onPointerDown={handlePointerDown}
        onDoubleClick={handleDoubleClick}
        onKeyDown={handleKeyDown}
        onPointerEnter={(event) => {
          onPointerEnter?.(event);
          if (event.defaultPrevented || disabled) return;
          setIsHovered(true);
          updateInteractionPosition(event.clientX, event.clientY);
        }}
        onPointerMove={(event) => {
          onPointerMove?.(event);
          if (!event.defaultPrevented && !disabled) {
            updateInteractionPosition(event.clientX, event.clientY);
          }
        }}
        onPointerLeave={(event) => {
          onPointerLeave?.(event);
          setIsHovered(false);
        }}
        onFocus={(event) => {
          onFocus?.(event);
          if (!event.defaultPrevented && !disabled) setIsFocused(true);
        }}
        onBlur={(event) => {
          onBlur?.(event);
          setIsFocused(false);
        }}
        className={cn(
          'absolute touch-none select-none outline-none pointer-events-auto',
          isVerticalRail
            ? 'left-0 top-0 h-full w-4 -translate-x-1/2'
            : 'left-0 top-0 h-4 w-full -translate-y-1/2',
          disabled
            ? 'cursor-not-allowed opacity-50'
            : isHandleVisible
              ? isVerticalRail
                ? 'cursor-col-resize'
                : 'cursor-row-resize'
              : 'cursor-default',
          className,
        )}
      >
        <div
          style={lineStyle}
          className={cn(
            'pointer-events-none absolute transition-opacity duration-200',
            isVerticalRail
              ? 'inset-y-0 left-1/2 w-px -translate-x-1/2'
              : 'inset-x-0 top-1/2 h-px -translate-y-1/2',
          )}
        />
        <SplitterGrip
          orientation={orientation}
          visible={isHandleVisible}
          dragging={isDragging}
          style={handleStyle}
        />
      </div>
      {endAdornment}
    </div>
  );
});

Splitter.displayName = 'Splitter';
