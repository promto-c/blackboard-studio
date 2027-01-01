import type { Story, StoryDefault } from '@ladle/react';
import { ChoiceSurface } from '../src';

export default { title: 'Actions / Choice surface' } satisfies StoryDefault;

/** Import actions use one borderless surface but do not imply persistent selection. */
export const ImportChoices: Story = () => (
  <div className="grid max-w-xl gap-3 bg-gray-950 p-4 text-gray-100">
    <div className="grid gap-3 sm:grid-cols-2">
      <ChoiceSurface className="p-4">
        <div className="text-sm font-semibold">Reference Import</div>
        <p className="mt-1 text-xs text-gray-400">Keep files at their original location.</p>
      </ChoiceSurface>
      <ChoiceSurface className="p-4">
        <div className="text-sm font-semibold">Copy Into Project</div>
        <p className="mt-1 text-xs text-gray-400">Store files inside the project.</p>
      </ChoiceSurface>
    </div>
    <ChoiceSurface recommended className="p-3">
      <div className="text-xs font-semibold">Image Set</div>
      <div className="mt-1 text-[11px] text-gray-400">Recommended for independent stills.</div>
    </ChoiceSurface>
    <ChoiceSurface disabled className="p-3 text-xs">
      Reference import unavailable
    </ChoiceSurface>
  </div>
);
