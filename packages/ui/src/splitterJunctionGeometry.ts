import type { SplitterJunctionTopology } from './splitterGrip';

export interface SplitterJunctionRail {
  orientation: 'horizontal' | 'vertical';
  bounds: Pick<DOMRect, 'left' | 'right' | 'top' | 'bottom'>;
}

// The normal Splitter's invisible hit area is 16px wide. Allow its center
// to land slightly beyond the actual visual line when panels have gutters.
const AXIS_TOLERANCE_PX = 10;
const BRANCH_DISTANCE_PX = 11;

/**
 * Identify which divider branches continue beyond a junction.
 *
 * This uses actual rail bounds rather than workspace names or panel order:
 * three-way junctions have one missing branch; a full crossing has none.
 * Ambiguous/partial measurements fall back to the established cross glyph.
 */
export function resolveSplitterJunctionTopology(
  x: number,
  y: number,
  rails: readonly SplitterJunctionRail[],
): SplitterJunctionTopology {
  let up = false;
  let down = false;
  let left = false;
  let right = false;

  for (const { orientation, bounds } of rails) {
    if (orientation === 'vertical') {
      const centerX = (bounds.left + bounds.right) / 2;
      if (Math.abs(centerX - x) > AXIS_TOLERANCE_PX) continue;
      if (bounds.top > y + AXIS_TOLERANCE_PX || bounds.bottom < y - AXIS_TOLERANCE_PX) {
        continue;
      }
      up ||= bounds.top <= y - BRANCH_DISTANCE_PX;
      down ||= bounds.bottom >= y + BRANCH_DISTANCE_PX;
    } else {
      const centerY = (bounds.top + bounds.bottom) / 2;
      if (Math.abs(centerY - y) > AXIS_TOLERANCE_PX) continue;
      if (bounds.left > x + AXIS_TOLERANCE_PX || bounds.right < x - AXIS_TOLERANCE_PX) {
        continue;
      }
      left ||= bounds.left <= x - BRANCH_DISTANCE_PX;
      right ||= bounds.right >= x + BRANCH_DISTANCE_PX;
    }
  }

  if (left && right && up !== down) return up ? 'up' : 'down';
  if (up && down && left !== right) return left ? 'left' : 'right';
  return 'cross';
}

/**
 * Read only the Splitters belonging to the same workspace as this junction.
 *
 * Workspace layouts may differ in DOM nesting. Use the shared Splitter
 * separator’s data-orientation and measured bounds.
 */
export function measureSplitterJunction(target: HTMLElement): {
  topology: SplitterJunctionTopology;
  rails: HTMLElement[];
} {
  const rect = target.getBoundingClientRect();
  const root =
    target.closest('[data-workspace-shell], [data-editorial-workspace]') ??
    target.ownerDocument.body;
  const rails = Array.from(
    root.querySelectorAll<HTMLElement>('[role="separator"][data-orientation]'),
  ).filter((rail) => !rail.hasAttribute('data-disabled'));
  const topology = resolveSplitterJunctionTopology(
    rect.left + rect.width / 2,
    rect.top + rect.height / 2,
    rails.flatMap((rail): SplitterJunctionRail[] => {
      const orientation = rail.dataset.orientation;
      if (orientation !== 'vertical' && orientation !== 'horizontal') return [];
      const bounds = rail.getBoundingClientRect();
      if (bounds.width <= 0 || bounds.height <= 0) return [];
      return [{ orientation, bounds }];
    }),
  );
  return { topology, rails };
}
