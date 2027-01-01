import React from 'react';
import { cn } from './cn';
import {
  getScrollbarThumbGeometry,
  scrollbarThumbClassName,
  scrollbarThumbTransition,
  SCROLLBAR_EDGE_HOTZONE as EDGE_HOTZONE_PX,
  SCROLLBAR_HIDE_DELAY as HIDE_AFTER_SCROLL_MS,
  SCROLLBAR_EDGE_OFFSET as THUMB_EDGE_OFFSET_PX,
  SCROLLBAR_CROSS_AXIS_INSET as THUMB_CROSS_AXIS_INSET_PX,
  SCROLLBAR_PRIMARY_HOTZONE as THUMB_PRIMARY_AXIS_HOTZONE_PX,
} from './scrollbarThumb';

/** Controls which direction the viewport may scroll. */
export type ScrollAreaAxis = 'x' | 'y' | 'both';

export interface ScrollAreaEdgeFadeOptions {
  /** Backdrop blur radius applied to the same composited surface as the content mask. */
  backdropBlur?: number;
  /** Length of each edge fade in pixels. */
  size?: number;
}

/**
 * Props for {@link ScrollArea}.
 *
 * `ScrollArea` has three layout layers:
 * - root: the positioned shell that owns overlays and scrollbar chrome
 * - viewport: the actual scrolling element (the forwarded ref points here)
 * - content: an optional inner wrapper for padding / spacing
 *
 * For new code, prefer the explicit `root*`, `viewport*`, and `content*` props.
 * `className` / `style` still target the viewport
 *
 * @example
 * Basic vertical scrolling that fills a flex layout
 * ```tsx
 * <ScrollArea fill axis="y" contentClassName="space-y-3 px-3 py-2">
 *   <SectionA />
 *   <SectionB />
 * </ScrollArea>
 * ```
 *
 * @example
 * Horizontal chip row with padding on the viewport
 * ```tsx
 * <ScrollArea axis="x" viewportClassName="pb-1" contentClassName="flex gap-2">
 *   {items.map((item) => (
 *     <Chip key={item.id} label={item.label} />
 *   ))}
 * </ScrollArea>
 * ```
 *
 * @example
 * Full control over root, viewport, and content layers
 * ```tsx
 * <ScrollArea
 *   fill
 *   axis="both"
 *   rootClassName="rounded-xl border border-white/10"
 *   viewportClassName="max-h-80 bg-gray-950/70"
 *   contentClassName="min-w-max p-3"
 * >
 *   <LargeCanvas />
 * </ScrollArea>
 * ```
 */
export interface ScrollAreaProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Elements rendered inside the scrollable viewport. */
  children: React.ReactNode;

  /** Class applied to the outer root shell. */
  rootClassName?: string;

  /** Inline styles applied to the outer root shell. */
  rootStyle?: React.CSSProperties;

  /** Ref for the outer shell. The forwarded ref continues to target the scrolling viewport. */
  rootRef?: React.Ref<HTMLDivElement>;

  /** Class applied to the scrollable viewport element. */
  viewportClassName?: string;

  /** Inline styles applied to the scrollable viewport element. */
  viewportStyle?: React.CSSProperties;

  /**
   * Class applied to an optional inner content wrapper.
   *
   * Use this for padding, gaps, or width constraints without affecting the viewport itself.
   */
  contentClassName?: string;

  /** Inline styles applied to the optional inner content wrapper. */
  contentStyle?: React.CSSProperties;

  /** Controls which axis may scroll. When omitted, callers can still manage overflow via viewport classes. */
  axis?: ScrollAreaAxis;

  /**
   * Makes the root and viewport expand to fill the available flex space.
   *
   * This is the recommended mode for panel bodies, sidebars, and inspector sections.
   */
  fill?: boolean;

  /**
   * Masks overflowing content to transparent at the scrollable edges.
   * Horizontal-only areas fade left/right; other modes keep the existing top/bottom fade.
   */
  fadeEdges?: boolean | ScrollAreaEdgeFadeOptions;

  /**
   * Routes dominant vertical mouse-wheel input into horizontal scrolling while horizontal
   * overflow exists. Native horizontal trackpad input is left untouched.
   *
   * This is opt-in so horizontal strips embedded in vertically scrolling panels do not
   * unexpectedly capture the panel's normal wheel gesture.
   */
  horizontalWheelScroll?: boolean;

  /** Scroll behavior used by routed horizontal wheel input. */
  wheelScrollBehavior?: ScrollBehavior;

  /**
   * Distance in pixels between an overlay scrollbar thumb and its cross-axis edge.
   * Horizontal thumbs use the bottom edge; vertical thumbs use the right edge.
   */
  scrollbarCrossAxisInset?: number;

  /**
   * Expands the scrollbar thumb on hover/drag for easier direct manipulation.
   * Disable for compact strips where the thin thumb should never grow over content.
   */
  expandThumb?: boolean;
}

interface ScrollMetrics {
  hasOverflow: boolean;
  hasHorizontalOverflow: boolean;
  hasVerticalOverflow: boolean;
  canScrollDown: boolean;
  canScrollLeft: boolean;
  canScrollRight: boolean;
  canScrollUp: boolean;
  horizontalScrollOffset: number;
  horizontalScrollRemaining: number;
  horizontalThumbOffset: number;
  horizontalThumbSize: number;
  horizontalViewportSize: number;
  verticalScrollOffset: number;
  verticalScrollRemaining: number;
  verticalThumbOffset: number;
  verticalThumbSize: number;
  verticalViewportSize: number;
}

interface HorizontalDragState {
  maxScrollLeft: number;
  pointerId: number;
  startClientX: number;
  startScrollLeft: number;
  thumbTravel: number;
}

interface VerticalDragState {
  maxScrollTop: number;
  pointerId: number;
  startClientY: number;
  startScrollTop: number;
  thumbTravel: number;
}

const VIEWPORT_CLASS_NAME = 'bb-scroll-area__viewport';
const DEFAULT_EDGE_FADE_SIZE_PX = 24;
const SCROLL_VISIBILITY_EPSILON_PX = 1;
const EMPTY_SCROLL_METRICS: ScrollMetrics = {
  hasOverflow: false,
  hasHorizontalOverflow: false,
  hasVerticalOverflow: false,
  canScrollDown: false,
  canScrollLeft: false,
  canScrollRight: false,
  canScrollUp: false,
  horizontalScrollOffset: 0,
  horizontalScrollRemaining: 0,
  horizontalThumbOffset: 0,
  horizontalThumbSize: 0,
  horizontalViewportSize: 0,
  verticalScrollOffset: 0,
  verticalScrollRemaining: 0,
  verticalThumbOffset: 0,
  verticalThumbSize: 0,
  verticalViewportSize: 0,
};
const AXIS_CLASS_NAMES: Record<ScrollAreaAxis, string> = {
  x: 'overflow-x-auto overflow-y-hidden',
  y: 'overflow-y-auto overflow-x-hidden',
  both: 'overflow-auto',
};

const getEdgeMaskAlpha = (distanceFromEdge: number, fadeSize: number) =>
  1 - Math.min(1, Math.max(0, distanceFromEdge / fadeSize));

/**
 * A custom scroll container with auto-hiding overlay thumbs and optional edge fades.
 *
 * The forwarded ref points to the viewport element, which is the real scrolling node.
 *
 * Recommended usage:
 * - use `fill` inside flex layouts
 * - use `axis` for the common `x` / `y` / `both` cases
 * - use `contentClassName` for spacing and item layout
 * - use `rootClassName` and `viewportClassName` only when you need precise control
 *
 * @example
 * Typical panel body
 * ```tsx
 * <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
 *   <PanelHeader />
 *   <ScrollArea fill axis="y" contentClassName="space-y-2 px-2 py-2">
 *     <PanelContent />
 *   </ScrollArea>
 * </div>
 * ```
 */
export const ScrollArea = React.forwardRef<HTMLDivElement, ScrollAreaProps>(
  (
    {
      children,
      className = '',

      contentClassName = '',
      contentStyle,
      axis,
      fadeEdges = false,
      fill = false,
      expandThumb = true,
      horizontalWheelScroll = false,
      rootClassName = '',
      rootRef,
      scrollbarCrossAxisInset = THUMB_CROSS_AXIS_INSET_PX,
      rootStyle,
      onScroll,
      style,
      viewportClassName = '',
      viewportStyle,
      wheelScrollBehavior = 'auto',
      ...props
    },
    ref,
  ) => {
    const rootElementRef = React.useRef<HTMLDivElement | null>(null);
    const viewportRef = React.useRef<HTMLDivElement | null>(null);
    const contentElementRef = React.useRef<HTMLDivElement | null>(null);
    const horizontalDragStateRef = React.useRef<HorizontalDragState | null>(null);
    const hideTimerRef = React.useRef<number | null>(null);
    const verticalDragStateRef = React.useRef<VerticalDragState | null>(null);
    const [metrics, setMetrics] = React.useState<ScrollMetrics>(EMPTY_SCROLL_METRICS);
    const [isHovered, setIsHovered] = React.useState(false);
    const [isNearHorizontalEdge, setIsNearHorizontalEdge] = React.useState(false);
    const [isNearVerticalEdge, setIsNearVerticalEdge] = React.useState(false);
    const [isFocused, setIsFocused] = React.useState(false);
    const [isHorizontalDragging, setIsHorizontalDragging] = React.useState(false);
    const [isScrollActive, setIsScrollActive] = React.useState(false);
    const [isVerticalDragging, setIsVerticalDragging] = React.useState(false);

    const setViewportRef = React.useCallback(
      (node: HTMLDivElement | null) => {
        viewportRef.current = node;
        if (typeof ref === 'function') {
          ref(node);
        } else if (ref) {
          ref.current = node;
        }
      },
      [ref],
    );

    const clearHideTimer = React.useCallback(() => {
      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current);
        hideTimerRef.current = null;
      }
    }, []);

    const scheduleHide = React.useCallback(() => {
      clearHideTimer();
      hideTimerRef.current = window.setTimeout(() => {
        setIsScrollActive(false);
      }, HIDE_AFTER_SCROLL_MS);
    }, [clearHideTimer]);

    const updateMetrics = React.useCallback(() => {
      const viewport = viewportRef.current;
      if (!viewport) return;

      const maxScrollTop = Math.max(0, viewport.scrollHeight - viewport.clientHeight);
      const maxScrollLeft = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
      const hasVerticalOverflow = maxScrollTop > 0 && viewport.clientHeight > 0;
      const hasHorizontalOverflow = maxScrollLeft > 0 && viewport.clientWidth > 0;

      if (!hasVerticalOverflow && !hasHorizontalOverflow) {
        setMetrics((current) =>
          current.hasOverflow ||
          current.canScrollDown ||
          current.canScrollLeft ||
          current.canScrollRight ||
          current.canScrollUp
            ? EMPTY_SCROLL_METRICS
            : current,
        );
        return;
      }

      const { size: verticalThumbSize, offset: verticalThumbOffset } = getScrollbarThumbGeometry(
        viewport.clientHeight,
        viewport.scrollHeight,
        viewport.scrollTop,
      );
      const canScrollUp = hasVerticalOverflow && viewport.scrollTop > SCROLL_VISIBILITY_EPSILON_PX;
      const canScrollDown =
        hasVerticalOverflow && viewport.scrollTop < maxScrollTop - SCROLL_VISIBILITY_EPSILON_PX;

      const { size: horizontalThumbSize, offset: horizontalThumbOffset } =
        getScrollbarThumbGeometry(viewport.clientWidth, viewport.scrollWidth, viewport.scrollLeft);
      const canScrollLeft =
        hasHorizontalOverflow && viewport.scrollLeft > SCROLL_VISIBILITY_EPSILON_PX;
      const canScrollRight =
        hasHorizontalOverflow && viewport.scrollLeft < maxScrollLeft - SCROLL_VISIBILITY_EPSILON_PX;

      setMetrics((current) => {
        if (
          current.hasOverflow &&
          current.hasHorizontalOverflow === hasHorizontalOverflow &&
          current.hasVerticalOverflow === hasVerticalOverflow &&
          current.canScrollDown === canScrollDown &&
          current.canScrollLeft === canScrollLeft &&
          current.canScrollRight === canScrollRight &&
          current.canScrollUp === canScrollUp &&
          Math.abs(current.horizontalScrollOffset - viewport.scrollLeft) < 0.5 &&
          Math.abs(current.horizontalScrollRemaining - (maxScrollLeft - viewport.scrollLeft)) <
            0.5 &&
          Math.abs(current.horizontalThumbOffset - horizontalThumbOffset) < 0.5 &&
          Math.abs(current.horizontalThumbSize - horizontalThumbSize) < 0.5 &&
          Math.abs(current.horizontalViewportSize - viewport.clientWidth) < 0.5 &&
          Math.abs(current.verticalScrollOffset - viewport.scrollTop) < 0.5 &&
          Math.abs(current.verticalScrollRemaining - (maxScrollTop - viewport.scrollTop)) < 0.5 &&
          Math.abs(current.verticalThumbOffset - verticalThumbOffset) < 0.5 &&
          Math.abs(current.verticalThumbSize - verticalThumbSize) < 0.5 &&
          Math.abs(current.verticalViewportSize - viewport.clientHeight) < 0.5
        ) {
          return current;
        }
        return {
          hasOverflow: true,
          hasHorizontalOverflow,
          hasVerticalOverflow,
          canScrollDown,
          canScrollLeft,
          canScrollRight,
          canScrollUp,
          horizontalScrollOffset: viewport.scrollLeft,
          horizontalScrollRemaining: maxScrollLeft - viewport.scrollLeft,
          horizontalThumbOffset,
          horizontalThumbSize,
          horizontalViewportSize: viewport.clientWidth,
          verticalScrollOffset: viewport.scrollTop,
          verticalScrollRemaining: maxScrollTop - viewport.scrollTop,
          verticalThumbOffset,
          verticalThumbSize,
          verticalViewportSize: viewport.clientHeight,
        };
      });
    }, []);

    React.useLayoutEffect(() => {
      updateMetrics();
    }, [updateMetrics]);

    React.useEffect(() => {
      updateMetrics();

      const root = rootElementRef.current;
      const viewport = viewportRef.current;
      if (!root || !viewport || typeof ResizeObserver === 'undefined') {
        return;
      }

      const observer = new ResizeObserver(() => {
        updateMetrics();
      });
      observer.observe(root);
      observer.observe(viewport);
      // The scrolling content may grow while a max-height viewport stays unchanged.
      if (contentElementRef.current) observer.observe(contentElementRef.current);

      return () => {
        observer.disconnect();
      };
    }, [updateMetrics]);

    React.useEffect(() => {
      const viewport = viewportRef.current;
      if (!viewport || !horizontalWheelScroll) return;

      const handleWheel = (event: WheelEvent) => {
        const maxScrollLeft = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
        if (maxScrollLeft <= 0) return;

        const verticalDelta = event.deltaY;
        if (verticalDelta === 0 || Math.abs(event.deltaX) > Math.abs(verticalDelta)) return;

        const deltaScale =
          event.deltaMode === WheelEvent.DOM_DELTA_LINE
            ? 16
            : event.deltaMode === WheelEvent.DOM_DELTA_PAGE
              ? viewport.clientWidth
              : 1;
        const nextScrollLeft = Math.min(
          maxScrollLeft,
          Math.max(0, viewport.scrollLeft + verticalDelta * deltaScale),
        );

        event.preventDefault();
        event.stopPropagation();
        setIsScrollActive(true);
        scheduleHide();

        if (wheelScrollBehavior === 'smooth' && typeof viewport.scrollTo === 'function') {
          viewport.scrollTo({
            behavior: 'smooth',
            left: nextScrollLeft,
            top: viewport.scrollTop,
          });
        } else {
          viewport.scrollLeft = nextScrollLeft;
          updateMetrics();
        }
      };

      viewport.addEventListener('wheel', handleWheel, { passive: false });
      return () => viewport.removeEventListener('wheel', handleWheel);
    }, [horizontalWheelScroll, scheduleHide, updateMetrics, wheelScrollBehavior]);

    React.useEffect(
      () => () => {
        clearHideTimer();
      },
      [clearHideTimer],
    );

    const setRootRef = React.useCallback(
      (node: HTMLDivElement | null) => {
        rootElementRef.current = node;
        if (typeof rootRef === 'function') rootRef(node);
        else if (rootRef) rootRef.current = node;
      },
      [rootRef],
    );

    const handleRootPointerEnter = React.useCallback(() => {
      setIsHovered(true);
    }, []);

    const handleRootPointerLeave = React.useCallback(() => {
      setIsHovered(false);
      setIsNearHorizontalEdge(false);
      setIsNearVerticalEdge(false);
    }, []);

    const handleRootPointerMove = React.useCallback(
      (event: React.PointerEvent<HTMLDivElement>) => {
        if (!expandThumb) {
          setIsNearHorizontalEdge(false);
          setIsNearVerticalEdge(false);
          return;
        }

        const viewport = viewportRef.current;
        if (viewport) {
          const rect = viewport.getBoundingClientRect();
          const withinVerticalBounds = event.clientY >= rect.top && event.clientY <= rect.bottom;
          const nearRightEdge = rect.right - event.clientX <= EDGE_HOTZONE_PX;
          const verticalThumbStart = rect.top + THUMB_EDGE_OFFSET_PX + metrics.verticalThumbOffset;
          const verticalThumbEnd = verticalThumbStart + metrics.verticalThumbSize;
          const nearVerticalThumb =
            event.clientY >= verticalThumbStart - THUMB_PRIMARY_AXIS_HOTZONE_PX &&
            event.clientY <= verticalThumbEnd + THUMB_PRIMARY_AXIS_HOTZONE_PX;
          setIsNearVerticalEdge((current) => {
            const next =
              metrics.hasVerticalOverflow &&
              withinVerticalBounds &&
              nearRightEdge &&
              nearVerticalThumb;
            return current === next ? current : next;
          });

          const withinHorizontalBounds = event.clientX >= rect.left && event.clientX <= rect.right;
          const nearBottomEdge = rect.bottom - event.clientY <= EDGE_HOTZONE_PX;
          const horizontalThumbStart =
            rect.left + THUMB_EDGE_OFFSET_PX + metrics.horizontalThumbOffset;
          const horizontalThumbEnd = horizontalThumbStart + metrics.horizontalThumbSize;
          const nearHorizontalThumb =
            event.clientX >= horizontalThumbStart - THUMB_PRIMARY_AXIS_HOTZONE_PX &&
            event.clientX <= horizontalThumbEnd + THUMB_PRIMARY_AXIS_HOTZONE_PX;
          setIsNearHorizontalEdge((current) => {
            const next =
              metrics.hasHorizontalOverflow &&
              withinHorizontalBounds &&
              nearBottomEdge &&
              nearHorizontalThumb;
            return current === next ? current : next;
          });
        }
      },
      [expandThumb, metrics],
    );

    const handleRootFocus = React.useCallback(() => {
      setIsFocused(true);
    }, []);

    const handleRootBlur = React.useCallback((event: React.FocusEvent<HTMLDivElement>) => {
      const nextTarget = event.relatedTarget;
      if (!(nextTarget instanceof Node) || !event.currentTarget.contains(nextTarget)) {
        setIsFocused(false);
      }
    }, []);

    const handleViewportScroll = React.useCallback(
      (event: React.UIEvent<HTMLDivElement>) => {
        setIsScrollActive(true);
        scheduleHide();
        updateMetrics();
        onScroll?.(event);
      },
      [onScroll, scheduleHide, updateMetrics],
    );

    const handleVerticalThumbPointerDown = React.useCallback(
      (event: React.PointerEvent<HTMLDivElement>) => {
        const viewport = viewportRef.current;
        if (!viewport || !metrics.hasVerticalOverflow) return;

        const maxScrollTop = Math.max(0, viewport.scrollHeight - viewport.clientHeight);
        const thumbTravel = Math.max(
          1,
          viewport.clientHeight - THUMB_EDGE_OFFSET_PX * 2 - metrics.verticalThumbSize,
        );

        verticalDragStateRef.current = {
          maxScrollTop,
          pointerId: event.pointerId,
          startClientY: event.clientY,
          startScrollTop: viewport.scrollTop,
          thumbTravel,
        };

        setIsVerticalDragging(true);
        setIsNearVerticalEdge(true);
        setIsScrollActive(true);
        clearHideTimer();
        event.preventDefault();
        event.stopPropagation();
        event.currentTarget.setPointerCapture(event.pointerId);
      },
      [clearHideTimer, metrics.hasVerticalOverflow, metrics.verticalThumbSize],
    );

    const handleVerticalThumbPointerMove = React.useCallback(
      (event: React.PointerEvent<HTMLDivElement>) => {
        const viewport = viewportRef.current;
        const dragState = verticalDragStateRef.current;
        if (!viewport || !dragState || dragState.pointerId !== event.pointerId) return;

        event.preventDefault();
        const deltaY = event.clientY - dragState.startClientY;
        const nextScrollTop =
          dragState.startScrollTop + (deltaY * dragState.maxScrollTop) / dragState.thumbTravel;
        viewport.scrollTop = Math.min(dragState.maxScrollTop, Math.max(0, nextScrollTop));
      },
      [],
    );

    const handleHorizontalThumbPointerDown = React.useCallback(
      (event: React.PointerEvent<HTMLDivElement>) => {
        const viewport = viewportRef.current;
        if (!viewport || !metrics.hasHorizontalOverflow) return;

        const maxScrollLeft = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
        const thumbTravel = Math.max(
          1,
          viewport.clientWidth - THUMB_EDGE_OFFSET_PX * 2 - metrics.horizontalThumbSize,
        );

        horizontalDragStateRef.current = {
          maxScrollLeft,
          pointerId: event.pointerId,
          startClientX: event.clientX,
          startScrollLeft: viewport.scrollLeft,
          thumbTravel,
        };

        setIsHorizontalDragging(true);
        setIsNearHorizontalEdge(true);
        setIsScrollActive(true);
        clearHideTimer();
        event.preventDefault();
        event.stopPropagation();
        event.currentTarget.setPointerCapture(event.pointerId);
      },
      [clearHideTimer, metrics.hasHorizontalOverflow, metrics.horizontalThumbSize],
    );

    const handleHorizontalThumbPointerMove = React.useCallback(
      (event: React.PointerEvent<HTMLDivElement>) => {
        const viewport = viewportRef.current;
        const dragState = horizontalDragStateRef.current;
        if (!viewport || !dragState || dragState.pointerId !== event.pointerId) return;

        event.preventDefault();
        const deltaX = event.clientX - dragState.startClientX;
        const nextScrollLeft =
          dragState.startScrollLeft + (deltaX * dragState.maxScrollLeft) / dragState.thumbTravel;
        viewport.scrollLeft = Math.min(dragState.maxScrollLeft, Math.max(0, nextScrollLeft));
      },
      [],
    );

    const endVerticalDrag = React.useCallback(
      (event: React.PointerEvent<HTMLDivElement>) => {
        if (verticalDragStateRef.current?.pointerId !== event.pointerId) return;
        verticalDragStateRef.current = null;
        setIsVerticalDragging(false);
        scheduleHide();
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
          event.currentTarget.releasePointerCapture(event.pointerId);
        }
      },
      [scheduleHide],
    );

    const endHorizontalDrag = React.useCallback(
      (event: React.PointerEvent<HTMLDivElement>) => {
        if (horizontalDragStateRef.current?.pointerId !== event.pointerId) return;
        horizontalDragStateRef.current = null;
        setIsHorizontalDragging(false);
        scheduleHide();
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
          event.currentTarget.releasePointerCapture(event.pointerId);
        }
      },
      [scheduleHide],
    );

    const isVerticalThumbVisible =
      metrics.hasVerticalOverflow &&
      (isHovered || isFocused || isScrollActive || isVerticalDragging);
    const isVerticalThumbExpanded = expandThumb && (isNearVerticalEdge || isVerticalDragging);
    const isHorizontalThumbVisible =
      metrics.hasHorizontalOverflow &&
      (isHovered || isFocused || isScrollActive || isHorizontalDragging);
    const isHorizontalThumbExpanded = expandThumb && (isNearHorizontalEdge || isHorizontalDragging);

    // Active scrolling should reveal a collapsed thumb immediately, but the
    // cross-axis size must always transition so edge/drag collapse stays smooth.
    const verticalThumbTransitionDuration = scrollbarThumbTransition(
      isScrollActive,
      isVerticalThumbExpanded,
      isVerticalThumbVisible,
    );
    const horizontalThumbTransitionDuration = scrollbarThumbTransition(
      isScrollActive,
      isHorizontalThumbExpanded,
      isHorizontalThumbVisible,
    );
    const edgeFadeOptions: ScrollAreaEdgeFadeOptions | undefined =
      typeof fadeEdges === 'object' && fadeEdges !== null ? fadeEdges : undefined;
    const requestedEdgeFadeSize = Math.max(1, edgeFadeOptions?.size ?? DEFAULT_EDGE_FADE_SIZE_PX);
    const edgeFadeBackdropBlur = Math.max(0, edgeFadeOptions?.backdropBlur ?? 0);
    const usesHorizontalEdgeFade = axis === 'x';
    const edgeFadeViewportSize = usesHorizontalEdgeFade
      ? metrics.horizontalViewportSize
      : metrics.verticalViewportSize;
    const edgeFadeSize = Math.max(1, Math.min(requestedEdgeFadeSize, edgeFadeViewportSize / 2));
    const edgeFadeActive = Boolean(
      fadeEdges &&
      (usesHorizontalEdgeFade ? metrics.hasHorizontalOverflow : metrics.hasVerticalOverflow),
    );
    const leadingEdgeScrollOffset = usesHorizontalEdgeFade
      ? metrics.horizontalScrollOffset
      : metrics.verticalScrollOffset;
    const trailingEdgeScrollRemaining = usesHorizontalEdgeFade
      ? metrics.horizontalScrollRemaining
      : metrics.verticalScrollRemaining;
    const leadingEdgeMaskAlpha = edgeFadeActive
      ? getEdgeMaskAlpha(leadingEdgeScrollOffset, edgeFadeSize)
      : 1;
    const trailingEdgeMaskAlpha = edgeFadeActive
      ? getEdgeMaskAlpha(trailingEdgeScrollRemaining, edgeFadeSize)
      : 1;
    const edgeMaskDirection = usesHorizontalEdgeFade ? 'to right' : 'to bottom';
    const edgeMaskImage = edgeFadeActive
      ? `linear-gradient(${edgeMaskDirection}, rgba(0, 0, 0, ${leadingEdgeMaskAlpha.toFixed(3)}) 0, black ${edgeFadeSize}px, black calc(100% - ${edgeFadeSize}px), rgba(0, 0, 0, ${trailingEdgeMaskAlpha.toFixed(3)}) 100%)`
      : undefined;
    const edgeMaskStyle: React.CSSProperties = edgeMaskImage
      ? { maskImage: edgeMaskImage, WebkitMaskImage: edgeMaskImage }
      : {};
    const edgeBackdropStyle: React.CSSProperties =
      edgeMaskImage && edgeFadeBackdropBlur > 0
        ? {
            backdropFilter: `blur(${edgeFadeBackdropBlur}px)`,
            WebkitBackdropFilter: `blur(${edgeFadeBackdropBlur}px)`,
            willChange: 'backdrop-filter, mask-image',
          }
        : {};
    const content =
      contentClassName || contentStyle ? (
        <div ref={contentElementRef} className={contentClassName} style={contentStyle}>
          {children}
        </div>
      ) : (
        children
      );

    return (
      <div
        ref={setRootRef}
        data-dragging={isHorizontalDragging || isVerticalDragging ? '' : undefined}
        data-overflow-x={metrics.hasHorizontalOverflow ? '' : undefined}
        data-overflow-y={metrics.hasVerticalOverflow ? '' : undefined}
        data-scroll-active={isScrollActive ? '' : undefined}
        data-scroll-area=""
        className={cn(
          'relative overflow-hidden',
          fill && 'flex min-h-0 min-w-0 flex-1 flex-col',
          rootClassName,
        )}
        onBlur={handleRootBlur}
        onFocus={handleRootFocus}
        onPointerEnter={handleRootPointerEnter}
        onPointerLeave={handleRootPointerLeave}
        onPointerMove={handleRootPointerMove}
        style={{
          ...rootStyle,
        }}
      >
        <div
          ref={setViewportRef}
          data-scroll-viewport=""
          className={cn(
            VIEWPORT_CLASS_NAME,
            fill && 'min-h-0 min-w-0 flex-1',
            axis && AXIS_CLASS_NAMES[axis],
            className,
            viewportClassName,
          )}
          onScroll={handleViewportScroll}
          style={{
            ...style,
            ...viewportStyle,
            ...edgeBackdropStyle,
            ...edgeMaskStyle,
            msOverflowStyle: 'none',
            scrollbarWidth: 'none',
          }}
          {...props}
        >
          {content}
        </div>

        {metrics.hasVerticalOverflow ? (
          <div
            aria-hidden="true"
            data-scrollbar-thumb="vertical"
            className={scrollbarThumbClassName({
              axis: 'y',
              expanded: isVerticalThumbExpanded,
              visible: isVerticalThumbVisible,
              dragging: isVerticalDragging,
              interactive: expandThumb
                ? isVerticalThumbExpanded || isVerticalDragging
                : isVerticalThumbVisible,
            })}
            onPointerCancel={endVerticalDrag}
            onPointerDown={handleVerticalThumbPointerDown}
            onPointerMove={handleVerticalThumbPointerMove}
            onPointerUp={endVerticalDrag}
            style={{
              height: `${metrics.verticalThumbSize}px`,
              right: `${Math.max(0, scrollbarCrossAxisInset)}px`,
              top: `${THUMB_EDGE_OFFSET_PX + metrics.verticalThumbOffset}px`,
              transitionDuration: verticalThumbTransitionDuration,
              transitionProperty: 'opacity, width',
              transitionTimingFunction: 'ease-out',
            }}
          />
        ) : null}

        {metrics.hasHorizontalOverflow ? (
          <div
            aria-hidden="true"
            data-scrollbar-thumb="horizontal"
            className={scrollbarThumbClassName({
              axis: 'x',
              expanded: isHorizontalThumbExpanded,
              visible: isHorizontalThumbVisible,
              dragging: isHorizontalDragging,
              interactive: expandThumb
                ? isHorizontalThumbExpanded || isHorizontalDragging
                : isHorizontalThumbVisible,
            })}
            onPointerCancel={endHorizontalDrag}
            onPointerDown={handleHorizontalThumbPointerDown}
            onPointerMove={handleHorizontalThumbPointerMove}
            onPointerUp={endHorizontalDrag}
            style={{
              bottom: `${Math.max(0, scrollbarCrossAxisInset)}px`,
              left: `${THUMB_EDGE_OFFSET_PX + metrics.horizontalThumbOffset}px`,
              transitionDuration: horizontalThumbTransitionDuration,
              transitionProperty: 'opacity, height',
              transitionTimingFunction: 'ease-out',
              width: `${metrics.horizontalThumbSize}px`,
            }}
          />
        ) : null}
      </div>
    );
  },
);

ScrollArea.displayName = 'ScrollArea';
