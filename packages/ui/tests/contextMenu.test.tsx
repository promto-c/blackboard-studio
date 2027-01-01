import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import {
  ContextMenu,
  ContextMenuGroup,
  ContextMenuGroupLabel,
  ContextMenuItem,
  ContextMenuPopup,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from '../src';

function ContextMenuHarness({ onCopy = () => {} }: { onCopy?: () => void }) {
  return (
    <ContextMenu>
      <ContextMenuTrigger render={<button type="button">Asset thumbnail</button>} />
      <ContextMenuPopup>
        <ContextMenuGroup>
          <ContextMenuGroupLabel>Asset actions</ContextMenuGroupLabel>
          <ContextMenuItem onClick={onCopy}>Copy image</ContextMenuItem>
          <ContextMenuSeparator />
          <ContextMenuItem tone="error">Delete asset</ContextMenuItem>
        </ContextMenuGroup>
      </ContextMenuPopup>
    </ContextMenu>
  );
}

describe('ContextMenu', () => {
  it('opens from a context-menu gesture and invokes an action', async () => {
    const onCopy = vi.fn();
    render(<ContextMenuHarness onCopy={onCopy} />);

    fireEvent.contextMenu(screen.getByRole('button', { name: 'Asset thumbnail' }), {
      clientX: 24,
      clientY: 32,
    });

    const copyItem = await screen.findByText('Copy image');
    expect(screen.getByText('Asset actions')).toBeVisible();
    fireEvent.click(copyItem);

    expect(onCopy).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByText('Copy image')).toBeNull());
  });

  it('closes with Escape', async () => {
    render(<ContextMenuHarness />);

    fireEvent.contextMenu(screen.getByRole('button', { name: 'Asset thumbnail' }));
    const copyItem = await screen.findByText('Copy image');
    fireEvent.keyDown(copyItem, { key: 'Escape' });

    await waitFor(() => expect(screen.queryByText('Copy image')).toBeNull());
  });
});
