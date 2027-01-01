import React from 'react';
import {
  getScrollbarThumbGeometry,
  scrollbarThumbClassName,
  scrollbarThumbTransition,
  SCROLLBAR_EDGE_HOTZONE,
  SCROLLBAR_PRIMARY_HOTZONE,
  SCROLLBAR_EDGE_OFFSET,
  SCROLLBAR_CROSS_AXIS_INSET,
  SCROLLBAR_HIDE_DELAY,
} from './scrollbarThumb';

const QUERY = '(hover: hover) and (pointer: fine) and (forced-colors: none)';
const EMPTY = { size: 0, offset: 0, travel: 0, maxScroll: 0 };

export interface DocumentScrollbarProps {
  enabled?: boolean;
}

/** Overlay thumb for the native document scroll source. It does not introduce
 * another scroll container, so root scroll timelines and sticky panels still work.
 * Fine-pointer desktops opt in; touch and forced-colors keep native scrollbars. */
export function DocumentScrollbar({ enabled = true }: DocumentScrollbarProps) {
  const [available, setAvailable] = React.useState(false);
  const [metrics, setMetrics] = React.useState(EMPTY);
  const [near, setNear] = React.useState(false);
  const [hovered, setHovered] = React.useState(true);
  const [active, setActive] = React.useState(false);
  const [dragging, setDragging] = React.useState(false);
  const metricsRef = React.useRef(EMPTY);
  const drag = React.useRef<{
    pointerId: number;
    startY: number;
    startScroll: number;
    travel: number;
    maxScroll: number;
  } | null>(null);
  const hide = React.useRef<number | undefined>(undefined);
  const clearHide = React.useCallback(() => {
    if (hide.current !== undefined) window.clearTimeout(hide.current);
    hide.current = undefined;
  }, []);
  const scheduleHide = React.useCallback(() => {
    clearHide();
    hide.current = window.setTimeout(() => setActive(false), SCROLLBAR_HIDE_DELAY);
  }, [clearHide]);

  React.useEffect(() => {
    if (!enabled) {
      setAvailable(false);
      return;
    }
    const media = window.matchMedia(QUERY);
    const sync = () => setAvailable(media.matches);
    sync();
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, [enabled]);

  React.useEffect(() => {
    if (!available) return;
    const html = document.documentElement;
    const scroller = document.scrollingElement ?? html;
    html.setAttribute('data-bb-document-scrollbar', '');
    let frame = 0;
    const update = () => {
      frame = 0;
      const next = getScrollbarThumbGeometry(
        scroller.clientHeight,
        scroller.scrollHeight,
        scroller.scrollTop,
      );
      metricsRef.current = next;
      setMetrics((previous) =>
        Math.abs(previous.size - next.size) < 0.5 &&
        Math.abs(previous.offset - next.offset) < 0.5 &&
        previous.maxScroll === next.maxScroll
          ? previous
          : next,
      );
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    const onScroll = () => {
      setActive(true);
      scheduleHide();
      schedule();
    };
    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      setHovered(true);
      const { size, offset } = metricsRef.current;
      const start = SCROLLBAR_EDGE_OFFSET + offset;
      setNear(
        size > 0 &&
          html.clientWidth - event.clientX <= SCROLLBAR_EDGE_HOTZONE &&
          event.clientY >= start - SCROLLBAR_PRIMARY_HOTZONE &&
          event.clientY <= start + size + SCROLLBAR_PRIMARY_HOTZONE,
      );
    };
    const onLeave = () => {
      setHovered(false);
      setNear(false);
    };
    update();
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(schedule) : null;
    observer?.observe(document.body);
    observer?.observe(html);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('blur', onLeave);
    html.addEventListener('pointerleave', onLeave);
    return () => {
      html.removeAttribute('data-bb-document-scrollbar');
      observer?.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('blur', onLeave);
      html.removeEventListener('pointerleave', onLeave);
      if (frame) window.cancelAnimationFrame(frame);
      clearHide();
      drag.current = null;
      setDragging(false);
      setNear(false);
      setActive(false);
    };
  }, [available, clearHide, scheduleHide]);

  if (!available || metrics.size <= 0) return null;
  const expanded = near || dragging;
  const visible = hovered || active || dragging;
  return (
    <div
      aria-hidden="true"
      data-document-scrollbar=""
      data-scrollbar-thumb="vertical"
      className={scrollbarThumbClassName({
        axis: 'y',
        expanded,
        visible,
        dragging,
        interactive: expanded,
        position: 'fixed',
      })}
      style={{
        height: metrics.size,
        top: SCROLLBAR_EDGE_OFFSET + metrics.offset,
        right: SCROLLBAR_CROSS_AXIS_INSET,
        transitionDuration: scrollbarThumbTransition(active, expanded, visible),
        transitionProperty: 'opacity, width',
        transitionTimingFunction: 'ease-out',
      }}
      onPointerDown={(event) => {
        if (event.button !== 0) return;
        const scroller = document.scrollingElement ?? document.documentElement;
        drag.current = {
          pointerId: event.pointerId,
          startY: event.clientY,
          startScroll: scroller.scrollTop,
          travel: Math.max(1, metrics.travel),
          maxScroll: metrics.maxScroll,
        };
        setDragging(true);
        setActive(true);
        clearHide();
        event.preventDefault();
        event.stopPropagation();
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event) => {
        const current = drag.current;
        if (!current || current.pointerId !== event.pointerId) return;
        event.preventDefault();
        const scroll =
          current.startScroll +
          ((event.clientY - current.startY) * current.maxScroll) / current.travel;
        (document.scrollingElement ?? document.documentElement).scrollTop = Math.max(
          0,
          Math.min(current.maxScroll, scroll),
        );
      }}
      onPointerUp={(event) => {
        if (drag.current?.pointerId !== event.pointerId) return;
        drag.current = null;
        setDragging(false);
        scheduleHide();
        if (event.currentTarget.hasPointerCapture(event.pointerId))
          event.currentTarget.releasePointerCapture(event.pointerId);
      }}
      onPointerCancel={() => {
        drag.current = null;
        setDragging(false);
        scheduleHide();
      }}
      onLostPointerCapture={() => {
        drag.current = null;
        setDragging(false);
        scheduleHide();
      }}
    />
  );
}
