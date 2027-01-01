export const clampNumber = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

export const clampUnit = (value: number): number => clampNumber(value, 0, 1);
