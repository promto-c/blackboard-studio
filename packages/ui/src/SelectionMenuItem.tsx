import React from 'react';
import { cn } from './cn';
import { ContextMenuItem, type ContextMenuItemProps } from './ContextMenu';
import { MenuItem, type MenuItemProps } from './Menu';
import { getSelectionOptionStateClasses, SelectionOptionCheck } from './selectionState';

/** Opt-in selection styling: ordinary menu commands stay unchanged and tree-shake independently. */
function selectionMenuItemClassName(selected: boolean, className?: string): string {
  return cn(
    getSelectionOptionStateClasses(selected, false),
    selected
      ? 'data-[highlighted]:bg-primary-500/20'
      : 'data-[highlighted]:bg-white/[0.09] data-[highlighted]:text-gray-100',
    className,
  );
}

export interface MenuSelectionItemProps extends Omit<MenuItemProps, 'tone'> {
  selected: boolean;
  /** Override the selected indicator without losing selection and keyboard semantics. */
  selectedIndicator?: React.ReactNode;
}

export const MenuSelectionItem = React.forwardRef<HTMLElement, MenuSelectionItemProps>(
  ({ selected, selectedIndicator, className, children, ...props }, ref) => (
    <MenuItem
      {...props}
      ref={ref}
      aria-current={selected ? 'true' : props['aria-current']}
      data-selected={selected ? '' : undefined}
      className={selectionMenuItemClassName(selected, className)}
    >
      {children}
      {selected ? (selectedIndicator ?? <SelectionOptionCheck />) : null}
    </MenuItem>
  ),
);
MenuSelectionItem.displayName = 'MenuSelectionItem';

export interface ContextMenuSelectionItemProps extends Omit<ContextMenuItemProps, 'tone'> {
  selected: boolean;
}

export const ContextMenuSelectionItem = React.forwardRef<
  HTMLElement,
  ContextMenuSelectionItemProps
>(({ selected, className, children, ...props }, ref) => (
  <ContextMenuItem
    {...props}
    ref={ref}
    aria-current={selected ? 'true' : props['aria-current']}
    data-selected={selected ? '' : undefined}
    className={selectionMenuItemClassName(selected, className)}
  >
    {children}
    {selected ? <SelectionOptionCheck /> : null}
  </ContextMenuItem>
));
ContextMenuSelectionItem.displayName = 'ContextMenuSelectionItem';
