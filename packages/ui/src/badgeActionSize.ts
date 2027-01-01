/** Geometry shared by standalone BadgeButton and joined ActionGroup actions. */
export type BadgeActionSize = 'sm' | 'md' | 'lg';

export const BADGE_ACTION_SIZE_CLASSES: Record<
  BadgeActionSize,
  { geometry: string; padding: string }
> = {
  sm: { geometry: 'h-5 text-[10px]', padding: 'px-2' },
  md: { geometry: 'h-6 text-[10px]', padding: 'px-2' },
  lg: { geometry: 'h-7 text-[11px]', padding: 'px-2.5' },
};
