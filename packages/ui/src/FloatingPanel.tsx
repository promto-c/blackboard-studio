import React from 'react';
import { cn } from './cn';
import { FloatingBackdrop, type FloatingBackdropWidth } from './FloatingBackdrop';
import { PANEL_ISLAND_CLASS } from './PanelBody';
import { useRootScrollProgress } from './useRootScrollProgress';

export type FloatingPanelEdge = 'top' | 'bottom';
export type FloatingPanelPosition = 'sticky' | 'fixed';

export interface FloatingPanelProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Viewport/scrollport edge the panel is attached to. Defaults to bottom. */
  edge?: FloatingPanelEdge;
  /** Sticky participates in layout; fixed overlays the viewport. Defaults to sticky. */
  position?: FloatingPanelPosition;
  /** Distance from the attached edge (number in CSS pixels, or CSS length). */
  offset?: number | string;
  /** Full scroll-edge width (default), or a feathered halo around the panel. */
  blurWidth?: FloatingBackdropWidth;
  /** Fade the bottom scroll-edge blur during the final 64px of root document scrolling. */
  fadeAtScrollEnd?: boolean;
  /** Optional layout class for the opaque inner panel, not the visual backdrop. */
  surfaceClassName?: string;
}

/**
 * Persistent floating controls over scrolling content. The shared surface and
 * progressive scroll-edge backdrop remain sharp at the controls, fade into the
 * content, and support reduced transparency. The host owns its scroll layout
 * and clearance for the panel and any other floating chrome.
 */
export const FloatingPanel = React.forwardRef<HTMLDivElement, FloatingPanelProps>(
  (
    {
      edge = 'bottom',
      position = 'sticky',
      offset,
      blurWidth = 'full',
      fadeAtScrollEnd = false,
      surfaceClassName,
      className,
      style,
      children,
      ...props
    },
    ref,
  ) => {
    const root = React.useRef<HTMLDivElement>(null);
    React.useImperativeHandle(ref, () => root.current!);
    const fade = fadeAtScrollEnd && edge === 'bottom';
    useRootScrollProgress(root, fade, 'bottom', 64, '--bb-bottom-edge-progress');
    return (
      <div
        {...props}
        ref={root}
        data-edge={edge}
        data-position={position}
        data-blur-width={blurWidth}
        data-fade-at-scroll-end={fade || undefined}
        className={cn('bb-floating-panel bb-floating-backdrop-host', className)}
        style={
          offset === undefined
            ? style
            : ({
                ...style,
                '--bb-floating-panel-offset': typeof offset === 'number' ? `${offset}px` : offset,
              } as React.CSSProperties)
        }
      >
        <FloatingBackdrop />
        <div className={cn(PANEL_ISLAND_CLASS, 'bb-floating-panel-surface', surfaceClassName)}>
          {children}
        </div>
      </div>
    );
  },
);

FloatingPanel.displayName = 'FloatingPanel';
