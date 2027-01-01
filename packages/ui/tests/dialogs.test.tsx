import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Dialog, isPortalledInteractionTarget } from '../src';

function DialogHarness() {
  const [isOpen, setIsOpen] = useState(false);
  const primaryActionRef = useRef<HTMLButtonElement>(null);

  return (
    <div>
      <button type="button" onClick={() => setIsOpen(true)}>
        Open dialog
      </button>
      <Dialog
        open={isOpen}
        onOpenChange={setIsOpen}
        title="Example Dialog"
        description="General modal content."
        initialFocus={() => primaryActionRef.current}
      >
        <button ref={primaryActionRef} type="button">
          Primary action
        </button>
      </Dialog>
    </div>
  );
}

describe('shared modal dialogs', () => {
  it('uses one token-driven borderless default surface without changing its geometry', async () => {
    render(
      <Dialog open title="Single surface" description="Minimal outer panel" className="max-w-md">
        <div data-testid="dialog-body">Dialog body</div>
      </Dialog>,
    );

    const dialog = await screen.findByRole('dialog', { name: 'Single surface' });
    expect(dialog).toHaveClass(
      'bb-dialog-popup',
      'bb-dialog-popup--default',
      'max-w-md',
      'rounded-xl',
      'p-5',
    );
    expect(dialog).not.toHaveClass(
      'glass-component',
      'border',
      'border-white/10',
      'ring-1',
      'ring-inset',
      'shadow-2xl',
      'bg-gray-900/85',
    );
    expect(dialog).toHaveAccessibleDescription('Minimal outer panel');
    expect(screen.getByTestId('dialog-body').parentElement).toBe(dialog);
  });

  it('portals, labels, and focuses a general dialog', async () => {
    const primaryActionRef = { current: null as HTMLButtonElement | null };
    const { container } = render(
      <Dialog
        open
        onOpenChange={() => undefined}
        title="Example Dialog"
        description="General modal content."
        initialFocus={() => primaryActionRef.current}
      >
        <button
          ref={(element) => {
            primaryActionRef.current = element;
          }}
          type="button"
        >
          Primary action
        </button>
      </Dialog>,
    );

    const dialog = await screen.findByRole('dialog', { name: 'Example Dialog' });
    expect(container).not.toContainElement(dialog);
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveAccessibleDescription('General modal content.');
    expect(isPortalledInteractionTarget(dialog)).toBe(true);
    expect(isPortalledInteractionTarget(document.body)).toBe(false);
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Primary action' })).toHaveFocus(),
    );
  });

  it('dismisses a general dialog from the backdrop and Escape', async () => {
    const onOpenChange = vi.fn();
    const { rerender } = render(
      <Dialog open onOpenChange={onOpenChange} title="Dismissible Dialog">
        Body
      </Dialog>,
    );

    const outsideSurface = document.querySelector<HTMLElement>('.bb-dialog-viewport');
    if (!outsideSurface) throw new Error('Expected dialog viewport');
    fireEvent.mouseDown(outsideSurface, { button: 0 });
    fireEvent.mouseUp(outsideSurface, { button: 0 });
    fireEvent.click(outsideSurface, { button: 0 });
    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false));

    onOpenChange.mockClear();
    rerender(
      <Dialog open onOpenChange={onOpenChange} title="Dismissible Dialog">
        Body
      </Dialog>,
    );
    fireEvent.keyDown(await screen.findByRole('dialog'), { key: 'Escape' });
    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false));
  });

  it('restores focus after closing an always-mounted controlled dialog', async () => {
    render(<DialogHarness />);
    const trigger = screen.getByRole('button', { name: 'Open dialog' });

    trigger.focus();
    fireEvent.click(trigger);
    const primaryAction = await screen.findByRole('button', { name: 'Primary action' });
    await waitFor(() => expect(primaryAction).toHaveFocus());
    fireEvent.keyDown(primaryAction, { key: 'Escape' });

    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await waitFor(() => expect(trigger).toHaveFocus());
  });

  it('uses the shared ghost icon button and restores focus when it closes the dialog', async () => {
    render(<DialogHarness />);
    const trigger = screen.getByRole('button', { name: 'Open dialog' });
    trigger.focus();
    fireEvent.click(trigger);
    const close = await screen.findByRole('button', { name: 'Close' });
    expect(close).toHaveClass('bb-action-surface', 'bb-button-ghost');
    expect(close).toHaveAttribute('type', 'button');
    fireEvent.click(close);
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await waitFor(() => expect(trigger).toHaveFocus());
  });

  it('preserves a custom accessible close label', async () => {
    render(
      <Dialog open title="Details" closeLabel="Close details">
        Body
      </Dialog>,
    );
    expect(await screen.findByRole('button', { name: 'Close details' })).toBeEnabled();
  });

  it('supports disabled close controls and accessible headerless surfaces', async () => {
    render(
      <Dialog
        open
        title="Command Palette"
        description="Search available commands."
        closeDisabled
        showHeader={false}
      >
        Palette body
      </Dialog>,
    );

    const dialog = await screen.findByRole('dialog', { name: 'Command Palette' });
    expect(dialog).toHaveAccessibleDescription('Search available commands.');
    expect(screen.queryByRole('button', { name: 'Close' })).toBeNull();
  });

  it('supports bare composed surfaces and replaceable viewport utilities', async () => {
    render(
      <Dialog
        open
        title="Custom shell"
        surface="bare"
        className="max-w-5xl"
        backdropClassName="z-[70]"
        viewportClassName="z-[70] items-start p-3 sm:p-6"
      >
        Body
      </Dialog>,
    );

    const dialog = await screen.findByRole('dialog', { name: 'Custom shell' });
    expect(dialog).toHaveClass('max-w-5xl');
    expect(dialog).not.toHaveClass(
      'bb-dialog-popup--default',
      'glass-component',
      'max-w-xl',
      'border',
      'bg-gray-900/85',
      'p-5',
      'shadow-2xl',
      'ring-1',
    );

    const viewport = document.querySelector<HTMLElement>('.bb-dialog-viewport');
    if (!viewport) throw new Error('Expected dialog viewport');
    expect(viewport).toHaveClass('z-[70]', 'items-start', 'p-3', 'sm:p-6');
    expect(viewport).not.toHaveClass('z-50', 'items-center', 'p-4');

    const backdrop = document.querySelector<HTMLElement>('.bb-dialog-backdrop');
    if (!backdrop) throw new Error('Expected dialog backdrop');
    expect(backdrop).toHaveClass('z-[70]');
    expect(backdrop).not.toHaveClass('z-50');
  });

  it('allows a contained dialog to own scrolling instead of its viewport', async () => {
    render(
      <Dialog open title="Internal scroller" layout="contained" viewportScrollable={false}>
        <div data-testid="scroll-owner">Body</div>
      </Dialog>,
    );

    const viewport = document.querySelector<HTMLElement>('.bb-dialog-viewport');
    if (!viewport) throw new Error('Expected dialog viewport');
    expect(viewport).toHaveClass('overflow-hidden');
    expect(viewport).not.toHaveClass('overflow-y-auto');
    expect(await screen.findByRole('dialog', { name: 'Internal scroller' })).toHaveClass(
      'overflow-hidden',
    );
  });

  it('does not add an unstyled content wrapper', async () => {
    render(
      <Dialog open title="Direct content">
        <div data-testid="dialog-body">Body</div>
      </Dialog>,
    );

    const dialog = await screen.findByRole('dialog', { name: 'Direct content' });
    expect(screen.getByTestId('dialog-body').parentElement).toBe(dialog);
  });

  it('provides a contained layout for bounded scrolling dialogs', async () => {
    render(
      <Dialog open title="Contained" layout="contained" contentClassName="grid">
        <div data-testid="contained-body">Body</div>
      </Dialog>,
    );

    const dialog = await screen.findByRole('dialog', { name: 'Contained' });
    expect(dialog).toHaveClass('flex', 'flex-col', 'overflow-hidden');

    const content = screen.getByTestId('contained-body').parentElement;
    expect(content).toHaveClass('grid', 'min-h-0', 'flex-1');
    expect(content).not.toHaveClass('flex');
  });

  it('renders a disabled shared close button when dismissal is temporarily blocked', async () => {
    render(
      <Dialog open title="Working" closeDisabled>
        Body
      </Dialog>,
    );

    expect(await screen.findByRole('button', { name: 'Close' })).toBeDisabled();
  });

  it('generates unique title and description relationships for multiple instances', () => {
    render(
      <div>
        <Dialog open title="First" description="First description">
          First body
        </Dialog>
        <Dialog open title="Second" description="Second description">
          Second body
        </Dialog>
      </div>,
    );

    const dialogs = Array.from(document.querySelectorAll<HTMLElement>('[role="dialog"]'));
    expect(dialogs).toHaveLength(2);
    expect(dialogs[0]?.getAttribute('aria-labelledby')).toBeTruthy();
    expect(dialogs[1]?.getAttribute('aria-labelledby')).toBeTruthy();
    expect(dialogs[0]?.getAttribute('aria-labelledby')).not.toBe(
      dialogs[1]?.getAttribute('aria-labelledby'),
    );
    expect(dialogs[0]?.getAttribute('aria-describedby')).not.toBe(
      dialogs[1]?.getAttribute('aria-describedby'),
    );
  });
});
