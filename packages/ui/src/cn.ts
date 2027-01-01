import { twMerge } from 'tailwind-merge';

/**
 * Composes Tailwind class values while resolving conflicting utilities in favor of later inputs.
 * Use this at reusable component boundaries whenever base classes are combined with conditional or
 * caller-provided classes.
 */
export function cn(...classNames: Parameters<typeof twMerge>): string {
  return twMerge(...classNames);
}
