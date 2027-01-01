/** Shared text and native number geometry, separate from their surface styles. */
export type InputSize = 'sm' | 'md';

export function getInputGeometryClass(size: InputSize, compact: boolean): string {
  if (size === 'sm') return 'min-h-7 px-2 py-1 text-[11px]';
  return compact ? 'min-h-8 px-2 py-1.5 text-[11px]' : 'min-h-8 px-2.5 py-1.5 text-xs';
}
