import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { StrictMode, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Popover } from '../src';

interface PopoverHarnessProps {
  disableClickOutside?: boolean;
  initialFocus?: false;
  label?: string;
}

function PopoverHarness({
  disableClickOutside = false,
  initialFocus,
  label = 'Open menu',
}: PopoverHarnessProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Popover
      trigger={<button type="button">{label}</button>}
      open={isOpen}
      onOpenChange={setIsOpen}
      disableClickOutside={disableClickOutside}
      initialFocus={initialFocus}
    >
      {(close) => (
        <div>
          <button type="button" onClick={close}>
            Close menu
          </button>
        </div>
      )}
    </Popover>
  );
}

describe('Popover', () => {
  it.each(['controlled', 'uncontrolled', 'default-open', 'strict-mode'] as const)(
    'tracks cursor lighting on the first show and after remounting (%s)',
    async (mode) => {
      const popover =
        mode === 'controlled' ? (
          <PopoverHarness />
        ) : (
          <Popover
            trigger={<button type="button">Open menu</button>}
            defaultOpen={mode === 'default-open'}
          >
            {(close) => (
              <button type="button" onClick={close}>
                Close menu
              </button>
            )}
          </Popover>
        );
      render(mode === 'strict-mode' ? <StrictMode>{popover}</StrictMode> : popover);
      const trigger = screen.getByRole('button', { name: 'Open menu' });

      if (mode !== 'default-open') fireEvent.click(trigger);

      for (let show = 0; show < 2; show += 1) {
        const dialog = await screen.findByRole('dialog');
        const content = screen.getByRole('button', { name: 'Close menu' });
        const rectSpy = vi
          .spyOn(dialog, 'getBoundingClientRect')
          .mockReturnValue(new DOMRect(40, 60, 200, 160));

        // Hovering nested controls must light the popup, including at the entry point.
        fireEvent.mouseEnter(content, { clientX: 70, clientY: 90 });
        expect(dialog.style.getPropertyValue('--glow-opacity')).toBe('1');
        expect(dialog.style.getPropertyValue('--glow-scale')).toBe('1');
        expect(dialog.style.getPropertyValue('--glow-x')).toBe('30px');
        expect(dialog.style.getPropertyValue('--glow-y')).toBe('30px');

        fireEvent.mouseMove(content, { clientX: 150, clientY: 180 });
        expect(dialog.style.getPropertyValue('--glow-x')).toBe('110px');
        expect(dialog.style.getPropertyValue('--glow-y')).toBe('120px');

        fireEvent.mouseLeave(dialog, { relatedTarget: trigger });
        expect(dialog.style.getPropertyValue('--glow-opacity')).toBe('0');
        expect(dialog.style.getPropertyValue('--glow-scale')).toBe('0');

        // Movement also activates lighting if no entry event was delivered.
        fireEvent.mouseMove(content, { clientX: 90, clientY: 100 });
        expect(dialog.style.getPropertyValue('--glow-opacity')).toBe('1');
        expect(dialog.style.getPropertyValue('--glow-scale')).toBe('1');

        rectSpy.mockRestore();
        fireEvent.click(content);
        await waitFor(() => expect(dialog).not.toBeInTheDocument());
        if (show === 0) fireEvent.click(trigger);
      }
    },
  );

  it('opens in a portal and moves focus into its content', async () => {
    render(<PopoverHarness />);

    fireEvent.click(screen.getByRole('button', { name: 'Open menu' }));

    const closeButton = await screen.findByRole('button', { name: 'Close menu' });
    expect(document.body).toContainElement(closeButton);
    await waitFor(() => expect(closeButton).toHaveFocus());
  });

  it('can open without moving focus into its content', async () => {
    render(<PopoverHarness initialFocus={false} />);
    const trigger = screen.getByRole('button', { name: 'Open menu' });

    trigger.focus();
    fireEvent.click(trigger);

    const closeButton = await screen.findByRole('button', { name: 'Close menu' });
    expect(closeButton).not.toHaveFocus();
    expect(trigger).toHaveFocus();
  });

  it('closes with Escape and restores focus to a focusable trigger descendant', async () => {
    render(<PopoverHarness />);
    const trigger = screen.getByRole('button', { name: 'Open menu' });

    fireEvent.click(trigger);
    const closeButton = await screen.findByRole('button', { name: 'Close menu' });
    await waitFor(() => expect(closeButton).toHaveFocus());
    fireEvent.keyDown(closeButton, { key: 'Escape' });

    await waitFor(() => expect(screen.queryByRole('button', { name: 'Close menu' })).toBeNull());
    await waitFor(() => expect(trigger).toHaveFocus());
  });

  it('dismisses on an outside press unless outside dismissal is disabled', async () => {
    const { rerender } = render(<PopoverHarness />);

    fireEvent.click(screen.getByRole('button', { name: 'Open menu' }));
    await screen.findByRole('button', { name: 'Close menu' });
    fireEvent.mouseDown(document.body, { button: 0 });
    fireEvent.mouseUp(document.body, { button: 0 });
    fireEvent.click(document.body, { button: 0 });

    await waitFor(() => expect(screen.queryByRole('button', { name: 'Close menu' })).toBeNull());

    rerender(<PopoverHarness disableClickOutside label="Open pinned menu" />);
    fireEvent.click(screen.getByRole('button', { name: 'Open pinned menu' }));
    await screen.findByRole('button', { name: 'Close menu' });
    fireEvent.mouseDown(document.body, { button: 0 });
    fireEvent.mouseUp(document.body, { button: 0 });
    fireEvent.click(document.body, { button: 0 });

    await waitFor(() => expect(screen.getByRole('button', { name: 'Close menu' })).toBeVisible());
  });

  it('lets render-function content close itself', async () => {
    render(<PopoverHarness />);

    fireEvent.click(screen.getByRole('button', { name: 'Open menu' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Close menu' }));

    await waitFor(() => expect(screen.queryByRole('button', { name: 'Close menu' })).toBeNull());
  });

  it('supports uncontrolled open state', async () => {
    render(
      <Popover trigger={<button type="button">Open uncontrolled</button>} className="w-64">
        {(close) => (
          <button type="button" onClick={close}>
            Close uncontrolled
          </button>
        )}
      </Popover>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Open uncontrolled' }));
    const closeButton = await screen.findByRole('button', { name: 'Close uncontrolled' });
    expect(closeButton.closest('[role="dialog"]')).toHaveClass('w-64');
    fireEvent.click(closeButton);
    await waitFor(() =>
      expect(screen.queryByRole('button', { name: 'Close uncontrolled' })).toBeNull(),
    );
  });

  it('closes on a second pointer press of its own trigger', async () => {
    render(<PopoverHarness />);
    const trigger = screen.getByRole('button', { name: 'Open menu' });

    fireEvent.click(trigger);
    await screen.findByRole('button', { name: 'Close menu' });

    // Pointer-down outside dismissal must not race with our trigger's click
    // handler and reopen the menu on the same physical click.
    fireEvent.pointerDown(trigger, { button: 0, pointerType: 'mouse' });
    fireEvent.mouseDown(trigger, { button: 0 });
    fireEvent.pointerUp(trigger, { button: 0, pointerType: 'mouse' });
    fireEvent.mouseUp(trigger, { button: 0 });
    fireEvent.click(trigger);

    await waitFor(() => expect(screen.queryByRole('button', { name: 'Close menu' })).toBeNull());
    expect(trigger.closest('[aria-expanded]')).toHaveAttribute('aria-expanded', 'false');
  });

  it('supports independent primary and settings buttons inside one trigger', async () => {
    function SplitTrigger() {
      const [open, setOpen] = useState(false);
      const [toolActive, setToolActive] = useState(false);
      return (
        <Popover
          open={open}
          onOpenChange={setOpen}
          trigger={
            <div>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  setToolActive((active) => !active);
                }}
                aria-pressed={toolActive}
              >
                Select tool
              </button>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  setOpen((current) => !current);
                }}
              >
                Toggle settings
              </button>
            </div>
          }
        >
          <div>Tool settings panel</div>
        </Popover>
      );
    }

    render(<SplitTrigger />);
    const tool = screen.getByRole('button', { name: 'Select tool' });
    const settings = screen.getByRole('button', { name: 'Toggle settings' });
    fireEvent.click(tool);
    expect(tool).toHaveAttribute('aria-pressed', 'true');
    expect(screen.queryByText('Tool settings panel')).toBeNull();

    fireEvent.click(settings);
    await screen.findByText('Tool settings panel');
    expect(tool).toHaveAttribute('aria-pressed', 'true');

    fireEvent.pointerDown(settings, { button: 0, pointerType: 'mouse' });
    fireEvent.mouseDown(settings, { button: 0 });
    fireEvent.click(settings);
    await waitFor(() => expect(screen.queryByText('Tool settings panel')).toBeNull());
    expect(tool).toHaveAttribute('aria-pressed', 'true');
  });

  it('keeps multiple controlled instances independent', async () => {
    render(
      <div>
        <PopoverHarness label="Open first" />
        <PopoverHarness label="Open second" />
      </div>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Open first' }));
    const firstDialog = await screen.findByRole('dialog');
    expect(firstDialog).toHaveAttribute('id');

    fireEvent.click(screen.getByRole('button', { name: 'Open second' }));
    await waitFor(() =>
      expect(screen.getAllByRole('button', { name: 'Close menu' })).toHaveLength(1),
    );
    const secondDialog = screen.getByRole('dialog');
    expect(secondDialog).toHaveAttribute('id');
    expect(secondDialog.id).not.toBe(firstDialog.id);
    expect(
      screen.getByRole('button', { name: 'Open first' }).closest('[data-state]'),
    ).toHaveAttribute('data-state', 'closed');
    expect(
      screen.getByRole('button', { name: 'Open second' }).closest('[data-state]'),
    ).toHaveAttribute('data-state', 'open');
  });
});
