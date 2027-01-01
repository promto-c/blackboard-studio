import { describe, expect, it } from 'vitest';
import { clampNumber, clampUnit } from '../src/numeric';

describe('UI numeric helpers', () => {
  it('preserves clamp behavior for UI bounds', () => {
    expect(clampNumber(-1, 0, 100)).toBe(0);
    expect(clampNumber(50, 0, 100)).toBe(50);
    expect(clampNumber(101, 0, 100)).toBe(100);
    expect(clampNumber(50, 100, 0)).toBe(0);
  });

  it('clamps unit values', () => {
    expect(clampUnit(-1)).toBe(0);
    expect(clampUnit(0.25)).toBe(0.25);
    expect(clampUnit(2)).toBe(1);
  });
});
