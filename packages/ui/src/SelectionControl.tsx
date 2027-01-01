import React, { useMemo, useRef, useState } from 'react';
import { Combobox as ComboboxPrimitive } from '@base-ui/react/combobox';
import { Select as SelectPrimitive } from '@base-ui/react/select';
import { getBadgeButtonClassName } from './Badge';
import { ScrollArea } from './ScrollArea';
import { SearchField } from './SearchField';
import { TextInput } from './TextInput';
import { cn } from './cn';
import { PORTALLED_INTERACTION_CLASS } from './layerClasses';
import {
  getOptionSearchText,
  getSelectionOptionClasses,
  optionNodeToText,
  SELECTION_SECTION_LABEL_CLASS,
  SelectionOptionContent,
  shouldShowSection,
} from './selectionOption';
import { SelectionOptionCheck } from './selectionState';
import type { SelectOption, SelectValue } from './selectionTypes';
import {
  TOOLBAR_DROPDOWN_TRIGGER_CLASS,
  TOOLBAR_DROPDOWN_TRIGGER_IDLE_CLASS,
  TOOLBAR_DROPDOWN_TRIGGER_OPEN_CLASS,
} from './toolbarDropdownTriggerStyles';

function ChevronDown({ isOpen }: { isOpen: boolean }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={cn(
        'h-3.5 w-3.5 shrink-0 transition duration-150',
        isOpen ? 'rotate-180 text-primary-300' : 'text-gray-400',
      )}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
      aria-hidden="true"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
  );
}

export interface ComboboxCreateOption {
  isAvailable: (query: string) => boolean;
  label: (query: string) => React.ReactNode;
  onCreate: (query: string) => void;
  icon?: React.ReactNode;
}

interface SelectionControlBaseProps extends Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  'children' | 'defaultValue' | 'onChange' | 'value'
> {
  value?: SelectValue;
  defaultValue?: SelectValue;
  items: SelectOption[];
  onValueChange?: (value: SelectValue) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Replace the visual trigger contents without replacing its accessible behavior. */
  triggerContent?: React.ReactNode;
  placeholder?: React.ReactNode;
  containerClassName?: string;
  popupClassName?: string;
  inputRef?: React.Ref<HTMLInputElement>;
  autoComplete?: string;
  required?: boolean;
  readOnly?: boolean;
  searchable: boolean;
  searchPlaceholder?: string;
  createOption?: ComboboxCreateOption;
  showSelectedBadges?: boolean;
  forwardedRef?: React.ForwardedRef<HTMLButtonElement>;
}

export type SelectionSize = 'xs' | 'sm' | 'md' | 'lg';
export type SelectionLayout = 'full' | 'content' | 'inline';
export type SelectionAppearance = 'field' | 'recessed' | 'glass' | 'badge';

/** Size sets minimum height; rich content may grow naturally. */
type SelectionPresentation =
  | {
      layout?: 'full' | 'content';
      appearance?: 'field' | 'recessed' | 'glass';
      size?: SelectionSize;
      compact?: boolean;
    }
  | { layout?: 'full'; appearance: 'badge'; size?: 'sm'; compact?: true }
  | { layout: 'inline'; appearance?: 'field'; size?: 'xs'; compact?: true };

function validateSelectionPresentation({
  size,
  compact,
  layout,
  appearance,
}: {
  size?: SelectionSize;
  compact?: boolean;
  layout: SelectionLayout;
  appearance: SelectionAppearance;
}) {
  if (
    appearance === 'badge' &&
    (layout !== 'full' || (size !== undefined && size !== 'sm') || compact === false)
  ) {
    throw new Error('Badge selection requires full layout, sm size and compact typography.');
  }
  if (
    layout === 'inline' &&
    (appearance !== 'field' || (size !== undefined && size !== 'xs') || compact === false)
  ) {
    throw new Error('Inline selection requires field appearance, xs size and compact typography.');
  }
}

type SelectionControlProps = SelectionControlBaseProps & SelectionPresentation;

export type SelectProps = Omit<
  SelectionControlBaseProps,
  'createOption' | 'forwardedRef' | 'searchable' | 'searchPlaceholder'
> &
  SelectionPresentation;

export type ComboboxProps = Omit<SelectionControlBaseProps, 'forwardedRef' | 'searchable'> &
  SelectionPresentation;

type DropdownComboboxEntry =
  | { kind: 'option'; option: SelectOption }
  | { kind: 'create'; query: string };

const SELECTION_POSITIONER_CLASS = 'bb-selection-positioner';
const SELECTION_POPUP_CLASS =
  'bb-selection-popup bb-popover-surface interactive-glow glass-component animate-[fadeIn_100ms_ease-out] rounded-xl border border-white/10 bg-gray-900/80 p-2 shadow-2xl ring-1 ring-inset ring-white/10 backdrop-blur-xl';
const SELECTION_SCROLL_AREA_CLASS = 'bb-selection-scroll-area min-h-0';

function SelectionControl({
  value,
  defaultValue,
  items,
  onValueChange,
  open,
  defaultOpen = false,
  onOpenChange,
  size,
  compact,
  layout = 'full',
  appearance = 'field',
  triggerContent,
  placeholder = 'Select...',
  containerClassName = 'w-full',
  popupClassName,
  className,
  inputRef,
  required,
  readOnly,
  searchable,
  searchPlaceholder = 'Search...',
  createOption,
  showSelectedBadges = true,
  disabled = false,
  forwardedRef,
  'aria-label': ariaLabel,
  onKeyDown,
  name,
  form,
  autoComplete,
  ...triggerProps
}: SelectionControlProps) {
  validateSelectionPresentation({ size, compact, layout, appearance });
  const [uncontrolledValue, setUncontrolledValue] = useState<SelectValue | undefined>(defaultValue);
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const [query, setQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);
  const resolvedValue = value ?? uncontrolledValue;
  const isOpen = (open ?? uncontrolledOpen) && !disabled;

  const setValue = (nextValue: SelectValue) => {
    if (value === undefined) setUncontrolledValue(nextValue);
    onValueChange?.(nextValue);
  };

  const setOpen = (nextOpen: boolean) => {
    const resolvedNextOpen = disabled ? false : nextOpen;
    if (open === undefined) setUncontrolledOpen(resolvedNextOpen);
    onOpenChange?.(resolvedNextOpen);
    if (!resolvedNextOpen) setQuery('');
  };

  const selectedOption = items.find((option) => option.value === resolvedValue);
  const isContentLayout = layout === 'content';
  const isInlineLayout = layout === 'inline';
  const badgeAppearance = appearance === 'badge';
  const resolvedSize = size ?? (badgeAppearance ? 'sm' : isInlineLayout ? 'xs' : 'lg');
  const isCompactDensity = compact ?? (resolvedSize === 'xs' || resolvedSize === 'sm');
  const glassAppearance = appearance === 'glass';
  const heightClass = { xs: 'min-h-6', sm: 'min-h-7', md: 'min-h-8', lg: 'min-h-9' }[resolvedSize];
  const fieldGeometry = cn(
    heightClass,
    isCompactDensity
      ? 'gap-2 px-2 py-1.5 font-sans text-[11px]'
      : 'gap-3 px-2.5 py-2 font-sans text-xs',
    (resolvedSize === 'xs' || resolvedSize === 'sm') && 'py-1',
    resolvedSize === 'md' && 'py-1.5',
  );
  const contentGeometry = cn(
    TOOLBAR_DROPDOWN_TRIGGER_CLASS,
    heightClass,
    !isCompactDensity && 'gap-3 px-2.5 text-xs',
    resolvedSize === 'md' && 'py-1.5',
    resolvedSize === 'lg' && 'py-2',
  );
  const createQuery = query.trim();
  const canCreateOption = Boolean(createQuery && createOption?.isAvailable(createQuery));

  const navigateAdjacentOption = (direction: 1 | -1) => {
    if (items.length === 0 || readOnly || disabled) return;
    const enabledItems = items.filter((option) => !option.disabled);
    if (enabledItems.length === 0) return;
    const selectedIndex = enabledItems.findIndex((option) => option.value === resolvedValue);
    const nextIndex =
      selectedIndex < 0
        ? direction > 0
          ? 0
          : enabledItems.length - 1
        : (selectedIndex + direction + enabledItems.length) % enabledItems.length;
    const nextOption = enabledItems[nextIndex];
    if (nextOption) setValue(nextOption.value);
  };

  const comboboxEntries = useMemo<DropdownComboboxEntry[]>(
    () => [
      ...(canCreateOption ? [{ kind: 'create' as const, query: createQuery }] : []),
      ...items.map((option) => ({ kind: 'option' as const, option })),
    ],
    [canCreateOption, createQuery, items],
  );
  const selectedComboboxEntry = comboboxEntries.find(
    (entry) => entry.kind === 'option' && entry.option.value === resolvedValue,
  );
  const filteredComboboxEntries = useMemo(() => {
    const filterQuery = query.trim().toLowerCase();
    return comboboxEntries.filter(
      (entry) => entry.kind === 'create' || getOptionSearchText(entry.option).includes(filterQuery),
    );
  }, [comboboxEntries, query]);
  const shouldShowComboboxSection = (entry: DropdownComboboxEntry) => {
    if (entry.kind !== 'option' || !entry.option.section) return false;
    const filteredIndex = filteredComboboxEntries.findIndex(
      (candidate) => candidate.kind === 'option' && candidate.option.value === entry.option.value,
    );
    const previousEntry = filteredComboboxEntries[filteredIndex - 1];
    return (
      previousEntry?.kind !== 'option' || previousEntry.option.section !== entry.option.section
    );
  };

  const triggerButtonClasses = isInlineLayout
    ? 'group/source flex min-h-6 min-w-0 max-w-full items-center gap-1.5 rounded px-1.5 py-1 text-[11px] text-gray-200 transition-colors hover:bg-white/[0.055] hover:text-white focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary-300/40 data-[popup-open]:bg-white/[0.055]'
    : badgeAppearance
      ? getBadgeButtonClassName({
          size: 'lg',
          className: 'w-full justify-between gap-1.5 text-left',
        })
      : cn(
          isContentLayout
            ? contentGeometry
            : `bb-dropdown-trigger bb-dropdown-surface grid w-full min-w-0 max-w-full grid-cols-[minmax(0,1fr)_auto] items-center overflow-hidden rounded-lg border-0 text-left transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-400/30 disabled:cursor-not-allowed disabled:opacity-50 ${fieldGeometry}`,
          glassAppearance
            ? isOpen
              ? 'text-primary-50'
              : 'text-gray-200'
            : appearance === 'recessed'
              ? 'text-gray-200'
              : isOpen
                ? TOOLBAR_DROPDOWN_TRIGGER_OPEN_CLASS
                : TOOLBAR_DROPDOWN_TRIGGER_IDLE_CLASS,
        );

  const highlightedAction = useRef<DropdownComboboxEntry | undefined>(undefined);
  const hasTrailingActions = items.some(
    (option) => option.trailingAction && !option.trailingAction.disabled,
  );

  const triggerAccessibleLabel = selectedOption
    ? optionNodeToText(selectedOption.label) || String(selectedOption.value)
    : optionNodeToText(placeholder) || 'Select option';

  const resolvedTriggerContent = triggerContent ?? (
    <>
      {selectedOption ? (
        <SelectionOptionContent
          option={selectedOption}
          compact
          densityCompact={isCompactDensity}
          showBadges={showSelectedBadges}
        />
      ) : (
        <span className="min-w-0 max-w-full overflow-hidden text-ellipsis whitespace-nowrap">
          {placeholder}
        </span>
      )}
      <ChevronDown isOpen={isOpen} />
    </>
  );

  const handleTriggerKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement> & { preventBaseUIHandler?: () => void },
  ) => {
    onKeyDown?.(event);
    if (
      event.defaultPrevented ||
      isOpen ||
      isInlineLayout ||
      (event.key !== 'ArrowDown' && event.key !== 'ArrowUp')
    ) {
      return;
    }
    event.preventDefault();
    event.preventBaseUIHandler?.();
    navigateAdjacentOption(event.key === 'ArrowDown' ? 1 : -1);
  };

  if (!searchable) {
    return (
      <div
        className={cn('min-w-0 max-w-full overflow-hidden', containerClassName)}
        data-component-style={glassAppearance ? 'glass' : undefined}
      >
        <SelectPrimitive.Root<SelectValue>
          value={resolvedValue}
          onValueChange={(nextValue) => {
            if (nextValue !== null) setValue(nextValue);
          }}
          open={isOpen}
          onOpenChange={setOpen}
          disabled={disabled}
          readOnly={readOnly}
          required={required}
          inputRef={inputRef}
          name={name}
          form={form}
          autoComplete={autoComplete}
          modal={false}
          items={items}
        >
          <SelectPrimitive.Trigger
            {...triggerProps}
            ref={forwardedRef}
            aria-label={
              ariaLabel ?? (triggerProps['aria-labelledby'] ? undefined : triggerAccessibleLabel)
            }
            className={cn(triggerButtonClasses, className)}
            data-readonly={readOnly ? '' : undefined}
            data-appearance={appearance === 'field' ? undefined : appearance}
            data-tone={badgeAppearance ? 'neutral' : undefined}
            data-surface={badgeAppearance ? 'auto' : undefined}
            data-variant={badgeAppearance ? 'soft' : undefined}
            data-size={badgeAppearance ? 'lg' : undefined}
            onKeyDown={handleTriggerKeyDown}
          >
            {resolvedTriggerContent}
          </SelectPrimitive.Trigger>

          <SelectPrimitive.Portal>
            <SelectPrimitive.Positioner
              align={isInlineLayout ? 'end' : 'start'}
              alignItemWithTrigger={false}
              collisionPadding={8}
              positionMethod="fixed"
              side="bottom"
              sideOffset={isInlineLayout ? 4 : 8}
              className={cn(SELECTION_POSITIONER_CLASS, PORTALLED_INTERACTION_CLASS)}
            >
              <SelectPrimitive.Popup
                data-selection-popup=""
                className={cn(
                  SELECTION_POPUP_CLASS,
                  isInlineLayout && 'bb-selection-popup--inline rounded-lg p-1 ring-0',
                  popupClassName,
                )}
              >
                <ScrollArea
                  axis="y"
                  rootClassName={SELECTION_SCROLL_AREA_CLASS}
                  viewportClassName="pr-1 overscroll-contain"
                >
                  <SelectPrimitive.List
                    aria-label="Options"
                    className={cn(
                      'min-w-0 max-w-full overflow-hidden',
                      !isInlineLayout && 'space-y-1',
                    )}
                  >
                    {items.map((option, index) => (
                      <React.Fragment key={String(option.value)}>
                        {shouldShowSection(items, index) ? (
                          <div className={SELECTION_SECTION_LABEL_CLASS}>{option.section}</div>
                        ) : null}
                        <div className="group/dropdown-option flex min-w-0 max-w-full items-stretch overflow-hidden rounded-lg">
                          <SelectPrimitive.Item
                            value={option.value}
                            label={getOptionSearchText(option)}
                            disabled={option.disabled}
                            className={({ highlighted, selected }) =>
                              getSelectionOptionClasses(selected, highlighted, isCompactDensity)
                            }
                          >
                            <SelectionOptionContent
                              option={option}
                              compact={isCompactDensity}
                              densityCompact={isCompactDensity}
                            />
                            {option.statusIndicator ?? (
                              <SelectPrimitive.ItemIndicator className="grid h-4 w-4 place-items-center text-primary-300">
                                <SelectionOptionCheck />
                              </SelectPrimitive.ItemIndicator>
                            )}
                          </SelectPrimitive.Item>
                          {option.trailingAction ? (
                            <button
                              type="button"
                              disabled={option.trailingAction.disabled}
                              aria-pressed={
                                option.trailingAction.pressed === undefined
                                  ? undefined
                                  : option.trailingAction.pressed
                              }
                              onClick={(event) => {
                                event.stopPropagation();
                                option.trailingAction?.onSelect();
                              }}
                              title={option.trailingAction.label}
                              aria-label={option.trailingAction.label}
                              className={cn(
                                'flex w-7 shrink-0 appearance-none items-center justify-center border-0 border-l border-solid border-white/[0.06] bg-transparent p-0 opacity-0 transition focus:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset group-hover/dropdown-option:opacity-100 disabled:cursor-not-allowed disabled:opacity-30',
                                option.trailingAction.tone === 'error'
                                  ? 'text-gray-500 hover:bg-red-500/10 hover:text-red-200 focus-visible:ring-red-400/40'
                                  : 'text-gray-500 hover:bg-white/[0.07] hover:text-gray-100 focus-visible:ring-primary-400/40',
                              )}
                            >
                              {option.trailingAction.icon}
                            </button>
                          ) : null}
                        </div>
                      </React.Fragment>
                    ))}
                  </SelectPrimitive.List>
                </ScrollArea>
              </SelectPrimitive.Popup>
            </SelectPrimitive.Positioner>
          </SelectPrimitive.Portal>
        </SelectPrimitive.Root>
      </div>
    );
  }

  return (
    <div
      className={cn('min-w-0 max-w-full overflow-hidden', containerClassName)}
      data-component-style={glassAppearance ? 'glass' : undefined}
    >
      <ComboboxPrimitive.Root<DropdownComboboxEntry>
        value={selectedComboboxEntry ?? null}
        onValueChange={(entry) => {
          if (!entry) return;
          if (entry.kind === 'create') {
            createOption?.onCreate(entry.query);
          } else {
            setValue(entry.option.value);
          }
          setOpen(false);
        }}
        items={comboboxEntries}
        filter={(entry, filterQuery) =>
          entry.kind === 'create' ||
          getOptionSearchText(entry.option).includes(filterQuery.trim().toLowerCase())
        }
        itemToStringLabel={(entry) =>
          entry.kind === 'create'
            ? entry.query
            : optionNodeToText(entry.option.label) || String(entry.option.value)
        }
        itemToStringValue={(entry) =>
          entry.kind === 'create' ? entry.query : String(entry.option.value)
        }
        isItemEqualToValue={(entry, selectedEntry) =>
          entry.kind === selectedEntry.kind &&
          (entry.kind === 'create'
            ? entry.query === (selectedEntry.kind === 'create' ? selectedEntry.query : '')
            : entry.option.value ===
              (selectedEntry.kind === 'option' ? selectedEntry.option.value : undefined))
        }
        inputValue={query}
        onInputValueChange={setQuery}
        open={isOpen}
        onOpenChange={(open) => {
          if (!open) highlightedAction.current = undefined;
          setOpen(open);
        }}
        autoHighlight
        onItemHighlighted={(entry) => {
          highlightedAction.current = entry;
        }}
        disabled={disabled}
        readOnly={readOnly}
        required={required}
        inputRef={inputRef}
        name={name}
        form={form}
        autoComplete={autoComplete}
        modal={false}
      >
        <ComboboxPrimitive.Trigger
          {...triggerProps}
          ref={forwardedRef}
          aria-label={
            ariaLabel ?? (triggerProps['aria-labelledby'] ? undefined : triggerAccessibleLabel)
          }
          className={cn(triggerButtonClasses, className)}
          data-readonly={readOnly ? '' : undefined}
          data-appearance={appearance === 'field' ? undefined : appearance}
          data-tone={badgeAppearance ? 'neutral' : undefined}
          data-surface={badgeAppearance ? 'auto' : undefined}
          data-variant={badgeAppearance ? 'soft' : undefined}
          data-size={badgeAppearance ? 'lg' : undefined}
          onKeyDown={handleTriggerKeyDown}
        >
          {resolvedTriggerContent}
        </ComboboxPrimitive.Trigger>

        <ComboboxPrimitive.Portal>
          <ComboboxPrimitive.Positioner
            align={isInlineLayout ? 'end' : 'start'}
            collisionPadding={8}
            positionMethod="fixed"
            side="bottom"
            sideOffset={isInlineLayout ? 4 : 8}
            className={cn(SELECTION_POSITIONER_CLASS, PORTALLED_INTERACTION_CLASS)}
          >
            <ComboboxPrimitive.Popup
              initialFocus={searchInputRef}
              data-selection-popup=""
              className={cn(
                SELECTION_POPUP_CLASS,
                'bb-selection-popup--searchable',
                isInlineLayout && 'bb-selection-popup--inline flex flex-col rounded-lg p-1 ring-0',
                popupClassName,
              )}
            >
              <div
                className={cn('min-w-0 max-w-full overflow-hidden', !isInlineLayout && 'space-y-1')}
              >
                <SearchField
                  value={query}
                  onValueChange={setQuery}
                  className={isInlineLayout ? 'mb-1' : undefined}
                  input={
                    <ComboboxPrimitive.Input
                      ref={searchInputRef}
                      render={<TextInput type="search" compact />}
                      autoFocus
                      aria-label={searchPlaceholder.replace(/\.+$/, '')}
                      placeholder={searchPlaceholder}
                      aria-keyshortcuts={hasTrailingActions ? 'Alt+Enter' : undefined}
                      aria-description={
                        hasTrailingActions
                          ? 'Alt+Enter activates the highlighted option’s secondary action.'
                          : undefined
                      }
                      onKeyDown={(event) => {
                        if (!event.altKey || event.key !== 'Enter') return;
                        const entry = highlightedAction.current;
                        const action =
                          entry?.kind === 'option' && !entry.option.disabled
                            ? entry.option.trailingAction
                            : undefined;
                        if (!action || action.disabled) return;
                        event.preventDefault();
                        event.stopPropagation();
                        (
                          event as React.KeyboardEvent<HTMLInputElement> & {
                            preventBaseUIHandler?: () => void;
                          }
                        ).preventBaseUIHandler?.();
                        action.onSelect();
                      }}
                    />
                  }
                />

                <ScrollArea
                  axis="y"
                  rootClassName={SELECTION_SCROLL_AREA_CLASS}
                  viewportClassName="pr-1 overscroll-contain"
                >
                  <ComboboxPrimitive.List
                    aria-label="Options"
                    className={cn(
                      'min-w-0 max-w-full overflow-hidden',
                      !isInlineLayout && 'space-y-1',
                    )}
                  >
                    {(entry: DropdownComboboxEntry, index) =>
                      entry.kind === 'create' ? (
                        <ComboboxPrimitive.Item
                          key={`create-${entry.query}`}
                          value={entry}
                          index={index}
                          className={({ highlighted }) =>
                            cn(
                              'flex w-full min-w-0 items-center gap-2 rounded-lg border border-primary-400/20 px-2 py-1.5 text-left text-[11px] text-primary-100 transition focus:outline-none',
                              highlighted
                                ? 'bg-primary-500/20'
                                : 'bg-primary-500/10 hover:bg-primary-500/15',
                            )
                          }
                        >
                          {createOption?.icon ? (
                            <span className="shrink-0">{createOption.icon}</span>
                          ) : null}
                          <span className="min-w-0 flex-1 truncate">
                            {createOption?.label(entry.query)}
                          </span>
                        </ComboboxPrimitive.Item>
                      ) : (
                        <React.Fragment key={String(entry.option.value)}>
                          {shouldShowComboboxSection(entry) ? (
                            <div className={SELECTION_SECTION_LABEL_CLASS}>
                              {entry.option.section}
                            </div>
                          ) : null}
                          <div className="group/dropdown-option flex min-w-0 max-w-full items-stretch overflow-hidden rounded-lg">
                            <ComboboxPrimitive.Item
                              value={entry}
                              index={index}
                              disabled={entry.option.disabled}
                              className={({ highlighted, selected }) =>
                                getSelectionOptionClasses(selected, highlighted, isCompactDensity)
                              }
                            >
                              <SelectionOptionContent
                                option={entry.option}
                                compact={isCompactDensity}
                                densityCompact={isCompactDensity}
                              />
                              {entry.option.statusIndicator ?? (
                                <ComboboxPrimitive.ItemIndicator className="grid h-4 w-4 place-items-center text-primary-300">
                                  <SelectionOptionCheck />
                                </ComboboxPrimitive.ItemIndicator>
                              )}
                            </ComboboxPrimitive.Item>
                            {entry.option.trailingAction ? (
                              <button
                                type="button"
                                disabled={entry.option.trailingAction.disabled}
                                aria-pressed={
                                  entry.option.trailingAction.pressed === undefined
                                    ? undefined
                                    : entry.option.trailingAction.pressed
                                }
                                onClick={(event) => {
                                  event.stopPropagation();
                                  entry.option.trailingAction?.onSelect();
                                }}
                                title={entry.option.trailingAction.label + ' (Alt+Enter)'}
                                aria-keyshortcuts="Alt+Enter"
                                aria-label={entry.option.trailingAction.label}
                                className={cn(
                                  'flex w-7 shrink-0 appearance-none items-center justify-center border-0 border-l border-solid border-white/[0.06] bg-transparent p-0 opacity-0 transition focus:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset group-hover/dropdown-option:opacity-100 disabled:cursor-not-allowed disabled:opacity-30',
                                  entry.option.trailingAction.tone === 'error'
                                    ? 'text-gray-500 hover:bg-red-500/10 hover:text-red-200 focus-visible:ring-red-400/40'
                                    : 'text-gray-500 hover:bg-white/[0.07] hover:text-gray-100 focus-visible:ring-primary-400/40',
                                )}
                              >
                                {entry.option.trailingAction.icon}
                              </button>
                            ) : null}
                          </div>
                        </React.Fragment>
                      )
                    }
                  </ComboboxPrimitive.List>
                  <ComboboxPrimitive.Empty>
                    <span className="block rounded-lg border border-dashed border-white/10 px-3 py-6 text-center text-xs text-gray-500">
                      No matches
                    </span>
                  </ComboboxPrimitive.Empty>
                </ScrollArea>
              </div>
            </ComboboxPrimitive.Popup>
          </ComboboxPrimitive.Positioner>
        </ComboboxPrimitive.Portal>
      </ComboboxPrimitive.Root>
    </div>
  );
}

export const Select = React.forwardRef<HTMLButtonElement, SelectProps>((props, ref) => (
  <SelectionControl {...props} forwardedRef={ref} searchable={false} />
));

export const Combobox = React.forwardRef<HTMLButtonElement, ComboboxProps>((props, ref) => (
  <SelectionControl {...props} forwardedRef={ref} searchable />
));

Select.displayName = 'Select';
Combobox.displayName = 'Combobox';
