import React from 'react';
import { cn } from './cn';
import { FloatingBackdrop } from './FloatingBackdrop';
import { useRootScrollProgress } from './useRootScrollProgress';

export interface CollapsingHeaderProps extends React.HTMLAttributes<HTMLElement> {
  /** Persistent controls, kept at their original size while the identity shrinks. */
  actions?: React.ReactNode;
  /** Optional FloatingNavigation desktop="inline": full row at rest, beside actions when collapsed. */
  navigation?: React.ReactNode;
  /** Compact keeps the navigation beside actions from the start, including short landscapes. */
  navigationLayout?: 'responsive' | 'compact';
  /** Root document scroll distance in CSS pixels before the header settles. */
  collapseDistance?: number;
  /** Scale of the identity at the end of the scroll transition. */
  collapsedScale?: number;
}

/**
 * A sticky, unboxed identity header over a root document scroller. CSS drives
 * the transform and shared backdrop intensity together; the reserved layout
 * height stays stable so the scrolling range cannot feed back into itself.
 */
export const CollapsingHeader = React.forwardRef<HTMLElement, CollapsingHeaderProps>(
  (
    {
      actions,
      navigation,
      navigationLayout = 'responsive',
      collapseDistance = 64,
      collapsedScale = 0.78,
      className,
      style,
      children,
      ...props
    },
    ref,
  ) => {
    const root = React.useRef<HTMLElement>(null);
    React.useImperativeHandle(ref, () => root.current!);
    const distance = Math.max(1, collapseDistance);
    const scale = Math.max(0.5, Math.min(1, collapsedScale));

    useRootScrollProgress(root, true, 'top', distance, '--bb-header-progress');

    return (
      <header
        {...props}
        ref={root}
        className={cn('bb-collapsing-header bb-floating-backdrop-host', className)}
        data-edge="top"
        data-blur-width="full"
        data-has-navigation={navigation != null || undefined}
        data-navigation-layout={navigationLayout}
        style={
          {
            ...style,
            '--bb-header-distance': `${distance}px`,
            '--bb-header-scale': scale,
          } as React.CSSProperties
        }
      >
        <FloatingBackdrop />
        <div className="bb-collapsing-header__identity">{children}</div>
        {(actions != null || navigation != null) && (
          <div className="bb-collapsing-header__actions">
            {navigation != null && (
              <div className="bb-collapsing-header__navigation">{navigation}</div>
            )}
            {actions}
          </div>
        )}
      </header>
    );
  },
);
CollapsingHeader.displayName = 'CollapsingHeader';
