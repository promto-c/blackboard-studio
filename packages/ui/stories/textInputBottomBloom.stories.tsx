import { useState } from 'react';
import type { Story, StoryDefault } from '@ladle/react';
import { TextInput } from '../src';

export default { title: 'Controls / TextInput — Bottom Ambient Bloom' } satisfies StoryDefault;

/** Inspect the same shared TextInput in default, compact, and toolbar densities. */
export const SharedRecessedInput: Story = () => {
  const [search, setSearch] = useState('hero_comp');
  const [property, setProperty] = useState('1001');

  return (
    <div className="max-w-2xl space-y-5 rounded-xl bg-[#1b1d21] p-5 text-gray-200">
      <p className="text-xs text-gray-400">
        Before focus, hover traces a faint neutral highlight along the input edge without an outer
        halo. Move around the top, bottom and side edges to preview cursor-following light. The
        existing focused rim and 76% / 8% bottom bloom are preserved.
      </p>
      <label className="block space-y-1.5 text-xs">
        <span>Library search — toolbar (28px)</span>
        <TextInput
          type="search"
          size="sm"
          aria-label="Library search"
          value={search}
          onValueChange={setSearch}
          placeholder="Search all assets…"
        />
      </label>
      <label className="block space-y-1.5 text-xs">
        <span>Composite property — compact (32px), right-aligned</span>
        <TextInput
          compact
          aria-label="Composite property"
          value={property}
          onValueChange={setProperty}
          className="text-right"
        />
      </label>
      <label className="block space-y-1.5 text-xs">
        <span>Default (32px)</span>
        <TextInput aria-label="Default text input" placeholder="Enter a name…" />
      </label>
      <label className="block space-y-1.5 text-xs">
        <span>Invalid — retains its semantic warning edge</span>
        <TextInput
          aria-label="Invalid text input"
          aria-invalid="true"
          defaultValue="Invalid name"
        />
      </label>
      <label className="block space-y-1.5 text-xs">
        <span>Disabled</span>
        <TextInput aria-label="Disabled text input" disabled defaultValue="Locked" />
      </label>
    </div>
  );
};
