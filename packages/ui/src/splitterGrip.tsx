import { useCallback, useEffect, useRef, useState } from 'react';
import { cn } from './cn';

const HANDLE_REVEAL_DELAY_MS = 220;
const HANDLE_STILLNESS_PX = 5;

export type SplitterGripOrientation = 'horizontal' | 'vertical' | 'both';

/** Directions in which pane dividers continue away from an intersection. */
export type SplitterJunctionTopology = 'cross' | 'up' | 'down' | 'left' | 'right';

/**
 * Reveal a splitter grip only after the pointer stays within its hit area.
 *
 * Keeping this separate from the distance-based rail glow allows a passing
 * cursor to animate the existing rail without changing its resize affordance.
 */
export function useSplitterGripIntent(isWithinArea: (x: number, y: number) => boolean) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const anchorRef = useRef<{ x: number; y: number } | null>(null);
  const [isReady, setIsReady] = useState(false);

  const clear = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    anchorRef.current = null;
    setIsReady(false);
  }, []);

  useEffect(
    () => () => {
      if (timerRef.current !== null) clearTimeout(timerRef.current);
    },
    [],
  );

  const update = useCallback(
    (x: number, y: number) => {
      if (!isWithinArea(x, y)) {
        clear();
        return;
      }
      if (isReady) return;

      const anchor = anchorRef.current;
      if (anchor && Math.hypot(x - anchor.x, y - anchor.y) <= HANDLE_STILLNESS_PX) {
        return;
      }

      if (timerRef.current !== null) clearTimeout(timerRef.current);
      anchorRef.current = { x, y };
      timerRef.current = setTimeout(() => {
        timerRef.current = null;
        setIsReady(true);
      }, HANDLE_REVEAL_DELAY_MS);
    },
    [clear, isReady, isWithinArea],
  );

  const finishDrag = useCallback(
    (x: number, y: number, isMouse: boolean) => {
      clear();
      if (isMouse && isWithinArea(x, y)) setIsReady(true);
    },
    [clear, isWithinArea],
  );

  return { isReady, clear, update, finishDrag };
}

interface SplitterGripProps {
  orientation: SplitterGripOrientation;
  /** T-shaped junctions draw only the divider branches that actually continue. */
  junctionTopology?: SplitterJunctionTopology;
  visible: boolean;
  dragging?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

/** Shared low-profile grip for straight rails and two-axis intersections. */
export function SplitterGrip({
  orientation,
  junctionTopology = 'cross',
  visible,
  dragging = false,
  className,
  style,
}: SplitterGripProps) {
  const lineClass = cn(
    'absolute rounded-full shadow-[0_1px_3px_rgba(0,0,0,0.45)]',
    dragging ? 'bg-primary-200/85' : 'bg-white/60',
  );
  const horizontalLine = cn(
    lineClass,
    'top-[10.5px] h-[3px]',
    junctionTopology === 'left'
      ? 'left-0 w-1/2'
      : junctionTopology === 'right'
        ? 'right-0 w-1/2'
        : 'left-0 w-full',
  );
  const verticalLine = cn(
    lineClass,
    'left-[10.5px] w-[3px]',
    junctionTopology === 'up'
      ? 'top-0 h-1/2'
      : junctionTopology === 'down'
        ? 'bottom-0 h-1/2'
        : 'top-0 h-full',
  );
  return (
    <div
      data-splitter-grip=""
      data-grip-orientation={orientation}
      data-grip-topology={orientation === 'both' ? junctionTopology : undefined}
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 transition-opacity duration-150',
        orientation === 'both'
          ? 'h-6 w-6'
          : orientation === 'vertical'
            ? 'h-6 w-[3px]'
            : 'h-[3px] w-6',
        className,
      )}
      style={{ ...style, opacity: visible ? (style?.opacity ?? 1) : 0 }}
    >
      {orientation === 'both' ? (
        <>
          <div data-grip-horizontal="" className={horizontalLine} />
          <div data-grip-vertical="" className={verticalLine} />
        </>
      ) : (
        <div className={cn(lineClass, 'h-full w-full')} />
      )}
    </div>
  );
}
