import { useState, type ReactNode } from 'react';
import { cn } from './cn';
import { Combobox } from './SelectionControl';
import { Menu, MenuPopup, MenuSeparator, MenuTrigger } from './Menu';
import { MenuSelectionItem } from './SelectionMenuItem';
import { ScrollArea } from './ScrollArea';
import * as Icons from '@bb-studio/icons';

export interface InlineOption<T extends string | number> {
  value: T;
  label: string;
  icon?: ReactNode;
  group?: string;
  disabled?: boolean;
  /** Installation/runtime availability, independent of selected-state styling. */
  availability?: 'missing' | 'incompatible';
  description?: string;
  /** Metadata shown beneath an option label, not in the compact trigger. */
  badges?: readonly string[];
  /** Additional searchable metadata that is not shown in the compact trigger. */
  searchText?: string;
}

export interface InlineOptionMenuProps<T extends string | number> {
  label: string;
  value: T;
  options: readonly InlineOption<T>[];
  onChange: (value: T) => void;
  placeholder?: string;
  icon?: ReactNode;
  disabled?: boolean;
  displayLabel?: string;
  popupClassName?: string;
  actionLabel?: string;
  ariaLabel?: string;
  title?: string;
  ariaInvalid?: boolean;
  ariaErrorMessage?: string;
  searchable?: boolean;
  /** Opt-in compact recessed property chip; other inspector selectors stay unchanged. */
  compact?: boolean;
  /** Show option detail under labels instead of only in a tooltip. */
  showDescriptions?: boolean;
  /** Open even with one choice when the menu also contains useful detail or actions. */
  alwaysShowMenu?: boolean;
}

/** Compact inspector selector; searchable choices use the shared combobox. */
export function InlineOptionMenu<T extends string | number>({
  label,
  value,
  options,
  onChange,
  placeholder = 'Select...',
  icon,
  disabled = false,
  displayLabel,
  popupClassName,
  actionLabel = 'Choose option',
  ariaLabel,
  title,
  ariaInvalid,
  ariaErrorMessage,
  searchable = false,
  compact = false,
  showDescriptions = false,
  alwaysShowMenu = false,
}: InlineOptionMenuProps<T>) {
  const [isOpen, setIsOpen] = useState(false);
  const selected = options.find((option) => option.value === value);
  const selectedLabel = displayLabel ?? selected?.label ?? placeholder;
  const selectedIcon = icon ?? selected?.icon;
  const selectedWarning =
    selected?.availability === 'missing' || selected?.availability === 'incompatible';
  const SelectedStatusIcon = selectedWarning ? Icons.ExclamationTriangle : Icons.Check;
  const canOpen =
    !disabled &&
    (alwaysShowMenu || options.some((option) => !option.disabled && option.value !== value));

  const content = (
    <>
      {selectedIcon ? (
        <span className="h-3 w-3 shrink-0 text-primary-200/75" aria-hidden="true">
          {selectedIcon}
        </span>
      ) : null}
      <span className="min-w-0 truncate">{selectedLabel}</span>
      {selected || canOpen ? (
        <span aria-hidden="true" className="relative h-3 w-3 shrink-0">
          {selected ? (
            <SelectedStatusIcon
              className={cn(
                'absolute inset-0 h-3 w-3 transition-[opacity,transform] duration-150 ease-out motion-reduce:transition-none',
                selectedWarning ? 'text-amber-300' : 'text-emerald-200/80',
                isOpen
                  ? 'scale-90 opacity-0'
                  : 'scale-100 opacity-100 group-hover/source:scale-90 group-hover/source:opacity-0 group-focus-visible/source:scale-90 group-focus-visible/source:opacity-0',
              )}
            />
          ) : null}
          <Icons.ChevronDown
            className={cn(
              'absolute inset-0 h-3 w-3 text-gray-300 transition-[opacity,transform] duration-150 ease-out motion-reduce:transition-none',
              isOpen
                ? 'scale-100 opacity-100'
                : 'scale-90 opacity-0 group-hover/source:scale-100 group-hover/source:opacity-100 group-focus-visible/source:scale-100 group-focus-visible/source:opacity-100',
            )}
          />
        </span>
      ) : null}
    </>
  );

  return (
    <>
      {canOpen && searchable && options.length > 1 ? (
        <Combobox
          value={value}
          items={options.map((option) => ({
            value: option.value,
            label: option.label,
            icon: option.icon,
            disabled: option.disabled,
            section: option.group,
            secondaryLabel: showDescriptions ? option.description : undefined,
            badges: option.badges ? [...option.badges] : undefined,
            searchText: [option.description, option.searchText].filter(Boolean).join(' '),
            statusIndicator: option.availability ? (
              <Icons.ExclamationTriangle
                className="h-3 w-3 shrink-0 text-amber-300"
                aria-hidden="true"
              />
            ) : undefined,
          }))}
          onValueChange={(next) => {
            const option = options.find((item) => item.value === next);
            if (option) onChange(option.value);
          }}
          open={isOpen}
          onOpenChange={setIsOpen}
          layout="inline"
          triggerContent={content}
          containerClassName="contents"
          className={cn(
            'bb-inline-option-select__value appearance-none border-0 bg-transparent font-sans',
            compact && 'bb-inline-property-value',
          )}
          popupClassName={cn('min-w-44 max-w-64', popupClassName)}
          searchPlaceholder={`Search ${label}...`}
          aria-label={`${ariaLabel ?? label}: ${selectedLabel}. ${actionLabel}`}
          title={title}
          aria-invalid={ariaInvalid || undefined}
          aria-errormessage={ariaInvalid ? ariaErrorMessage : undefined}
        />
      ) : canOpen ? (
        <Menu modal={false} open={isOpen} onOpenChange={setIsOpen}>
          <MenuTrigger
            type="button"
            aria-label={`${ariaLabel ?? label}: ${selectedLabel}. ${actionLabel}`}
            title={title}
            aria-invalid={ariaInvalid || undefined}
            aria-errormessage={ariaInvalid ? ariaErrorMessage : undefined}
            className={cn(
              'bb-inline-option-select__value group/source appearance-none border-0 bg-transparent font-sans flex min-w-0 max-w-full items-center gap-1.5 rounded px-1.5 py-1 text-[11px] text-gray-200 transition-colors hover:bg-white/[0.055] hover:text-white focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary-300/40 data-[popup-open]:bg-white/[0.055]',
              compact && 'bb-inline-property-value',
            )}
          >
            {content}
          </MenuTrigger>
          <MenuPopup
            align="end"
            sideOffset={4}
            className={cn(
              'flex max-h-[min(20rem,calc(100dvh-6rem))] min-w-44 max-w-64 flex-col overflow-hidden rounded-lg p-1 ring-0',
              popupClassName,
            )}
          >
            <ScrollArea
              fill
              axis="y"
              viewportClassName="overscroll-contain pr-1"
              scrollbarCrossAxisInset={1}
            >
              {options.map((option, index) => (
                <div key={option.value}>
                  {option.group && (index === 0 || options[index - 1]?.group !== option.group) ? (
                    <>
                      {index > 0 ? <MenuSeparator /> : null}
                      <div className="px-2 pb-1 pt-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-gray-500">
                        {option.group}
                      </div>
                    </>
                  ) : null}
                  <MenuSelectionItem
                    disabled={option.disabled}
                    selected={option.value === value}
                    selectedIndicator={
                      option.availability ? (
                        <Icons.ExclamationTriangle
                          className="h-3 w-3 shrink-0 text-amber-300"
                          aria-hidden="true"
                        />
                      ) : undefined
                    }
                    onClick={() => onChange(option.value)}
                    className="gap-2 rounded-md px-2 py-1.5 text-[11px]"
                  >
                    {option.icon ? (
                      <span className="h-3 w-3 shrink-0 text-gray-400" aria-hidden="true">
                        {option.icon}
                      </span>
                    ) : null}
                    <span className="min-w-0 flex-1" title={option.description}>
                      <span className="block truncate">{option.label}</span>
                      {showDescriptions && option.description ? (
                        <span className="block truncate text-[9px] text-gray-500">
                          {option.description}
                        </span>
                      ) : null}
                      {option.badges?.length ? (
                        <span className="mt-1 flex flex-wrap gap-1">
                          {option.badges.map((badge) => (
                            <span
                              key={badge}
                              className="rounded bg-white/[0.07] px-1 py-0.5 text-[9px] leading-none text-gray-400"
                            >
                              {badge}
                            </span>
                          ))}
                        </span>
                      ) : null}
                    </span>
                    {option.availability && option.value !== value ? (
                      <Icons.ExclamationTriangle
                        className="h-3 w-3 shrink-0 text-amber-300"
                        aria-hidden="true"
                      />
                    ) : null}
                  </MenuSelectionItem>
                </div>
              ))}
            </ScrollArea>
          </MenuPopup>
        </Menu>
      ) : (
        <span
          className={cn(
            'bb-inline-option-select__value flex cursor-default min-w-0 max-w-full items-center gap-1.5 px-1.5 py-1 text-[11px]',
            compact && 'bb-inline-property-value',
            selected ? 'text-gray-200' : 'text-gray-500',
          )}
        >
          {content}
        </span>
      )}
    </>
  );
}
