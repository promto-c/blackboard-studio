import React from 'react';
import { ContextMenu as ContextMenuPrimitive } from '@base-ui/react/context-menu';
import { cn } from './cn';
import { POPUP_LAYER_CLASS, PORTALLED_INTERACTION_CLASS } from './layerClasses';

export type ContextMenuProps = React.ComponentProps<typeof ContextMenuPrimitive.Root>;

export function ContextMenu(props: ContextMenuProps) {
  return <ContextMenuPrimitive.Root {...props} />;
}

export type ContextMenuTriggerProps = React.ComponentProps<typeof ContextMenuPrimitive.Trigger>;

export const ContextMenuTrigger = React.forwardRef<HTMLDivElement, ContextMenuTriggerProps>(
  (props, ref) => <ContextMenuPrimitive.Trigger {...props} ref={ref} />,
);

ContextMenuTrigger.displayName = 'ContextMenuTrigger';

export interface ContextMenuPopupProps extends Omit<
  React.ComponentProps<typeof ContextMenuPrimitive.Popup>,
  'className'
> {
  className?: string;
}

export const ContextMenuPopup = React.forwardRef<HTMLDivElement, ContextMenuPopupProps>(
  ({ className, ...popupProps }, ref) => (
    <ContextMenuPrimitive.Portal>
      <ContextMenuPrimitive.Positioner
        collisionPadding={8}
        positionMethod="fixed"
        className={cn(POPUP_LAYER_CLASS, PORTALLED_INTERACTION_CLASS)}
      >
        <ContextMenuPrimitive.Popup
          {...popupProps}
          ref={ref}
          className={cn(
            'bb-popover-surface interactive-glow glass-component bb-menu-popup min-w-48',
            className,
          )}
        />
      </ContextMenuPrimitive.Positioner>
    </ContextMenuPrimitive.Portal>
  ),
);

ContextMenuPopup.displayName = 'ContextMenuPopup';

export interface ContextMenuItemProps extends Omit<
  React.ComponentProps<typeof ContextMenuPrimitive.Item>,
  'className'
> {
  tone?: 'neutral' | 'error';
  className?: string;
}

export const ContextMenuItem = React.forwardRef<HTMLElement, ContextMenuItemProps>(
  ({ tone = 'neutral', className, ...props }, ref) => (
    <ContextMenuPrimitive.Item
      {...props}
      ref={ref}
      className={({ highlighted }) =>
        cn(
          'bb-menu-item group',
          tone === 'error'
            ? highlighted
              ? 'bg-red-500/15 text-red-100'
              : 'text-red-200'
            : highlighted
              ? 'bg-white/10 text-white'
              : 'text-gray-200',
          className,
        )
      }
    />
  ),
);

ContextMenuItem.displayName = 'ContextMenuItem';

export type ContextMenuGroupProps = React.ComponentProps<typeof ContextMenuPrimitive.Group>;

export interface ContextMenuGroupLabelProps extends Omit<
  React.ComponentProps<typeof ContextMenuPrimitive.GroupLabel>,
  'className'
> {
  className?: string;
}

export interface ContextMenuSeparatorProps extends Omit<
  React.ComponentProps<typeof ContextMenuPrimitive.Separator>,
  'className'
> {
  className?: string;
}

export function ContextMenuGroup(props: ContextMenuGroupProps) {
  return <ContextMenuPrimitive.Group {...props} />;
}

export function ContextMenuGroupLabel({ className, ...props }: ContextMenuGroupLabelProps) {
  return (
    <ContextMenuPrimitive.GroupLabel
      {...props}
      className={cn(
        'px-2 pb-1 pt-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-gray-500',
        className,
      )}
    />
  );
}

export function ContextMenuSeparator({ className, ...props }: ContextMenuSeparatorProps) {
  return (
    <ContextMenuPrimitive.Separator
      {...props}
      className={cn('my-1 h-px bg-white/[0.08]', className)}
    />
  );
}
