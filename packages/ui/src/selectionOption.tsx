import React from 'react';
import { Badge } from './Badge';
import { cn } from './cn';
import { getSelectionOptionStateClasses } from './selectionState';
import type { SelectOption } from './selectionTypes';

export const SELECTION_SECTION_LABEL_CLASS =
  'px-3 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-gray-500';

export const optionNodeToText = (node: React.ReactNode): string => {
  if (typeof node === 'string' || typeof node === 'number') {
    return String(node);
  }

  if (Array.isArray(node)) {
    return node.map(optionNodeToText).join(' ');
  }

  if (
    React.isValidElement<{ children?: React.ReactNode; 'aria-hidden'?: boolean | string }>(node)
  ) {
    if (node.props['aria-hidden'] === true || node.props['aria-hidden'] === 'true') return '';
    if (typeof node.type === 'string' || node.type === React.Fragment) {
      return optionNodeToText(node.props.children);
    }
  }

  return '';
};

export const getOptionSearchText = (option: SelectOption): string =>
  [
    option.searchText,
    option.section,
    String(option.value),
    optionNodeToText(option.label),
    optionNodeToText(option.secondaryLabel),
    ...(option.badges ?? []).map(optionNodeToText),
  ]
    .join(' ')
    .toLowerCase();

interface SelectionOptionContentProps {
  option: SelectOption;
  compact?: boolean;
  densityCompact?: boolean;
  showBadges?: boolean;
}

export function SelectionOptionContent({
  option,
  compact = false,
  densityCompact = false,
  showBadges = true,
}: SelectionOptionContentProps) {
  const hasBadges = showBadges && Boolean(option.badges && option.badges.length > 0);
  const shouldShowDetails = option.secondaryLabel || hasBadges;

  return (
    <div
      className={cn(
        'min-w-0 max-w-full flex-1 overflow-hidden',
        option.icon && 'flex items-center gap-2',
      )}
    >
      {option.icon ? <span className="shrink-0">{option.icon}</span> : null}
      <div className="min-w-0 max-w-full flex-1 overflow-hidden">
        <div className="block min-w-0 max-w-full overflow-hidden text-ellipsis whitespace-nowrap text-left leading-4 font-normal text-gray-100">
          {option.label}
        </div>

        {shouldShowDetails ? (
          <div
            className={cn(
              'flex min-w-0 max-w-full flex-col items-start gap-1 overflow-hidden',
              compact || densityCompact ? 'text-[9px] leading-3' : 'text-xs',
              densityCompact ? 'mt-0.5 text-gray-500' : 'mt-1 text-gray-400',
            )}
          >
            {option.secondaryLabel ? (
              <div className="min-w-0 max-w-full overflow-hidden text-ellipsis whitespace-nowrap">
                {option.secondaryLabel}
              </div>
            ) : null}

            {hasBadges ? (
              <div className="flex min-w-0 max-w-full flex-wrap items-center gap-1 overflow-hidden">
                {(option.badges ?? []).map((badge, index) => (
                  <React.Fragment key={`${String(option.value)}-badge-${index}`}>
                    <Badge size="sm" tone="accent" shrink truncate className="max-w-[7rem]">
                      {badge}
                    </Badge>
                  </React.Fragment>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}

export const getSelectionOptionClasses = (
  selected: boolean,
  highlighted: boolean,
  compact: boolean,
): string =>
  cn(
    'grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_auto] items-center overflow-hidden rounded-lg border-0 text-left transition-colors duration-150 focus:outline-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-45',
    compact ? 'gap-2 px-2 py-1.5 text-[11px]' : 'gap-3 px-3 py-2 text-sm',
    getSelectionOptionStateClasses(selected, highlighted),
  );

export const shouldShowSection = (items: readonly SelectOption[], index: number): boolean => {
  const section = items[index]?.section;
  if (!section) return false;
  return index === 0 || items[index - 1]?.section !== section;
};
