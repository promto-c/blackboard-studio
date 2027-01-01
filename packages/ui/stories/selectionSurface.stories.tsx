import type { Story, StoryDefault } from '@ladle/react';
import { SelectionCheck, SelectionRow, SelectionSurface } from '../src';

export default { title: 'Selection / Borderless surfaces' } satisfies StoryDefault;

export const VersionsAndVariants: Story = () => (
  <div className="grid max-w-xl gap-4 bg-gray-950 p-4 text-gray-100">
    <div className="space-y-2">
      <p className="text-xs font-semibold text-gray-400">Version rows</p>
      <SelectionRow selected className="gap-3 px-3 py-2.5">
        <span className="flex-1 text-xs">plate_v002.exr</span>
        <span className="text-[10px] text-gray-500">1920 × 1080</span>
      </SelectionRow>
      <SelectionRow selected={false} className="gap-3 px-3 py-2.5">
        <span className="flex-1 text-xs">plate_v003.exr</span>
        <span className="rounded bg-primary-500/15 px-1.5 py-0.5 text-[10px] text-primary-100">
          Active
        </span>
      </SelectionRow>
    </div>
    <div className="space-y-2">
      <p className="text-xs font-semibold text-gray-400">Compound model variants</p>
      <SelectionSurface selected className="flex items-center gap-3 px-3 py-2.5">
        <span className="flex-1 text-xs">FP16 · 2.1 GB</span>
        <SelectionCheck selected />
        <button
          type="button"
          className="rounded bg-emerald-400/10 px-2 py-1 text-xs text-emerald-300"
        >
          Installed
        </button>
      </SelectionSurface>
      <SelectionSurface className="flex items-center gap-3 px-3 py-2.5">
        <span className="flex-1 text-xs">INT8 · 1.2 GB</span>
        <button type="button" className="rounded bg-white/[0.08] px-2 py-1 text-xs">
          Install
        </button>
      </SelectionSurface>
    </div>
  </div>
);
