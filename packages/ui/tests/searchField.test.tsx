// @vitest-environment jsdom

import { createRef, useState } from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { SearchField } from '../src/SearchField';

function ControlledSearch() {
  const [query, setQuery] = useState('');
  return (
    <SearchField
      value={query}
      onValueChange={setQuery}
      aria-label="Search effects"
      placeholder="Search effects"
    />
  );
}

describe('SearchField', () => {
  it('resets owned search state with its native form, without emitting clear or change', async () => {
    const onValueChange = vi.fn();
    const onClear = vi.fn();
    render(
      <form>
        <SearchField
          name="query"
          defaultValue="initial"
          aria-label="Search"
          onValueChange={onValueChange}
          onClear={onClear}
        />
        <button type="reset">Reset form</button>
      </form>,
    );
    const input = screen.getByRole('searchbox', { name: 'Search' });
    fireEvent.change(input, { target: { value: 'changed' } });
    expect(input).toHaveValue('changed');
    fireEvent.click(screen.getByRole('button', { name: 'Reset form' }));
    await waitFor(() => expect(input).toHaveValue('initial'));
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith('changed');
    expect(onClear).not.toHaveBeenCalled();
  });

  it('respects a canceled reset and keeps controlled search state owned by the caller', async () => {
    const onValueChange = vi.fn();
    const view = render(
      <form onReset={(event) => event.preventDefault()}>
        <SearchField
          name="query"
          defaultValue="initial"
          aria-label="Search"
          onValueChange={onValueChange}
        />
        <button type="reset">Reset form</button>
      </form>,
    );
    const input = screen.getByRole('searchbox', { name: 'Search' });
    fireEvent.change(input, { target: { value: 'changed' } });
    fireEvent.click(screen.getByRole('button', { name: 'Reset form' }));
    await Promise.resolve();
    expect(input).toHaveValue('changed');
    view.unmount();
    render(
      <form>
        <SearchField
          name="query"
          value="controlled"
          aria-label="Search"
          onValueChange={onValueChange}
        />
        <button type="reset">Reset form</button>
      </form>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Reset form' }));
    await Promise.resolve();
    expect(screen.getByRole('searchbox', { name: 'Search' })).toHaveValue('controlled');
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith('changed');
  });

  it('owns the input, search icon, and contextual clear action', () => {
    render(<ControlledSearch />);
    const input = screen.getByRole('searchbox', { name: 'Search effects' });
    expect(input.parentElement).toHaveClass('bb-search-field');
    expect(input).toHaveClass('bb-text-input', 'bb-control-compact');
    expect(input).toHaveAttribute('placeholder', 'Search effects');
    expect(input.parentElement?.querySelector('svg')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Clear search' })).toBeNull();

    fireEvent.change(input, { target: { value: 'blur' } });
    const clear = screen.getByRole('button', { name: 'Clear search' });
    fireEvent.click(clear);
    expect(input).toHaveValue('');
    expect(input).toHaveFocus();
    expect(screen.queryByRole('button', { name: 'Clear search' })).toBeNull();
  });

  it('supports uncontrolled input, native attributes, refs, and clear callbacks', () => {
    const ref = createRef<HTMLInputElement>();
    const onValueChange = vi.fn();
    const onClear = vi.fn();
    render(
      <SearchField
        ref={ref}
        defaultValue="plate"
        onValueChange={onValueChange}
        onClear={onClear}
        clearLabel="Clear plate search"
        name="search"
        disabled={false}
        size="sm"
        aria-label="Search plates"
      />,
    );

    const input = screen.getByRole('searchbox', { name: 'Search plates' });
    expect(ref.current).toBe(input);
    expect(input).toHaveAttribute('name', 'search');
    expect(input).toHaveClass('bb-control-toolbar');
    fireEvent.click(screen.getByRole('button', { name: 'Clear plate search' }));
    expect(input).toHaveValue('');
    expect(input).toHaveFocus();
    expect(onValueChange).toHaveBeenCalledWith('');
    expect(onClear).toHaveBeenCalledOnce();
    fireEvent.change(input, { target: { value: 'beauty' } });
    expect(input).toHaveValue('beauty');
    expect(onValueChange).toHaveBeenCalledWith('beauty');
  });

  it('does not offer clearing for disabled or read-only searches', () => {
    const { rerender } = render(<SearchField defaultValue="locked" disabled aria-label="Locked" />);
    expect(screen.queryByRole('button', { name: 'Clear search' })).toBeNull();
    rerender(<SearchField defaultValue="locked" readOnly aria-label="Locked" />);
    expect(screen.queryByRole('button', { name: 'Clear search' })).toBeNull();
  });

  it('accepts a specialized input without replacing its native handlers', () => {
    const onKeyDown = vi.fn();
    const inputRef = createRef<HTMLInputElement>();
    function HeadlessHarness() {
      const [query, setQuery] = useState('rough');
      return (
        <SearchField
          ref={inputRef}
          value={query}
          onValueChange={setQuery}
          input={
            <input
              type="search"
              aria-label="Search channels"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={onKeyDown}
            />
          }
        />
      );
    }
    render(<HeadlessHarness />);
    const input = screen.getByRole('searchbox', { name: 'Search channels' });
    expect(inputRef.current).toBe(input);
    expect(screen.getAllByRole('searchbox')).toHaveLength(1);
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    expect(onKeyDown).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole('button', { name: 'Clear search' }));
    expect(input).toHaveValue('');
    expect(input).toHaveFocus();
  });
});
