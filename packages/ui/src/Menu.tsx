import React from 'react';
import { Menu as MenuPrimitive } from '@base-ui/react/menu';
import { cn } from './cn';
import { getButtonClassName } from './Button';
import { POPUP_LAYER_CLASS, PORTALLED_INTERACTION_CLASS } from './layerClasses';

export type MenuProps = React.ComponentProps<typeof MenuPrimitive.Root>;

export function Menu(props: MenuProps) {
  return <MenuPrimitive.Root {...props} />;
}

export type MenuTriggerProps = React.ComponentProps<typeof MenuPrimitive.Trigger>;

// Keep displayName initialization inside a pure factory so unused exports can be tree-shaken.
export const MenuTrigger = /* @__PURE__ */ (() => {
  const component = React.forwardRef<HTMLButtonElement, MenuTriggerProps>(
    ({ render, className, ...props }, ref) => (
      <MenuPrimitive.Trigger
        {...props}
        ref={ref}
        render={render}
        className={
          render
            ? className
            : (state) =>
                cn(
                  'bb-native-button-reset',
                  typeof className === 'function'
                    ? className(state)
                    : (className ?? getButtonClassName({ variant: 'ghost', size: 'sm' })),
                )
        }
      />
    ),
  );
  component.displayName = 'MenuTrigger';
  return component;
})();

export interface MenuPopupProps extends Omit<
  React.ComponentProps<typeof MenuPrimitive.Popup>,
  'className'
> {
  side?: 'top' | 'right' | 'bottom' | 'left';
  align?: 'start' | 'center' | 'end';
  sideOffset?: number;
  alignOffset?: number;
  className?: string;
}

export const MenuPopup = /* @__PURE__ */ (() => {
  const component = React.forwardRef<HTMLDivElement, MenuPopupProps>(
    (
      {
        side = 'bottom',
        align = 'start',
        sideOffset = 6,
        alignOffset = 0,
        className,
        ...popupProps
      },
      ref,
    ) => (
      <MenuPrimitive.Portal>
        <MenuPrimitive.Positioner
          side={side}
          align={align}
          sideOffset={sideOffset}
          alignOffset={alignOffset}
          collisionPadding={8}
          positionMethod="fixed"
          className={cn(POPUP_LAYER_CLASS, PORTALLED_INTERACTION_CLASS)}
        >
          <MenuPrimitive.Popup
            {...popupProps}
            ref={ref}
            className={cn(
              'bb-popover-surface interactive-glow glass-component bb-menu-popup min-w-40',
              className,
            )}
          />
        </MenuPrimitive.Positioner>
      </MenuPrimitive.Portal>
    ),
  );
  component.displayName = 'MenuPopup';
  return component;
})();

export interface MenuItemProps extends Omit<
  React.ComponentProps<typeof MenuPrimitive.Item>,
  'className'
> {
  tone?: 'neutral' | 'error';
  className?: string;
}

export interface MenuItemContentProps {
  icon?: React.ReactNode;
  label: React.ReactNode;
  description?: React.ReactNode;
  trailing?: React.ReactNode;
  className?: string;
}

/**
 * Shared presentation for menu and context-menu rows.
 *
 * Keeps icon, label, description, and trailing metadata aligned without
 * turning any of those elements into independent interaction targets.
 */
export function MenuItemContent({
  icon,
  label,
  description,
  trailing,
  className,
}: MenuItemContentProps) {
  const isRich = description !== undefined && description !== null;

  return (
    <span
      className={cn(
        'flex min-w-0 flex-1',
        isRich ? 'items-start gap-2.5' : 'items-center gap-2',
        className,
      )}
    >
      {icon !== undefined && icon !== null ? (
        <span
          aria-hidden="true"
          className={cn(
            'flex shrink-0 items-center justify-center text-current opacity-60 transition-opacity group-hover:opacity-80 group-data-[highlighted]:opacity-80',
            isRich ? 'h-7 w-7' : 'h-4 w-4',
          )}
        >
          {icon}
        </span>
      ) : null}
      <span className="min-w-0 flex-1">
        <span className={cn('block truncate', isRich && 'font-medium')}>{label}</span>
        {isRich ? (
          <span className="mt-0.5 block text-[10px] font-normal leading-4 text-gray-500 group-data-[highlighted]:text-gray-400">
            {description}
          </span>
        ) : null}
      </span>
      {trailing !== undefined && trailing !== null ? (
        <span className="ml-auto shrink-0 text-[10px] font-normal text-gray-500">{trailing}</span>
      ) : null}
    </span>
  );
}

export const MenuItem = /* @__PURE__ */ (() => {
  const component = React.forwardRef<HTMLElement, MenuItemProps>(
    ({ tone = 'neutral', className, ...props }, ref) => (
      <MenuPrimitive.Item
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
  component.displayName = 'MenuItem';
  return component;
})();

export interface MenuCheckboxItemProps extends Omit<
  React.ComponentProps<typeof MenuPrimitive.CheckboxItem>,
  'className'
> {
  className?: string;
}

export const MenuCheckboxItem = /* @__PURE__ */ (() => {
  const component = React.forwardRef<HTMLElement, MenuCheckboxItemProps>(
    ({ className, ...props }, ref) => (
      <MenuPrimitive.CheckboxItem
        {...props}
        ref={ref}
        className={({ checked, highlighted }) =>
          cn(
            'flex cursor-default items-center justify-center rounded-md p-1 outline-none transition-colors data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40',
            checked ? 'text-primary-300' : 'text-gray-600',
            highlighted && 'bg-white/10 text-gray-200',
            className,
          )
        }
      />
    ),
  );
  component.displayName = 'MenuCheckboxItem';
  return component;
})();

export type MenuGroupProps = React.ComponentProps<typeof MenuPrimitive.Group>;
export interface MenuGroupLabelProps extends Omit<
  React.ComponentProps<typeof MenuPrimitive.GroupLabel>,
  'className'
> {
  className?: string;
}
export interface MenuSeparatorProps extends Omit<
  React.ComponentProps<typeof MenuPrimitive.Separator>,
  'className'
> {
  className?: string;
}

export function MenuGroup(props: MenuGroupProps) {
  return <MenuPrimitive.Group {...props} />;
}

export function MenuGroupLabel({ className, ...props }: MenuGroupLabelProps) {
  return (
    <MenuPrimitive.GroupLabel
      {...props}
      className={cn(
        'px-2 pb-1 pt-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-gray-500',
        className,
      )}
    />
  );
}

export function MenuSeparator({ className, ...props }: MenuSeparatorProps) {
  return (
    <MenuPrimitive.Separator {...props} className={cn('my-1 h-px bg-white/[0.08]', className)} />
  );
}
