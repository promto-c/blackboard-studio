import type { Story, StoryDefault } from '@ladle/react';
import { OverlaySurface } from '../src';

export default { title: 'Feedback / Media overlays' } satisfies StoryDefault;

/** Preview only: media and timeline features own positioning and timing. */
export const Variants: Story = () => (
  <div className="grid max-w-xl gap-3 text-xs">
    <div className="relative h-28 overflow-hidden rounded-lg bg-gradient-to-br from-slate-600 via-slate-700 to-slate-900">
      <OverlaySurface variant="hud" className="absolute left-3 top-3">
        Cross Dissolve · 45%
      </OverlaySurface>
      <OverlaySurface
        variant="hud"
        className="absolute bottom-3 right-3 font-mono text-[10px] tabular-nums"
      >
        1042
      </OverlaySurface>
    </div>
    <div className="relative flex h-28 items-end justify-center overflow-hidden rounded-lg bg-gradient-to-br from-slate-700 to-slate-950 pb-4">
      <OverlaySurface variant="caption" className="max-w-[85%] text-center">
        The footage is ready for review.
      </OverlaySurface>
    </div>
    <div className="flex flex-wrap gap-3 rounded-lg bg-gray-900 p-3">
      <OverlaySurface variant="feedback" tone="warning">
        Using fallback rendering
      </OverlaySurface>
      <OverlaySurface variant="feedback" tone="error" role="alert">
        Frame could not be decoded.
      </OverlaySurface>
      <OverlaySurface variant="hud" className="font-mono text-[9px] text-primary-100">
        + Key · F1042
      </OverlaySurface>
    </div>
  </div>
);
