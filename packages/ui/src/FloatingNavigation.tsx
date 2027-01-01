import React from 'react';
import { cn } from './cn';
import { FloatingBackdrop, type FloatingBackdropWidth } from './FloatingBackdrop';
import { useRootScrollProgress } from './useRootScrollProgress';

export interface FloatingNavigationItem<T extends string = string> {
  value: T;
  label: string;
  icon: React.ReactNode;
  disabled?: boolean;
}

export interface FloatingNavigationProps<T extends string = string> extends Omit<
  React.ComponentPropsWithoutRef<'nav'>,
  'children' | 'onChange'
> {
  items: readonly FloatingNavigationItem<T>[];
  value: T;
  onValueChange: (value: T) => void;
  /** Preserve the floating dock on small screens; optionally show an inline compact menu on desktop. */
  desktop?: 'hide' | 'inline';
  /** Explicit inline presentation for wide/short workspaces, independent of the default breakpoint. */
  presentation?: 'responsive' | 'inline';
  /** Add progressive scroll-edge blur when no adjacent floating panel already owns it. */
  scrollEdge?: boolean;
  /** Full scroll-edge width (default), or a feathered halo around the navigation. */
  blurWidth?: FloatingBackdropWidth;
  /** Fade the bottom scroll-edge blur during the final 64px of root document scrolling. */
  fadeAtScrollEnd?: boolean;
}

/** Primary destinations, not an editor tab bar. One responsive nav and one active page. */
export function FloatingNavigation<T extends string>({
  items,
  value,
  onValueChange,
  desktop = 'hide',
  presentation = 'responsive',
  scrollEdge = false,
  blurWidth = 'full',
  fadeAtScrollEnd = false,
  className,
  'aria-label': ariaLabel = 'Main navigation',
  ...props
}: FloatingNavigationProps<T>) {
  const backdrop = React.useRef<HTMLDivElement>(null);
  const inline = presentation === 'inline';
  const fade = !inline && scrollEdge && fadeAtScrollEnd && items.length > 0;
  useRootScrollProgress(backdrop, fade, 'bottom', 64, '--bb-bottom-edge-progress');
  if (!items.length) return null;
  return (
    <nav
      {...props}
      aria-label={ariaLabel}
      data-desktop={desktop}
      data-presentation={presentation}
      className={cn(
        'bb-floating-navigation pointer-events-none fixed inset-x-0 bottom-[calc(0.75rem+env(safe-area-inset-bottom,0px))] z-40 flex justify-center px-3',
        inline
          ? 'pointer-events-auto static px-0'
          : desktop === 'hide'
            ? 'md:hidden'
            : 'md:pointer-events-auto md:static md:mb-4 md:px-0',
        className,
      )}
    >
      {scrollEdge && !inline && (
        <div
          className="bb-floating-navigation__backdrop bb-floating-backdrop-host"
          ref={backdrop}
          data-blur-width={blurWidth}
          data-fade-at-scroll-end={fade || undefined}
          aria-hidden="true"
        >
          <FloatingBackdrop />
        </div>
      )}
      <div
        className={cn(
          'bb-floating-navigation__surface pointer-events-auto box-border grid w-full max-w-sm gap-1 rounded-[1.25rem] border border-solid border-white/[0.09] bg-gray-900/[0.88] p-1.5 shadow-[0_4px_16px_rgba(0,0,0,0.14),inset_0_1px_0_rgba(255,255,255,0.05)] backdrop-blur-xl',
          inline
            ? 'max-w-none rounded-xl bg-white/[0.035] p-1 shadow-none backdrop-blur-none'
            : desktop === 'inline' &&
                'md:max-w-none md:rounded-xl md:bg-white/[0.035] md:p-1 md:shadow-none md:backdrop-blur-none',
        )}
        style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}
      >
        {items.map((item) => {
          const active = value === item.value;
          return (
            <button
              key={item.value}
              type="button"
              disabled={item.disabled}
              onClick={() => onValueChange(item.value)}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'bb-floating-navigation__item relative flex min-h-12 min-w-0 appearance-none flex-col items-center justify-center gap-1 rounded-xl border-0 px-1 font-sans text-[10px] font-medium transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-300 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-45 motion-reduce:transition-none',
                active
                  ? 'bg-white/[0.075] text-gray-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]'
                  : 'bg-transparent text-gray-500 hover:bg-white/[0.035] hover:text-gray-300',
                inline
                  ? 'min-h-9 flex-row gap-2 rounded-lg text-xs'
                  : desktop === 'inline' &&
                      'md:min-h-9 md:flex-row md:gap-2 md:rounded-lg md:text-xs',
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  'bb-floating-navigation__icon flex h-[18px] w-[18px] shrink-0 items-center justify-center transition-colors [&>svg]:h-full [&>svg]:w-full',
                  active ? 'text-primary-300' : 'text-gray-500',
                )}
              >
                {item.icon}
              </span>
              <span className="max-w-full truncate">{item.label}</span>
              <span
                aria-hidden="true"
                className={cn(
                  'absolute bottom-0.5 h-0.5 rounded-full bg-primary-300 transition-all duration-200 motion-reduce:transition-none',
                  active ? 'w-4 opacity-100' : 'w-1 opacity-0',
                  inline ? 'hidden' : desktop === 'inline' && 'md:hidden',
                )}
              />
            </button>
          );
        })}
      </div>
    </nav>
  );
}
