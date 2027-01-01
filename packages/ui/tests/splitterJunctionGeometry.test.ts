import { describe, expect, it } from 'vitest';
import {
  resolveSplitterJunctionTopology,
  type SplitterJunctionRail,
} from '../src/splitterJunctionGeometry';

const vertical = (start: number, end: number, x = 100): SplitterJunctionRail => ({
  orientation: 'vertical',
  bounds: { left: x - 8, right: x + 8, top: start, bottom: end },
});
const horizontal = (start: number, end: number, y = 100): SplitterJunctionRail => ({
  orientation: 'horizontal',
  bounds: { left: start, right: end, top: y - 8, bottom: y + 8 },
});

describe('resolveSplitterJunctionTopology', () => {
  it.each([
    ['up', [vertical(0, 96), horizontal(0, 200)]],
    ['down', [vertical(104, 200), horizontal(0, 200)]],
    ['left', [vertical(0, 200), horizontal(0, 96)]],
    ['right', [vertical(0, 200), horizontal(104, 200)]],
    ['cross', [vertical(0, 200), horizontal(0, 200)]],
  ] as const)('detects %s from neighboring divider bounds', (topology, rails) => {
    expect(resolveSplitterJunctionTopology(100, 100, rails)).toBe(topology);
  });

  it('recognizes four-way intersections made from multiple independent rail segments', () => {
    expect(
      resolveSplitterJunctionTopology(100, 100, [
        vertical(0, 96),
        vertical(104, 200),
        horizontal(0, 96),
        horizontal(104, 200),
      ]),
    ).toBe('cross');
  });

  it('ignores unrelated rails and tolerates gutters around the junction', () => {
    expect(
      resolveSplitterJunctionTopology(100, 100, [
        vertical(0, 96, 103),
        horizontal(0, 200, 104),
        vertical(0, 200, 200),
        horizontal(0, 200, 250),
      ]),
    ).toBe('up');
  });

  it('falls back safely to the cross when the layout is not yet measurable', () => {
    expect(resolveSplitterJunctionTopology(100, 100, [])).toBe('cross');
    expect(resolveSplitterJunctionTopology(100, 100, [vertical(0, 200)])).toBe('cross');
    expect(resolveSplitterJunctionTopology(100, 100, [horizontal(0, 200)])).toBe('cross');
  });
});
