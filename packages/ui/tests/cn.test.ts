import { describe, expect, it } from 'vitest';
import { cn } from '../src';

describe('cn', () => {
  it('keeps non-conflicting and conditional classes', () => {
    expect(cn('flex items-center', false, undefined, 'gap-2')).toBe('flex items-center gap-2');
  });

  it('lets later Tailwind utilities override earlier component defaults', () => {
    expect(cn('max-w-xl bg-gray-900 p-5', 'max-w-5xl bg-transparent p-0')).toBe(
      'max-w-5xl bg-transparent p-0',
    );
  });
});
