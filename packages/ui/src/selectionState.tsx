import { Check } from '@bb-studio/icons';

/** Shared selected and highlighted states for compact option rows across UI controls. */
export const getSelectionOptionStateClasses = (selected: boolean, highlighted: boolean): string =>
  selected
    ? highlighted
      ? 'bb-soft-surface-elevation bg-primary-500/20 text-primary-50'
      : 'bb-soft-surface-elevation bg-primary-500/15 text-primary-50 hover:bg-primary-500/20'
    : highlighted
      ? 'bg-white/[0.09] text-gray-100'
      : 'text-gray-300 hover:bg-white/[0.07]';

/** Small, soft emerald check for single-value option lists and menus. */
export function SelectionOptionCheck() {
  return <Check aria-hidden="true" className="h-3 w-3 shrink-0 text-emerald-200/80" />;
}
