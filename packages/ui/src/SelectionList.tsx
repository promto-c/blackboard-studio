import React from 'react';
import { EllipsisVertical } from '@bb-studio/icons';
import { cn } from './cn';
import {
  ContextMenu,
  ContextMenuItem,
  ContextMenuPopup,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from './ContextMenu';
import { Menu, MenuItem, MenuPopup, MenuSeparator, MenuTrigger } from './Menu';
import {
  getSelectionOptionClasses,
  optionNodeToText,
  SELECTION_SECTION_LABEL_CLASS,
  SelectionOptionContent,
  shouldShowSection,
} from './selectionOption';
import { getSelectionOptionStateClasses, SelectionOptionCheck } from './selectionState';
import type { SelectOption, SelectOptionMenuAction, SelectValue } from './selectionTypes';

export interface SelectionListProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  'defaultValue' | 'onChange'
> {
  value?: SelectValue;
  items: SelectOption[];
  onValueChange?: (value: SelectValue) => void;
  label?: React.ReactNode;
  /** Actions alongside the heading, outside the selectable options. */
  actions?: React.ReactNode;
  density?: 'default' | 'compact';
  disabled?: boolean;
  showSelectedBadges?: boolean;
}

function renderActions(actions: readonly SelectOptionMenuAction[], context: boolean) {
  const Item = context ? ContextMenuItem : MenuItem;
  const Separator = context ? ContextMenuSeparator : MenuSeparator;
  return actions.map((action, index) => (
    <React.Fragment key={`${index}-${action.accessibleLabel ?? String(action.label)}`}>
      {action.separatorBefore ? <Separator /> : null}
      <Item
        tone={action.tone}
        disabled={action.disabled}
        aria-label={action.accessibleLabel}
        onClick={action.onSelect}
      >
        {action.icon}
        {action.label}
      </Item>
    </React.Fragment>
  ));
}

export function SelectionList({
  value,
  items,
  onValueChange,
  label,
  actions,
  density = 'default',
  disabled = false,
  showSelectedBadges = true,
  className,
  'aria-label': ariaLabel,
  ...props
}: SelectionListProps) {
  const compact = density === 'compact';
  const resolvedAriaLabel = ariaLabel ?? (typeof label === 'string' ? label : 'Options');

  return (
    <div {...props} className={cn('min-w-0', className)}>
      {label || actions ? (
        <div className="flex items-center justify-between gap-2 px-3 pb-1.5">
          <div className="min-w-0 text-[10px] font-semibold uppercase tracking-[0.12em] text-gray-500">
            {label}
          </div>
          {actions ? <div className="flex shrink-0 items-center gap-1">{actions}</div> : null}
        </div>
      ) : null}
      <div role="listbox" aria-label={resolvedAriaLabel} className="min-w-0 space-y-1">
        {items.map((option, index) => {
          const selected = option.value === value;
          const menuActions = option.menuActions ?? [];
          const hasMenuActions = menuActions.length > 0;
          const optionLabel = hasMenuActions
            ? optionNodeToText(option.label).trim().replace(/\s+/g, ' ')
            : '';
          const trailingAction = option.trailingAction;
          const hasRestingState = trailingAction?.restingIcon || trailingAction?.restingContent;
          const row = (
            <div
              className={cn(
                'bb-selection-list-option group/selection-list-option flex min-w-0 items-stretch overflow-hidden rounded-lg border border-transparent transition-colors duration-150',
                getSelectionOptionStateClasses(selected, false),
              )}
            >
              <button
                type="button"
                role="option"
                aria-selected={selected}
                disabled={disabled || option.disabled}
                onClick={() => onValueChange?.(option.value)}
                className={cn(
                  getSelectionOptionClasses(selected, false, compact),
                  'bb-selection-list-select w-full appearance-none rounded-none bg-transparent hover:bg-transparent disabled:cursor-not-allowed disabled:opacity-50',
                )}
              >
                <SelectionOptionContent
                  option={option}
                  compact={compact}
                  densityCompact={compact}
                  showBadges={showSelectedBadges}
                />
                <div className="flex shrink-0 items-center gap-2">
                  {option.trailingLabel ? (
                    <span className="whitespace-nowrap text-[10px] tabular-nums text-gray-600">
                      {option.trailingLabel}
                    </span>
                  ) : null}
                  <span
                    aria-hidden="true"
                    className={cn('grid h-4 w-4 place-items-center', !selected && 'invisible')}
                  >
                    <SelectionOptionCheck />
                  </span>
                </div>
              </button>

              {trailingAction ? (
                <button
                  type="button"
                  disabled={disabled || trailingAction.disabled}
                  aria-label={trailingAction.label}
                  aria-pressed={trailingAction.pressed}
                  data-selected={trailingAction.pressed ? '' : undefined}
                  data-tone={trailingAction.tone ?? 'neutral'}
                  data-has-resting-state={hasRestingState ? '' : undefined}
                  onClick={() => trailingAction.onSelect()}
                  className={cn(
                    'bb-selection-list-action',
                    compact ? 'min-w-7 py-1' : 'min-w-8 py-1.5',
                    trailingAction.tone === 'error'
                      ? 'hover:border-red-400/20 hover:bg-red-500/10 hover:text-red-200'
                      : trailingAction.pressed
                        ? 'bb-soft-surface-elevation border-transparent bg-primary-300/10 text-primary-200 hover:bg-primary-300/15'
                        : 'hover:border-white/[0.08] hover:bg-white/[0.06] hover:text-gray-100',
                  )}
                >
                  {hasRestingState ? (
                    <span className="bb-selection-list-action-swap" aria-hidden="true">
                      <span className="bb-selection-list-action-state">
                        {trailingAction.restingIcon}
                        {trailingAction.restingContent ? (
                          <span>{trailingAction.restingContent}</span>
                        ) : null}
                      </span>
                      <span className="bb-selection-list-action-command">
                        {trailingAction.icon}
                        {trailingAction.content ? <span>{trailingAction.content}</span> : null}
                      </span>
                    </span>
                  ) : (
                    <>
                      {trailingAction.icon}
                      {trailingAction.content ? <span>{trailingAction.content}</span> : null}
                    </>
                  )}
                </button>
              ) : null}

              {hasMenuActions ? (
                <Menu>
                  <MenuTrigger
                    type="button"
                    aria-label={optionLabel ? `More actions for ${optionLabel}` : 'More actions'}
                    disabled={disabled || option.disabled}
                    onClick={(event) => event.stopPropagation()}
                    className={cn(
                      'bb-selection-list-menu-trigger',
                      compact ? 'h-7 w-7' : 'h-8 w-8',
                    )}
                  >
                    <EllipsisVertical className="h-4 w-4" />
                  </MenuTrigger>
                  <MenuPopup side="bottom" align="end">
                    {renderActions(menuActions, false)}
                  </MenuPopup>
                </Menu>
              ) : null}
            </div>
          );

          return (
            <React.Fragment key={String(option.value)}>
              {shouldShowSection(items, index) ? (
                <div className={SELECTION_SECTION_LABEL_CLASS}>{option.section}</div>
              ) : null}
              {hasMenuActions ? (
                <ContextMenu>
                  <ContextMenuTrigger>{row}</ContextMenuTrigger>
                  <ContextMenuPopup>{renderActions(menuActions, true)}</ContextMenuPopup>
                </ContextMenu>
              ) : (
                row
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}
