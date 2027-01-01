import type { Story, StoryDefault } from '@ladle/react';
import {
  ContextMenu,
  ContextMenuGroup,
  ContextMenuGroupLabel,
  ContextMenuItem,
  ContextMenuPopup,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from '../src';

export default {
  title: 'Current API / Context Menu',
} satisfies StoryDefault;

export const AssetActions: Story = () => (
  <ContextMenu>
    <ContextMenuTrigger
      render={
        <button
          type="button"
          className="flex h-36 w-52 items-center justify-center rounded-xl border border-white/10 bg-gray-900 text-sm text-gray-300 transition hover:border-white/20 hover:bg-gray-800"
        >
          Right-click asset
        </button>
      }
    />
    <ContextMenuPopup>
      <ContextMenuGroup>
        <ContextMenuGroupLabel>Generated image</ContextMenuGroupLabel>
        <ContextMenuItem>Save a copy…</ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem>Copy image</ContextMenuItem>
        <ContextMenuItem>Copy prompt</ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem tone="error">Delete asset</ContextMenuItem>
      </ContextMenuGroup>
    </ContextMenuPopup>
  </ContextMenu>
);
