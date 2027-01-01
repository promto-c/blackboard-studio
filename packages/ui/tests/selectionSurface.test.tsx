import { fireEvent, render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import {
  SelectionCheck,
  SelectionRow,
  SelectionSurface,
  getSelectionSurfaceClassName,
} from '../src';

describe('persistent selection surfaces', () => {
  it('shares the borderless neutral and selected styling without adding selection semantics to cards', () => {
    const ref = createRef<HTMLDivElement>();
    const { rerender } = render(
      <SelectionSurface ref={ref} data-testid="card" className="p-3">
        <button type="button">Install</button>
      </SelectionSurface>,
    );
    const card = screen.getByTestId('card');
    expect(card).toBe(ref.current);
    expect(card).toHaveClass('border-0', 'bg-white/[0.035]', 'p-3');
    expect(card).toHaveClass('bb-soft-surface-elevation');
    expect(card.style.boxShadow).toBe('');
    expect(card).not.toHaveAttribute('aria-pressed');
    expect(card.className).not.toMatch(/border-primary|ring-inset|shadow-\[/);
    expect(getSelectionSurfaceClassName(true)).toContain('bg-primary-500/[0.115]');
    rerender(
      <SelectionSurface selected data-testid="card" className="p-3">
        <button type="button">Install</button>
      </SelectionSurface>,
    );
    expect(card).toHaveClass('bg-primary-500/[0.115]');
    expect(card).not.toHaveClass('bg-white/[0.035]');
    expect(screen.getByRole('button', { name: 'Install' })).toBeInTheDocument();
  });

  it('offers an opt-in outlined selection surface without changing borderless defaults', () => {
    const { rerender } = render(
      <SelectionSurface variant="outlined" selected={false} data-testid="outlined">
        <button type="button">Choose</button>
      </SelectionSurface>,
    );
    const card = screen.getByTestId('outlined');
    expect(card).toHaveClass('rounded-md', 'border', 'border-white/10', 'bg-gray-950/40');
    expect(card).not.toHaveClass('bb-soft-surface-elevation', 'border-0');
    expect(card).not.toHaveAttribute('variant');
    expect(card).not.toHaveAttribute('aria-pressed');
    expect(getSelectionSurfaceClassName(false, 'outlined')).toContain('border-white/10');

    rerender(
      <SelectionSurface variant="outlined" selected data-testid="outlined">
        <button type="button">Choose</button>
      </SelectionSurface>,
    );
    expect(card).toHaveClass('border-primary-300/30', 'bg-primary-300/10', 'text-primary-50');
    expect(card).not.toHaveClass('bg-gray-950/40');
    expect(screen.getByRole('button', { name: 'Choose' })).toBeInTheDocument();
  });

  it('renders a standalone trailing check only for selected rows, independently of status labels', () => {
    const onClick = vi.fn();
    const { rerender } = render(
      <SelectionRow selected={false} onClick={onClick} data-testid="version" className="gap-3 p-3">
        <span className="flex-1">Version 002</span>
        <span>Active</span>
      </SelectionRow>,
    );
    const row = screen.getByRole('button', { name: /Version 002/ });
    expect(row).toHaveAttribute('aria-pressed', 'false');
    expect(row).toHaveClass('border-0', 'bg-white/[0.035]', 'focus-visible:ring-2');
    expect(row.querySelector('svg')).toBeNull();
    fireEvent.click(row);
    expect(onClick).toHaveBeenCalledOnce();
    rerender(
      <SelectionRow selected onClick={onClick} data-testid="version" className="gap-3 p-3">
        <span className="flex-1">Version 002</span>
        <span>Active</span>
      </SelectionRow>,
    );
    expect(row).toHaveAttribute('aria-pressed', 'true');
    expect(row).toHaveClass('bg-primary-500/[0.115]');
    expect(row).toHaveTextContent('Active');
    const marker = row.querySelector('svg')?.parentElement;
    expect(marker).toHaveAttribute('aria-hidden', 'true');
    expect(marker?.className).not.toMatch(/rounded-full|bg-|border-/);
    expect(row).toHaveClass('bb-soft-surface-elevation');
    expect(row.style.boxShadow).toBe('');
  });

  it('uses the compact selected option style without changing card rows', () => {
    render(
      <SelectionRow variant="option" selected aria-label="Current channel">
        RGB
      </SelectionRow>,
    );
    const option = screen.getByRole('button', { name: 'Current channel' });
    expect(option).toHaveAttribute('aria-pressed', 'true');
    expect(option).toHaveClass('bg-primary-500/15', 'rounded-lg');
    expect(option.querySelector('svg')).toHaveClass('h-3', 'text-emerald-200/80');
    expect(option).toHaveClass('bb-soft-surface-elevation');
  });

  it('keeps compound card actions independent, and does not render markers for unselected variants', () => {
    const onSelect = vi.fn();
    const onInstall = vi.fn();
    const { rerender } = render(
      <SelectionSurface data-testid="variant" selected={false}>
        <button type="button" aria-pressed="false" onClick={onSelect}>
          FP16
        </button>
        <SelectionCheck selected={false} />
        <button type="button" onClick={onInstall}>
          Install
        </button>
      </SelectionSurface>,
    );
    expect(screen.getByTestId('variant').querySelector('svg')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Install' }));
    expect(onInstall).toHaveBeenCalledOnce();
    expect(onSelect).not.toHaveBeenCalled();
    rerender(
      <SelectionSurface data-testid="variant" selected>
        <button type="button" aria-pressed="true" onClick={onSelect}>
          FP16
        </button>
        <SelectionCheck selected />
        <button type="button" onClick={onInstall}>
          Delete
        </button>
      </SelectionSurface>,
    );
    expect(screen.getByTestId('variant').querySelectorAll('svg')).toHaveLength(1);
    expect(screen.getByRole('button', { name: 'FP16' })).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(screen.getByRole('button', { name: 'FP16' }));
    expect(onSelect).toHaveBeenCalledOnce();
  });

  it('honors disabled state, refs and style overrides', () => {
    const onClick = vi.fn();
    const ref = createRef<HTMLButtonElement>();
    render(
      <SelectionRow
        selected={false}
        ref={ref}
        disabled
        onClick={onClick}
        style={{ boxShadow: 'none' }}
      >
        Missing branch
      </SelectionRow>,
    );
    const row = screen.getByRole('button');
    expect(row).toBe(ref.current);
    expect(row).toBeDisabled();
    expect(row).toHaveClass('disabled:opacity-40');
    expect(row.style.boxShadow).toBe('none');
    fireEvent.click(row);
    expect(onClick).not.toHaveBeenCalled();
  });
});
