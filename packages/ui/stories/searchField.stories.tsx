import { useState } from 'react';
import type { Story, StoryDefault } from '@ladle/react';
import { SearchField } from '../src';

export default { title: 'Controls / SearchField' } satisfies StoryDefault;

export const SearchInputStates: Story = () => {
  const [query, setQuery] = useState('blur');

  return (
    <div className="max-w-sm space-y-4 rounded-xl bg-[#1b1d21] p-5 text-gray-200">
      <label className="block space-y-1.5 text-xs">
        <span>Controlled search · compact</span>
        <SearchField
          value={query}
          onValueChange={setQuery}
          aria-label="Search effects"
          placeholder="Search effects"
        />
      </label>
      <label className="block space-y-1.5 text-xs">
        <span>Uncontrolled search · toolbar</span>
        <SearchField
          defaultValue="EXR"
          size="sm"
          aria-label="Search assets"
          placeholder="Search assets"
        />
      </label>
      <label className="block space-y-1.5 text-xs">
        <span>Read-only</span>
        <SearchField defaultValue="Locked" readOnly aria-label="Read-only search" />
      </label>
    </div>
  );
};
