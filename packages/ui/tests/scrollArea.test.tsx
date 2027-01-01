import { act, fireEvent, render } from '@testing-library/react';
import { createRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ScrollArea } from '../src';

const defineScrollMetrics = (
  viewport: HTMLElement,
  {
    clientHeight,
    scrollHeight,
    clientWidth = 100,
    scrollWidth = 100,
  }: {
    clientHeight: number;
    scrollHeight: number;
    clientWidth?: number;
    scrollWidth?: number;
  },
) => {
  Object.defineProperties(viewport, {
    clientHeight: { configurable: true, value: clientHeight },
    clientWidth: { configurable: true, value: clientWidth },
    scrollHeight: { configurable: true, value: scrollHeight },
    scrollWidth: { configurable: true, value: scrollWidth },
  });
};

afterEach(() => {
  vi.useRealTimers();
});

describe('ScrollArea', () => {
  it('forwards the viewport ref and native contract while exposing its root explicitly', () => {
    const rootRef = createRef<HTMLDivElement>();
    const viewportRef = createRef<HTMLDivElement>();
    const onClick = vi.fn();
    let pointerCurrentTarget: EventTarget | null = null;
    const onPointerEnter = vi.fn((event: React.PointerEvent<HTMLDivElement>) => {
      pointerCurrentTarget = event.currentTarget;
    });
    const { container } = render(
      <ScrollArea
        ref={viewportRef}
        rootRef={rootRef}
        axis="y"
        className="viewport-class"
        data-analytics-id="activity-scroll"
        rootClassName="root-class"
        onClick={onClick}
        onPointerEnter={onPointerEnter}
      >
        Content
      </ScrollArea>,
    );

    const root = container.querySelector<HTMLElement>('[data-scroll-area]');
    const viewport = container.querySelector<HTMLElement>('[data-scroll-viewport]');
    expect(rootRef.current).toBe(root);
    expect(viewportRef.current).toBe(viewport);
    expect(root).toHaveClass('root-class');
    expect(viewport).toHaveClass('viewport-class');
    expect(viewport).toHaveAttribute('data-analytics-id', 'activity-scroll');

    fireEvent.click(viewport!);
    fireEvent.pointerEnter(viewport!);
    expect(onClick).toHaveBeenCalledOnce();
    expect(onPointerEnter).toHaveBeenCalledOnce();
    expect(pointerCurrentTarget).toBe(viewport);
  });

  it('masks content to transparency only where more vertical content exists', () => {
    const { container } = render(
      <ScrollArea axis="y" fadeEdges>
        Content
      </ScrollArea>,
    );
    const root = container.querySelector<HTMLElement>('[data-scroll-area]');
    const viewport = container.querySelector<HTMLElement>('[data-scroll-viewport]');
    expect(viewport).not.toBeNull();

    defineScrollMetrics(viewport!, { clientHeight: 100, scrollHeight: 300 });

    viewport!.scrollTop = 0;
    fireEvent.scroll(viewport!);
    expect(root).toHaveAttribute('data-overflow-y');
    expect(root).toHaveAttribute('data-scroll-active');
    expect(viewport!.style.maskImage).toContain('rgba(0, 0, 0, 1.000) 0');
    expect(viewport!.style.maskImage).toContain('rgba(0, 0, 0, 0.000) 100%');

    viewport!.scrollTop = 12;
    fireEvent.scroll(viewport!);
    expect(viewport!.style.maskImage).toContain('rgba(0, 0, 0, 0.500) 0');

    viewport!.scrollTop = 200;
    fireEvent.scroll(viewport!);
    expect(viewport!.style.maskImage).toContain('rgba(0, 0, 0, 0.000) 0');
    expect(viewport!.style.maskImage).toContain('rgba(0, 0, 0, 1.000) 100%');
  });

  it('fades left and right edges for horizontal-only overflow', () => {
    const { container } = render(
      <ScrollArea axis="x" fadeEdges>
        Content
      </ScrollArea>,
    );
    const root = container.querySelector<HTMLElement>('[data-scroll-area]');
    const viewport = container.querySelector<HTMLElement>('[data-scroll-viewport]');
    expect(viewport).not.toBeNull();

    defineScrollMetrics(viewport!, {
      clientHeight: 40,
      clientWidth: 100,
      scrollHeight: 40,
      scrollWidth: 300,
    });

    viewport!.scrollLeft = 0;
    fireEvent.scroll(viewport!);
    expect(root).toHaveAttribute('data-overflow-x');
    expect(viewport!.style.maskImage).toContain('linear-gradient(to right');
    expect(viewport!.style.maskImage).toContain('rgba(0, 0, 0, 1.000) 0');
    expect(viewport!.style.maskImage).toContain('rgba(0, 0, 0, 0.000) 100%');

    viewport!.scrollLeft = 200;
    fireEvent.scroll(viewport!);
    expect(viewport!.style.maskImage).toContain('rgba(0, 0, 0, 0.000) 0');
    expect(viewport!.style.maskImage).toContain('rgba(0, 0, 0, 1.000) 100%');
  });

  it('does not mask content that fits', () => {
    const { container } = render(
      <ScrollArea axis="y" fadeEdges>
        Content
      </ScrollArea>,
    );
    const viewport = container.querySelector<HTMLElement>('[data-scroll-viewport]');
    expect(viewport).not.toBeNull();

    defineScrollMetrics(viewport!, { clientHeight: 100, scrollHeight: 100 });
    fireEvent.scroll(viewport!);

    expect(viewport!.style.maskImage).toBe('');
  });

  it('composites backdrop blur and transparency on the same scroll surface', () => {
    const { container } = render(
      <ScrollArea axis="y" fadeEdges={{ backdropBlur: 8 }}>
        Content
      </ScrollArea>,
    );
    const viewport = container.querySelector<HTMLElement>('[data-scroll-viewport]');
    expect(viewport).not.toBeNull();

    defineScrollMetrics(viewport!, { clientHeight: 100, scrollHeight: 300 });
    viewport!.scrollTop = 0;
    fireEvent.scroll(viewport!);

    expect(viewport!.style.backdropFilter).toBe('blur(8px)');
    expect(viewport!.style.backgroundColor).toBe('');
    expect(viewport!.style.maskImage).toContain('rgba(0, 0, 0, 0.000) 100%');
    expect(container.querySelector('[data-scroll-edge-blur]')).toBeNull();
  });

  it('refreshes overlay thumb metrics when capped viewport content grows', () => {
    let notifyResize: (() => void) | undefined;
    const observed: Element[] = [];
    class TestResizeObserver {
      constructor(callback: () => void) {
        notifyResize = callback;
      }
      observe(element: Element) {
        observed.push(element);
      }
      disconnect() {}
      unobserve() {}
    }
    vi.stubGlobal('ResizeObserver', TestResizeObserver);
    try {
      const { container } = render(
        <ScrollArea axis="y" contentClassName="content">
          <div>Growing content</div>
        </ScrollArea>,
      );
      const viewport = container.querySelector<HTMLElement>('[data-scroll-viewport]')!;
      const content = container.querySelector<HTMLElement>('.content')!;
      expect(observed).toContain(content);
      defineScrollMetrics(viewport, { clientHeight: 100, scrollHeight: 350 });
      act(() => notifyResize?.());
      expect(container.querySelector('[data-scrollbar-thumb="vertical"]')).not.toBeNull();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('relies on package CSS instead of injecting a document stylesheet', () => {
    render(<ScrollArea axis="y">Content</ScrollArea>);
    expect(document.getElementById('bb-scroll-area-styles')).toBeNull();
  });

  it('keeps movement and pointer feedback direct while auto-hiding the thumbs', () => {
    vi.useFakeTimers();
    const { container } = render(<ScrollArea axis="both">Content</ScrollArea>);
    const root = container.querySelector<HTMLElement>('[data-scroll-area]');
    const viewport = container.querySelector<HTMLElement>('[data-scroll-viewport]');

    defineScrollMetrics(viewport!, {
      clientHeight: 100,
      clientWidth: 100,
      scrollHeight: 300,
      scrollWidth: 240,
    });
    vi.spyOn(viewport!, 'getBoundingClientRect').mockReturnValue({
      bottom: 100,
      height: 100,
      left: 0,
      right: 100,
      top: 0,
      width: 100,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });
    fireEvent.scroll(viewport!);

    const verticalThumb = container.querySelector('[data-scrollbar-thumb="vertical"]');
    const horizontalThumb = container.querySelector('[data-scrollbar-thumb="horizontal"]');
    expect(verticalThumb?.parentElement).toBe(root);
    expect(horizontalThumb?.parentElement).toBe(root);
    expect(verticalThumb).toHaveClass('opacity-100', 'w-0.5');
    expect(verticalThumb).toHaveStyle({ right: '3px' });
    expect(verticalThumb).toHaveClass('bg-white/20', 'hover:bg-white/30', 'active:bg-white/50');
    expect(horizontalThumb).toHaveClass('opacity-100', 'h-0.5');
    expect(horizontalThumb).toHaveStyle({ bottom: '3px' });
    expect(horizontalThumb).toHaveClass('bg-white/20', 'hover:bg-white/30', 'active:bg-white/50');
    expect(verticalThumb).not.toHaveClass('transition-opacity');
    expect(horizontalThumb).not.toHaveClass('transition-opacity');
    expect(verticalThumb).not.toHaveClass('transition-[opacity,width]');
    expect(horizontalThumb).not.toHaveClass('transition-[opacity,height]');
    expect(verticalThumb).toHaveStyle({ transitionDuration: '0ms, 200ms' });
    expect(horizontalThumb).toHaveStyle({ transitionDuration: '0ms, 200ms' });
    expect(verticalThumb).toHaveStyle({ transitionProperty: 'opacity, width' });
    expect(horizontalThumb).toHaveStyle({ transitionProperty: 'opacity, height' });

    act(() => {
      vi.advanceTimersByTime(640);
    });
    expect(verticalThumb).toHaveClass('opacity-0', 'w-0.5');
    expect(horizontalThumb).toHaveClass('opacity-0', 'h-0.5');
    // Once scrolling stops the hide is a smooth fade-out, not a snap.
    expect(verticalThumb).toHaveStyle({ transitionProperty: 'opacity, width' });
    expect(horizontalThumb).toHaveStyle({ transitionProperty: 'opacity, height' });
    expect(verticalThumb).toHaveStyle({ transitionDuration: '800ms' });
    expect(horizontalThumb).toHaveStyle({ transitionDuration: '800ms' });

    fireEvent.pointerEnter(root!);
    expect(verticalThumb).toHaveClass('opacity-100', 'w-0.5');
    expect(horizontalThumb).toHaveClass('opacity-100', 'h-0.5');

    // Merely approaching a scroll edge must not enlarge the thumb over nearby
    // interactive content. Expansion is limited to the thumb's own axis span.
    fireEvent.pointerMove(root!, { clientX: 99, clientY: 99 });
    expect(verticalThumb).toHaveClass('w-0.5', 'bg-white/20');
    expect(horizontalThumb).toHaveClass('h-0.5', 'bg-white/20');

    fireEvent.pointerMove(root!, { clientX: 20, clientY: 99 });
    expect(verticalThumb).toHaveClass('w-0.5', 'bg-white/20');
    expect(horizontalThumb).toHaveClass('h-2', 'bg-white/20');
    expect(horizontalThumb).toHaveStyle({ bottom: '3px' });
    expect(horizontalThumb).toHaveStyle({ transitionProperty: 'opacity, height' });

    fireEvent.pointerMove(root!, { clientX: 99, clientY: 20 });
    expect(verticalThumb).toHaveClass('w-2', 'bg-white/20');
    expect(verticalThumb).toHaveStyle({ right: '3px' });
    expect(verticalThumb).toHaveStyle({ transitionProperty: 'opacity, width' });
    expect(horizontalThumb).toHaveClass('h-0.5', 'bg-white/20');

    // Leaving the thumb hotzone collapses it back to thin while keeping
    // transitions active so the collapse animates smoothly instead of snapping.
    fireEvent.pointerMove(root!, { clientX: 50, clientY: 50 });
    expect(verticalThumb).toHaveClass('w-0.5', 'bg-white/20');
    expect(verticalThumb).toHaveStyle({ transitionProperty: 'opacity, width' });
    expect(horizontalThumb).toHaveClass('h-0.5', 'bg-white/20');
    expect(horizontalThumb).toHaveStyle({ transitionProperty: 'opacity, height' });

    fireEvent.pointerLeave(root!);
    expect(verticalThumb).toHaveClass('opacity-0', 'w-0.5');
    expect(horizontalThumb).toHaveClass('opacity-0', 'h-0.5');
    expect(verticalThumb).toHaveClass('bg-white/20');
    expect(horizontalThumb).toHaveClass('bg-white/20');
    expect(verticalThumb).toHaveStyle({ transitionDuration: '800ms' });
    expect(horizontalThumb).toHaveStyle({ transitionDuration: '800ms' });
    // Leaving the scroll area keeps transitions on for the fade-out.
    expect(verticalThumb).toHaveStyle({ transitionProperty: 'opacity, width' });
    expect(horizontalThumb).toHaveStyle({ transitionProperty: 'opacity, height' });
  });

  it('routes a vertical mouse wheel into horizontal scrolling when requested', () => {
    const { container } = render(
      <ScrollArea axis="x" horizontalWheelScroll>
        Content
      </ScrollArea>,
    );
    const root = container.querySelector<HTMLElement>('[data-scroll-area]');
    const viewport = container.querySelector<HTMLElement>('[data-scroll-viewport]');
    expect(viewport).not.toBeNull();

    defineScrollMetrics(viewport!, {
      clientHeight: 40,
      clientWidth: 100,
      scrollHeight: 40,
      scrollWidth: 300,
    });
    viewport!.scrollLeft = 40;

    const wheelEvent = new WheelEvent('wheel', {
      bubbles: true,
      cancelable: true,
      deltaY: 32,
    });
    act(() => {
      viewport!.dispatchEvent(wheelEvent);
    });

    expect(wheelEvent.defaultPrevented).toBe(true);
    expect(viewport!.scrollLeft).toBe(72);
    expect(root).toHaveAttribute('data-scroll-active');
  });

  it('can use browser smooth scrolling for routed horizontal wheel input', () => {
    const { container } = render(
      <ScrollArea axis="x" horizontalWheelScroll wheelScrollBehavior="smooth">
        Content
      </ScrollArea>,
    );
    const viewport = container.querySelector<HTMLElement>('[data-scroll-viewport]');
    expect(viewport).not.toBeNull();

    defineScrollMetrics(viewport!, {
      clientHeight: 40,
      clientWidth: 100,
      scrollHeight: 40,
      scrollWidth: 300,
    });
    viewport!.scrollLeft = 40;
    const scrollTo = vi.fn();
    Object.defineProperty(viewport!, 'scrollTo', { configurable: true, value: scrollTo });

    const wheelEvent = new WheelEvent('wheel', {
      bubbles: true,
      cancelable: true,
      deltaY: 32,
    });
    act(() => {
      viewport!.dispatchEvent(wheelEvent);
    });

    expect(wheelEvent.defaultPrevented).toBe(true);
    expect(scrollTo).toHaveBeenCalledWith({ behavior: 'smooth', left: 72, top: 0 });
  });

  it('can place overlay thumbs flush against the cross-axis edge', () => {
    const { container } = render(
      <ScrollArea axis="x" scrollbarCrossAxisInset={0}>
        Content
      </ScrollArea>,
    );
    const viewport = container.querySelector<HTMLElement>('[data-scroll-viewport]');

    defineScrollMetrics(viewport!, {
      clientHeight: 40,
      clientWidth: 100,
      scrollHeight: 40,
      scrollWidth: 240,
    });
    fireEvent.scroll(viewport!);

    const horizontalThumb = container.querySelector('[data-scrollbar-thumb="horizontal"]');
    expect(horizontalThumb).toHaveStyle({ bottom: '0px' });
  });

  it('supports a compact thumb that never expands over nearby content', () => {
    const { container } = render(
      <ScrollArea axis="x" expandThumb={false}>
        Content
      </ScrollArea>,
    );
    const root = container.querySelector<HTMLElement>('[data-scroll-area]');
    const viewport = container.querySelector<HTMLElement>('[data-scroll-viewport]');

    defineScrollMetrics(viewport!, {
      clientHeight: 40,
      clientWidth: 100,
      scrollHeight: 40,
      scrollWidth: 240,
    });
    vi.spyOn(viewport!, 'getBoundingClientRect').mockReturnValue({
      bottom: 40,
      height: 40,
      left: 0,
      right: 100,
      top: 0,
      width: 100,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });

    fireEvent.scroll(viewport!);
    fireEvent.pointerEnter(root!);
    fireEvent.pointerMove(root!, { clientX: 20, clientY: 39 });

    const horizontalThumb = container.querySelector('[data-scrollbar-thumb="horizontal"]');
    expect(horizontalThumb).toHaveClass('h-0.5', 'pointer-events-auto');
    expect(horizontalThumb).not.toHaveClass('h-2');
  });

  it('keeps the collapse transition smooth when the cursor leaves while the scroll-active window is still open', () => {
    vi.useFakeTimers();
    const { container } = render(<ScrollArea axis="both">Content</ScrollArea>);
    const root = container.querySelector<HTMLElement>('[data-scroll-area]');
    const viewport = container.querySelector<HTMLElement>('[data-scroll-viewport]');

    defineScrollMetrics(viewport!, {
      clientHeight: 100,
      clientWidth: 100,
      scrollHeight: 300,
      scrollWidth: 240,
    });
    vi.spyOn(viewport!, 'getBoundingClientRect').mockReturnValue({
      bottom: 100,
      height: 100,
      left: 0,
      right: 100,
      top: 0,
      width: 100,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });

    // Put both thumbs at the far edge so the corner lies inside each thumb's
    // primary-axis hotzone, then verify leave still animates the collapse.
    viewport!.scrollTop = 200;
    viewport!.scrollLeft = 140;
    fireEvent.scroll(viewport!);
    fireEvent.pointerEnter(root!);
    fireEvent.pointerMove(root!, { clientX: 99, clientY: 99 });

    const verticalThumb = container.querySelector('[data-scrollbar-thumb="vertical"]');
    const horizontalThumb = container.querySelector('[data-scrollbar-thumb="horizontal"]');
    expect(verticalThumb).toHaveClass('w-2');
    expect(horizontalThumb).toHaveClass('h-2');

    // Cursor leaves the scroll area (drag released outside) before the hide
    // timer fires: the thumb collapses, but the width transition must stay
    // active instead of snapping to the thin state.
    fireEvent.pointerLeave(root!);
    expect(verticalThumb).toHaveClass('w-0.5');
    expect(horizontalThumb).toHaveClass('h-0.5');
    expect(verticalThumb).toHaveStyle({ transitionProperty: 'opacity, width' });
    expect(horizontalThumb).toHaveStyle({ transitionProperty: 'opacity, height' });
    expect(verticalThumb).toHaveStyle({ transitionDuration: '0ms, 200ms' });
    expect(horizontalThumb).toHaveStyle({ transitionDuration: '0ms, 200ms' });

    // Once the scroll-active window closes, the thumbs fade out smoothly.
    act(() => {
      vi.advanceTimersByTime(640);
    });
    expect(verticalThumb).toHaveClass('opacity-0', 'w-0.5');
    expect(horizontalThumb).toHaveClass('opacity-0', 'h-0.5');
    expect(verticalThumb).toHaveStyle({ transitionProperty: 'opacity, width' });
    expect(horizontalThumb).toHaveStyle({ transitionProperty: 'opacity, height' });
    expect(verticalThumb).toHaveStyle({ transitionDuration: '800ms' });
    expect(horizontalThumb).toHaveStyle({ transitionDuration: '800ms' });
  });
});
