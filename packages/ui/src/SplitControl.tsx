import React from 'react';
import { cn } from './cn';

type SplitControlDensity = 'default' | 'toolbar';

export type SplitControlProps = React.HTMLAttributes<HTMLDivElement> & {
  density?: SplitControlDensity;
  /** Explicit glass material for a joined control; default remains micro-elevated. */
  appearance?: 'default' | 'glass';
};
export type SplitControlActionProps = React.ButtonHTMLAttributes<HTMLButtonElement>;

const SplitControlDensityContext = React.createContext<SplitControlDensity>('default');

export const SplitControl = React.forwardRef<HTMLDivElement, SplitControlProps>(
  ({ children, className, density = 'default', appearance = 'default', ...props }, ref) => {
    const glass = appearance === 'glass';
    const control = (
      <SplitControlDensityContext.Provider value={density}>
        <div
          ref={ref}
          className={cn(
            'bb-dropdown-surface bb-split-control inline-flex min-w-0 items-stretch overflow-hidden',
            !glass && 'bb-action-surface bb-button-soft',
            density === 'toolbar' ? 'bb-control-toolbar rounded-md' : 'rounded-lg',
            className,
          )}
          {...props}
        >
          {children}
        </div>
      </SplitControlDensityContext.Provider>
    );
    return glass ? (
      <div className="contents" data-component-style="glass">
        {control}
      </div>
    ) : (
      control
    );
  },
);

SplitControl.displayName = 'SplitControl';

export const SplitControlAction = React.forwardRef<HTMLButtonElement, SplitControlActionProps>(
  ({ children, className, type = 'button', ...props }, ref) => {
    const density = React.useContext(SplitControlDensityContext);

    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          'bb-split-control-action relative z-10 inline-flex shrink-0 appearance-none items-center justify-center border-0 bg-transparent p-0 text-gray-400 transition-colors hover:text-white focus-visible:outline-none',
          density === 'toolbar' ? 'min-h-7 w-7' : 'min-h-9 w-9',
          className,
        )}
        {...props}
      >
        <span
          aria-hidden="true"
          className="bb-split-control-separator pointer-events-none absolute bottom-1/4 left-0 top-1/4 z-20 w-px bg-white/10"
        />
        {children}
      </button>
    );
  },
);

SplitControlAction.displayName = 'SplitControlAction';
