import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import {
  Menu,
  MenuCheckboxItem,
  MenuItem,
  MenuItemContent,
  MenuPopup,
  MenuTrigger,
  Tooltip,
} from '../src';

describe('Tooltip', () => {
  it('opens from keyboard focus in a portal and creates a description relationship', async () => {
    const { container } = render(
      <Tooltip content="Save changes" delay={0}>
        <button type="button">Save</button>
      </Tooltip>,
    );
    const trigger = screen.getByRole('button', { name: 'Save' });

    fireEvent.focus(trigger);
    const tooltip = await screen.findByRole('tooltip');
    expect(container).not.toContainElement(tooltip);
    expect(tooltip).toHaveTextContent('Save changes');
    expect(trigger).toHaveAttribute('aria-describedby', tooltip.id);
  });

  it('dismisses with Escape and does not open while disabled', async () => {
    const { rerender } = render(
      <Tooltip content="Keyboard help" delay={0}>
        <button type="button">Help</button>
      </Tooltip>,
    );
    const trigger = screen.getByRole('button', { name: 'Help' });

    fireEvent.focus(trigger);
    await screen.findByRole('tooltip');
    fireEvent.keyDown(trigger, { key: 'Escape' });
    await waitFor(() => expect(screen.queryByRole('tooltip')).toBeNull());

    rerender(
      <Tooltip content="Keyboard help" delay={0} disabled>
        <button type="button">Help</button>
      </Tooltip>,
    );
    fireEvent.blur(trigger);
    fireEvent.focus(trigger);
    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it('keeps generated relationships unique across instances', async () => {
    render(
      <div>
        <Tooltip content="First tip" delay={0}>
          <button type="button">First</button>
        </Tooltip>
        <Tooltip content="Second tip" delay={0}>
          <button type="button">Second</button>
        </Tooltip>
      </div>,
    );

    const first = screen.getByRole('button', { name: 'First' });
    const second = screen.getByRole('button', { name: 'Second' });
    fireEvent.focus(first);
    const firstId = (await screen.findByRole('tooltip')).id;
    fireEvent.blur(first, { relatedTarget: second });
    fireEvent.focus(second);
    const secondTooltip = await screen.findByText('Second tip');
    expect(secondTooltip.id).not.toBe(firstId);
    expect(second).toHaveAttribute('aria-describedby', secondTooltip.id);
  });
});

function MenuHarness() {
  const [pinned, setPinned] = useState(false);
  const onOpen = vi.fn();

  return (
    <Menu modal={false}>
      <MenuTrigger render={<button type="button">Actions</button>} />
      <MenuPopup aria-label="Actions menu">
        <MenuItem onClick={onOpen}>Open</MenuItem>
        <MenuItem disabled>Unavailable</MenuItem>
        <MenuCheckboxItem checked={pinned} closeOnClick={false} onCheckedChange={setPinned}>
          Pin
        </MenuCheckboxItem>
      </MenuPopup>
    </Menu>
  );
}

describe('Menu', () => {
  it('opens in a portal, focuses an item, navigates, and restores trigger focus', async () => {
    const { container } = render(<MenuHarness />);
    const trigger = screen.getByRole('button', { name: 'Actions' });
    trigger.focus();
    fireEvent.click(trigger);

    const menu = await screen.findByRole('menu', { name: 'Actions menu' });
    expect(container).not.toContainElement(menu);
    const openItem = screen.getByRole('menuitem', { name: 'Open' });
    await waitFor(() => expect(openItem).toHaveFocus());
    fireEvent.keyDown(openItem, { key: 'ArrowDown' });
    const disabledItem = screen.getByRole('menuitem', { name: 'Unavailable' });
    expect(disabledItem).toHaveFocus();
    fireEvent.keyDown(disabledItem, { key: 'ArrowDown' });
    expect(screen.getByRole('menuitemcheckbox', { name: 'Pin' })).toHaveFocus();
    fireEvent.keyDown(screen.getByRole('menuitemcheckbox', { name: 'Pin' }), { key: 'Escape' });

    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull());
    expect(trigger).toHaveFocus();
  });

  it('selects ordinary items and keeps checkbox items open', async () => {
    const onSelect = vi.fn();
    render(
      <Menu modal={false}>
        <MenuTrigger render={<button type="button">More</button>} />
        <MenuPopup>
          <MenuItem onClick={onSelect}>Open project</MenuItem>
          <MenuCheckboxItem closeOnClick={false}>Pin action</MenuCheckboxItem>
        </MenuPopup>
      </Menu>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'More' }));
    fireEvent.click(await screen.findByRole('menuitemcheckbox', { name: 'Pin action' }));
    expect(screen.getByRole('menu')).toBeVisible();
    fireEvent.click(screen.getByRole('menuitem', { name: 'Open project' }));

    expect(onSelect).toHaveBeenCalledOnce();
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull());
  });

  it('renders shared rich item content without creating extra interaction targets', async () => {
    render(
      <Menu>
        <MenuTrigger render={<button type="button">Bindings</button>} />
        <MenuPopup>
          <MenuItem>
            <MenuItemContent
              icon={<span data-testid="binding-icon">I</span>}
              label="WebDAV"
              description="Generic, Nextcloud, or ownCloud"
              trailing="Offline"
            />
          </MenuItem>
        </MenuPopup>
      </Menu>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Bindings' }));
    const item = await screen.findByRole('menuitem', { name: /WebDAV/ });
    expect(item).toHaveTextContent('Generic, Nextcloud, or ownCloud');
    expect(item).toHaveTextContent('Offline');
    expect(screen.getByTestId('binding-icon').parentElement).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getAllByRole('menuitem')).toHaveLength(1);
  });

  it('dismisses on an outside pointer interaction', async () => {
    render(<MenuHarness />);
    fireEvent.click(screen.getByRole('button', { name: 'Actions' }));
    await screen.findByRole('menu');

    fireEvent.mouseDown(document.body, { button: 0 });
    fireEvent.mouseUp(document.body, { button: 0 });
    fireEvent.click(document.body, { button: 0 });
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull());
  });
});
