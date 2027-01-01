import { cn } from './cn';

export const SCROLLBAR_EDGE_OFFSET = 4;
export const SCROLLBAR_CROSS_AXIS_INSET = 3;
export const SCROLLBAR_EDGE_HOTZONE = 18;
export const SCROLLBAR_PRIMARY_HOTZONE = 6;
export const SCROLLBAR_HIDE_DELAY = 640;
const MIN_THUMB_SIZE = 36;

export function getScrollbarThumbGeometry(viewport: number, content: number, scroll: number) {
  const maxScroll = Math.max(0, content - viewport);
  const track = Math.max(0, viewport - SCROLLBAR_EDGE_OFFSET * 2);
  const size =
    maxScroll > 0 && viewport > 0 ? Math.max(MIN_THUMB_SIZE, (viewport / content) * track) : 0;
  const travel = Math.max(0, track - size);
  return {
    size,
    offset: maxScroll ? Math.max(0, Math.min(1, scroll / maxScroll)) * travel : 0,
    travel,
    maxScroll,
  };
}

export function scrollbarThumbClassName({
  axis,
  expanded,
  visible,
  dragging,
  interactive,
  position = 'absolute',
}: {
  axis: 'x' | 'y';
  expanded: boolean;
  visible: boolean;
  dragging: boolean;
  interactive: boolean;
  position?: 'absolute' | 'fixed';
}) {
  return cn(
    position,
    'z-20 rounded-full hover:bg-white/30 active:bg-white/50 shadow-[0_0_0_1px_rgba(255,255,255,0.08)] touch-none',
    dragging ? 'cursor-grabbing' : 'cursor-grab',
    axis === 'y' ? (expanded ? 'w-2' : 'w-0.5') : expanded ? 'h-2' : 'h-0.5',
    visible ? 'opacity-100' : 'opacity-0',
    interactive ? 'pointer-events-auto' : 'pointer-events-none',
    dragging ? 'bg-white/50' : 'bg-white/20',
  );
}

export function scrollbarThumbTransition(active: boolean, expanded: boolean, visible: boolean) {
  return active && !expanded ? '0ms, 200ms' : `${visible ? 200 : 800}ms`;
}
