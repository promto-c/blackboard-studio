import React from 'react';
import { Toggle as TogglePrimitive } from '@base-ui/react/toggle';
import { cn } from './cn';
import type { ButtonSize } from './Button';

type BaseToggleProps = React.ComponentPropsWithoutRef<typeof TogglePrimitive>;

export type ToggleButtonSize = ButtonSize;
export type ToggleButtonLayout = 'inline' | 'tile';

interface ToggleButtonBaseProps extends Omit<
  BaseToggleProps,
  'children' | 'className' | 'defaultPressed' | 'onPressedChange' | 'pressed'
> {
  label: string;
  icon?: React.ReactNode;
  pressed?: boolean;
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
  className?: string;
}

export type ToggleButtonProps = ToggleButtonBaseProps &
  ({ layout?: 'inline'; size?: ToggleButtonSize } | { layout: 'tile'; size?: never });

export const ToggleButton = React.forwardRef<HTMLButtonElement, ToggleButtonProps>(
  (
    {
      label,
      icon,
      pressed,
      defaultPressed,
      onPressedChange,
      title,
      type = 'button',
      layout = 'inline',
      size = 'md',
      className,
      ...props
    },
    ref,
  ) => (
    <TogglePrimitive
      {...props}
      ref={ref}
      type={type}
      pressed={pressed}
      defaultPressed={defaultPressed}
      onPressedChange={(nextPressed) => onPressedChange?.(nextPressed)}
      title={title ?? label}
      data-layout={layout}
      className={({ pressed: isPressed }) =>
        cn(
          'bb-control-button bb-action-surface bb-toggle-button relative isolate items-center justify-center overflow-hidden border-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400/40',
          layout === 'tile'
            ? 'flex flex-1 flex-col rounded-lg px-1 py-1.5'
            : size === 'sm'
              ? 'bb-control-toolbar inline-flex min-h-7 shrink-0 gap-1.5 rounded-md px-2 py-1 text-[11px] font-medium'
              : 'inline-flex min-h-8 shrink-0 gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium',
          isPressed && 'bb-button-selected',
          'disabled:cursor-not-allowed disabled:opacity-45',
          className,
        )
      }
    >
      {icon ? (
        <div className={cn('relative z-[1] h-4 w-4', layout === 'tile' && 'mb-0.5')}>{icon}</div>
      ) : null}
      <span
        className={cn(
          'relative z-[1] font-medium',
          layout === 'tile'
            ? 'text-[9px] uppercase tracking-wider'
            : size === 'sm'
              ? 'text-[11px]'
              : 'text-xs',
        )}
      >
        {label}
      </span>
    </TogglePrimitive>
  ),
);

ToggleButton.displayName = 'ToggleButton';
