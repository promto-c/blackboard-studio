// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { ActionGroup, BadgeButton, Popover } from '../src';

describe('ActionGroup', () => {
  it('composes independent native BadgeButton actions in one labeled surface', () => {
    const groupRef = createRef<HTMLDivElement>();
    const onUndo = vi.fn();
    const onRedo = vi.fn();

    render(
      <ActionGroup ref={groupRef} aria-label="History actions" data-testid="history-actions">
        <BadgeButton variant="ghost" aria-label="Undo last action" onClick={onUndo}>
          <span aria-hidden="true">↶</span>
        </BadgeButton>
        <BadgeButton variant="ghost" aria-label="Redo last action" onClick={onRedo}>
          <span aria-hidden="true">↷</span>
        </BadgeButton>
      </ActionGroup>,
    );

    const group = screen.getByRole('group', { name: 'History actions' });
    expect(groupRef.current).toBe(group);
    expect(group).toHaveAttribute('data-testid', 'history-actions');
    expect(group).toHaveAttribute('data-variant', 'raised');
    expect(group).toHaveAttribute('data-surface', 'auto');
    expect(group).toHaveAttribute('data-size', 'sm');
    expect(group).toHaveClass('bb-feedback', 'bb-action-group', 'border-0');
    expect(group.querySelectorAll(':scope > button')).toHaveLength(2);

    const undo = screen.getByRole('button', { name: 'Undo last action' });
    const redo = screen.getByRole('button', { name: 'Redo last action' });
    expect(undo).toHaveAttribute('type', 'button');
    expect(redo).toHaveAttribute('type', 'button');
    expect(undo).toHaveAttribute('data-variant', 'ghost');
    expect(redo).toHaveAttribute('data-variant', 'ghost');

    undo.focus();
    expect(undo).toHaveFocus();
    fireEvent.click(undo);
    expect(onUndo).toHaveBeenCalledOnce();
    expect(onRedo).not.toHaveBeenCalled();

    redo.focus();
    expect(redo).toHaveFocus();
    fireEvent.click(redo);
    expect(onRedo).toHaveBeenCalledOnce();
    expect(onUndo).toHaveBeenCalledOnce();
  });

  it('opts into split layout only for an explicit primary slot', () => {
    const { rerender } = render(
      <ActionGroup aria-label="Processing" layout="split" size="md">
        <BadgeButton variant="ghost">Run</BadgeButton>
        <BadgeButton variant="ghost" aria-label="Scope">
          ⌄
        </BadgeButton>
      </ActionGroup>,
    );
    expect(screen.getByRole('group', { name: 'Processing' })).toHaveAttribute(
      'data-layout',
      'split',
    );
    rerender(
      <ActionGroup aria-label="Processing" size="md">
        <BadgeButton variant="ghost" aria-label="Scope">
          ⌄
        </BadgeButton>
      </ActionGroup>,
    );
    expect(screen.getByRole('group', { name: 'Processing' })).toHaveAttribute(
      'data-layout',
      'compact',
    );
  });

  it('treats a Popover trigger as one joined action with no rounded middle button', async () => {
    const onImport = vi.fn();
    const onPaste = vi.fn();
    render(
      <ActionGroup aria-label="Import workflow source" size="lg" variant="soft">
        <BadgeButton variant="ghost" onClick={onImport}>
          Import
        </BadgeButton>
        <Popover trigger={<BadgeButton variant="ghost">From Comfy</BadgeButton>}>
          <button type="button">Choose a workflow</button>
        </Popover>
        <BadgeButton variant="ghost" onClick={onPaste}>
          Paste JSON
        </BadgeButton>
      </ActionGroup>,
    );

    const group = screen.getByRole('group', { name: 'Import workflow source' });
    expect(group).toHaveAttribute('data-size', 'lg');
    expect(group.children).toHaveLength(3);
    expect(group.querySelectorAll(':scope > .bb-badge-button')).toHaveLength(2);
    const triggerSlot = group.querySelector<HTMLElement>(':scope > .bb-popover-trigger');
    expect(triggerSlot).not.toBeNull();
    const fromComfy = screen.getByRole('button', { name: 'From Comfy' });
    expect(triggerSlot).toContainElement(fromComfy);
    expect(fromComfy).toHaveClass('bb-badge-button');
    expect(triggerSlot).toHaveAttribute('aria-haspopup', 'dialog');

    fireEvent.click(screen.getByRole('button', { name: 'Import' }));
    expect(onImport).toHaveBeenCalledOnce();
    fireEvent.click(fromComfy);
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Choose a workflow' })).toBeVisible(),
    );
    fireEvent.click(screen.getByRole('button', { name: 'Paste JSON' }));
    expect(onPaste).toHaveBeenCalledOnce();
  });

  it('preserves individual disabled states without imposing selection semantics', () => {
    const onUndo = vi.fn();
    const onRedo = vi.fn();
    render(
      <ActionGroup aria-labelledby="history-actions-heading" size="lg">
        <BadgeButton variant="ghost" aria-label="Undo" disabled onClick={onUndo}>
          Undo
        </BadgeButton>
        <BadgeButton variant="ghost" aria-label="Redo" onClick={onRedo}>
          Redo
        </BadgeButton>
      </ActionGroup>,
    );

    const group = screen.getByRole('group');
    expect(group).toHaveAttribute('aria-labelledby', 'history-actions-heading');
    expect(group).toHaveAttribute('data-size', 'lg');
    const undo = screen.getByRole('button', { name: 'Undo' });
    const redo = screen.getByRole('button', { name: 'Redo' });
    expect(undo).toBeDisabled();
    expect(redo).toBeEnabled();
    fireEvent.click(undo);
    expect(onUndo).not.toHaveBeenCalled();
    fireEvent.click(redo);
    expect(onRedo).toHaveBeenCalledOnce();
    expect(redo).not.toHaveAttribute('aria-pressed');
  });

  it.each([
    { size: 'sm', height: 'h-5', font: 'text-[10px]' },
    { size: 'md', height: 'h-6', font: 'text-[10px]' },
    { size: 'lg', height: 'h-7', font: 'text-[11px]' },
  ] as const)('shares $size geometry with a standalone BadgeButton', ({ size, height, font }) => {
    render(
      <div>
        <BadgeButton size={size}>Revise</BadgeButton>
        <ActionGroup size={size} aria-label="History actions">
          <BadgeButton variant="ghost" aria-label="Undo">
            Undo
          </BadgeButton>
          <BadgeButton variant="ghost" aria-label="Redo">
            Redo
          </BadgeButton>
        </ActionGroup>
      </div>,
    );
    const standalone = screen.getByRole('button', { name: 'Revise' });
    const group = screen.getByRole('group', { name: 'History actions' });
    expect(standalone).toHaveAttribute('data-size', size);
    expect(group).toHaveAttribute('data-size', size);
    expect(standalone).toHaveClass(height, font);
    expect(group).toHaveClass(height, font);
    expect(group.querySelectorAll(':scope > button')).toHaveLength(2);
  });

  it('supports surface, tone, elevation variants, and native attributes', () => {
    const { rerender } = render(
      <ActionGroup
        aria-label="Navigation"
        variant="flat"
        surface="solid"
        tone="info"
        className="ml-2"
      >
        <BadgeButton variant="ghost">Back</BadgeButton>
      </ActionGroup>,
    );

    const group = screen.getByRole('group', { name: 'Navigation' });
    expect(group).toHaveAttribute('data-variant', 'flat');
    expect(group).toHaveAttribute('data-surface', 'solid');
    expect(group).toHaveAttribute('data-tone', 'info');
    expect(group).toHaveClass('ml-2');

    rerender(
      <ActionGroup aria-label="Navigation" variant="recessed" surface="glass">
        <BadgeButton variant="ghost">Back</BadgeButton>
      </ActionGroup>,
    );
    expect(group).toHaveAttribute('data-variant', 'recessed');
    expect(group).toHaveAttribute('data-surface', 'glass');
    expect(group).toHaveAttribute('data-tone', 'neutral');
  });
});
