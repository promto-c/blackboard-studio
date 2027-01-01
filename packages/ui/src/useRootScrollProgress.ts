import React from 'react';

/** The CSS scroll timeline is primary. This fallback sets one numeric value
 * per animation frame on browsers without a typed scroll-driven animation. */
export function useRootScrollProgress(
  root: React.RefObject<HTMLElement | null>,
  enabled: boolean,
  edge: 'top' | 'bottom',
  distance: number,
  property: string,
) {
  React.useEffect(() => {
    if (!enabled) return;
    if (
      CSS.supports('animation-timeline: scroll(root block)') &&
      CSS.supports('animation-range: 0px 64px') &&
      'registerProperty' in CSS
    )
      return;
    const element = root.current;
    if (!element) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const scroller = document.scrollingElement || document.documentElement;
      const remaining = Math.max(0, scroller.scrollHeight - scroller.clientHeight - window.scrollY);
      const value = edge === 'top' ? window.scrollY : remaining;
      element.style.setProperty(property, String(Math.max(0, Math.min(1, value / distance))));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(schedule) : null;
    observer?.observe(document.body);
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      observer?.disconnect();
      if (frame) cancelAnimationFrame(frame);
      element.style.removeProperty(property);
    };
  }, [root, enabled, edge, distance, property]);
}
