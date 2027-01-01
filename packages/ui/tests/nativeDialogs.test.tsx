import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { ConfirmDialog, TextInputDialog } from '../src';

describe('ConfirmDialog', () => {
  it('renders one accessible neutral surface with distinct destructive actions', async () => {
    const approve = vi.fn();
    const cancel = vi.fn();
    render(
      <ConfirmDialog
        open
        title="Delete project"
        description="This cannot be undone."
        tone="error"
        confirmLabel="Delete project"
        onConfirm={approve}
        onCancel={cancel}
      />,
    );

    const dialog = screen.getByRole('dialog', { name: 'Delete project' });
    expect(dialog).toHaveAccessibleDescription('This cannot be undone.');
    expect(screen.getAllByRole('heading', { name: 'Delete project' })).toHaveLength(1);
    expect(dialog.querySelector('.bb-feedback:not(button)')).toBeNull();
    expect(dialog).toHaveClass('bb-dialog-popup');

    const cancelButton = screen.getByRole('button', { name: 'Cancel' });
    const deleteButton = screen.getByRole('button', { name: 'Delete project' });
    expect(cancelButton).toHaveAttribute('type', 'button');
    expect(cancelButton).toHaveClass('bb-badge-button', 'border-0');
    expect(cancelButton).toHaveAttribute('data-size', 'lg');
    expect(cancelButton).toHaveAttribute('data-variant', 'ghost');
    expect(cancelButton).toHaveAttribute('data-tone', 'neutral');
    expect(deleteButton).toHaveAttribute('type', 'button');
    expect(deleteButton).toHaveClass('bb-badge-button', 'border-0');
    expect(deleteButton).toHaveAttribute('data-size', 'lg');
    expect(deleteButton).toHaveAttribute('data-variant', 'soft');
    expect(deleteButton).toHaveAttribute('data-tone', 'error');
    await waitFor(() => expect(cancelButton).toHaveFocus());

    fireEvent.click(cancelButton);
    expect(approve).not.toHaveBeenCalled();
    expect(cancel).toHaveBeenCalledOnce();
  });

  it('renders a visible dialog title without description and preserves warning actions', () => {
    const approve = vi.fn();
    render(
      <ConfirmDialog
        open
        title="Remove model?"
        confirmLabel="Remove model"
        onConfirm={approve}
        onCancel={vi.fn()}
      />,
    );

    expect(screen.getByRole('dialog', { name: 'Remove model?' })).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { name: 'Remove model?' })).toHaveLength(1);
    expect(screen.queryByText('Remove model?', { selector: '.bb-feedback' })).toBeNull();
    const confirmButton = screen.getByRole('button', { name: 'Remove model' });
    expect(confirmButton).toHaveAttribute('data-tone', 'warning');
    fireEvent.click(confirmButton);
    expect(approve).toHaveBeenCalledOnce();
  });

  it('returns focus to the invoking control when Escape cancels', async () => {
    const approve = vi.fn();
    const cancel = vi.fn();

    function Harness() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>
            Open delete confirmation
          </button>
          <ConfirmDialog
            open={open}
            title="Delete sequence?"
            description="This action cannot be undone."
            tone="error"
            confirmLabel="Delete"
            onConfirm={approve}
            onCancel={() => {
              cancel();
              setOpen(false);
            }}
          />
        </>
      );
    }

    render(<Harness />);
    const trigger = screen.getByRole('button', { name: 'Open delete confirmation' });
    trigger.focus();
    fireEvent.click(trigger);
    const cancelButton = await screen.findByRole('button', { name: 'Cancel' });
    await waitFor(() => expect(cancelButton).toHaveFocus());

    fireEvent.keyDown(cancelButton, { key: 'Escape' });
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(cancel).toHaveBeenCalledOnce();
    expect(approve).not.toHaveBeenCalled();
    await waitFor(() => expect(trigger).toHaveFocus());
  });

  it('treats backdrop dismissal as cancellation, never approval', async () => {
    const approve = vi.fn();
    const cancel = vi.fn();
    render(
      <ConfirmDialog
        open
        title="Delete sequence?"
        description="This action cannot be undone."
        tone="error"
        confirmLabel="Delete"
        onConfirm={approve}
        onCancel={cancel}
      />,
    );

    const viewport = document.querySelector<HTMLElement>('.bb-dialog-viewport');
    expect(viewport).not.toBeNull();
    fireEvent.mouseDown(viewport!, { button: 0 });
    fireEvent.mouseUp(viewport!, { button: 0 });
    fireEvent.click(viewport!, { button: 0 });
    await waitFor(() => expect(cancel).toHaveBeenCalledOnce());
    expect(approve).not.toHaveBeenCalled();
  });
});

describe('TextInputDialog', () => {
  it('requires nonblank input and submits with Enter', () => {
    const submit = vi.fn();
    render(
      <TextInputDialog
        open
        title="Rename Image Set"
        initialValue="Plate References"
        onSubmit={submit}
        onCancel={vi.fn()}
      />,
    );
    const cancel = screen.getByRole('button', { name: 'Cancel' });
    const save = screen.getByRole('button', { name: 'Save' });
    expect(cancel).toHaveAttribute('data-variant', 'ghost');
    expect(cancel).toHaveAttribute('data-size', 'lg');
    expect(save).toHaveAttribute('data-variant', 'soft');
    expect(save).toHaveAttribute('data-tone', 'accent');
    expect(save).toHaveAttribute('data-size', 'lg');
    const input = screen.getByRole('textbox', { name: 'Name' });
    fireEvent.change(input, { target: { value: '   ' } });
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();
    fireEvent.change(input, { target: { value: 'Updated Set' } });
    fireEvent.submit(input.closest('form')!);
    expect(submit).toHaveBeenCalledWith('Updated Set');
  });

  it('supports an optional empty input and cancellation', () => {
    const submit = vi.fn();
    const cancel = vi.fn();
    render(
      <TextInputDialog
        open
        title="Search text"
        initialValue=""
        required={false}
        onSubmit={submit}
        onCancel={cancel}
      />,
    );
    expect(screen.getByRole('button', { name: 'Save' })).toBeEnabled();
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(cancel).toHaveBeenCalledOnce();
    expect(submit).not.toHaveBeenCalled();
  });
});
