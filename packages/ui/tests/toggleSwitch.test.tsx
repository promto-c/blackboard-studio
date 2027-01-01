import { fireEvent, render, screen } from '@testing-library/react';
import { createRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Checkbox, Switch } from '../src';

describe('Switch', () => {
  it('preserves controlled state and reports the next checked value', () => {
    const onCheckedChange = vi.fn();
    const { rerender } = render(
      <Switch
        checked={false}
        label="Enable previews"
        description="Render project thumbnails"
        onCheckedChange={onCheckedChange}
      />,
    );
    const control = screen.getByRole('switch', { name: 'Enable previews' });

    expect(control).toHaveAttribute('aria-checked', 'false');
    expect(control).toHaveAccessibleDescription('Render project thumbnails');
    fireEvent.click(control);
    expect(onCheckedChange).toHaveBeenCalledWith(true);
    expect(control).toHaveAttribute('aria-checked', 'false');

    rerender(
      <Switch
        checked
        label="Enable previews"
        description="Render project thumbnails"
        onCheckedChange={onCheckedChange}
      />,
    );
    expect(control).toHaveAttribute('aria-checked', 'true');
  });

  it('supports uncontrolled state and native button focus/ref semantics', () => {
    const ref = createRef<HTMLButtonElement>();
    render(<Switch ref={ref} defaultChecked={false} aria-label="Show overlays" title="Overlay" />);
    const control = screen.getByRole('switch', { name: 'Show overlays' });

    expect(control.tagName).toBe('BUTTON');
    expect(ref.current).toBe(control);
    expect(control).toHaveAttribute('title', 'Overlay');
    control.focus();
    expect(control).toHaveFocus();
    fireEvent.click(control);
    expect(control).toHaveAttribute('aria-checked', 'true');
  });

  it('provides checkbox form values and an input ref', () => {
    const inputRef = createRef<HTMLInputElement>();

    function Harness() {
      const [checked, setChecked] = useState(false);
      return (
        <form data-testid="form">
          <Switch
            aria-label="Sync project"
            checked={checked}
            inputRef={inputRef}
            name="sync"
            value="enabled"
            uncheckedValue="disabled"
            onCheckedChange={setChecked}
          />
        </form>
      );
    }

    render(<Harness />);
    const form = screen.getByTestId('form') as HTMLFormElement;
    expect(Object.fromEntries(new FormData(form))).toEqual({ sync: 'disabled' });

    fireEvent.click(screen.getByRole('switch', { name: 'Sync project' }));
    expect(inputRef.current).toBeInstanceOf(HTMLInputElement);
    expect(inputRef.current).toBeChecked();
    expect(Object.fromEntries(new FormData(form))).toEqual({ sync: 'enabled' });
  });

  it('does not change while disabled or read-only', () => {
    const onCheckedChange = vi.fn();
    const { rerender } = render(
      <Switch
        aria-label="Disabled setting"
        checked={false}
        disabled
        onCheckedChange={onCheckedChange}
      />,
    );
    fireEvent.click(screen.getByRole('switch', { name: 'Disabled setting' }));
    expect(onCheckedChange).not.toHaveBeenCalled();

    rerender(
      <Switch
        aria-label="Read-only setting"
        checked={false}
        readOnly
        onCheckedChange={onCheckedChange}
      />,
    );
    fireEvent.click(screen.getByRole('switch', { name: 'Read-only setting' }));
    expect(onCheckedChange).not.toHaveBeenCalled();
  });

  it('keeps generated label relationships unique across instances', () => {
    render(
      <div>
        <Switch checked={false} label="First setting" onCheckedChange={() => {}} />
        <Switch checked={false} label="Second setting" onCheckedChange={() => {}} />
      </div>,
    );

    const first = screen.getByRole('switch', { name: 'First setting' });
    const second = screen.getByRole('switch', { name: 'Second setting' });
    expect(first.getAttribute('aria-labelledby')).toBeTruthy();
    expect(second.getAttribute('aria-labelledby')).toBeTruthy();
    expect(first.getAttribute('aria-labelledby')).not.toBe(second.getAttribute('aria-labelledby'));
  });

  it('exposes the semantic outlined appearance without part-level class props', () => {
    render(<Switch aria-label="Outlined setting" defaultChecked variant="outlined" />);

    const control = screen.getByRole('switch', { name: 'Outlined setting' });
    expect(control.firstElementChild).toHaveClass('border', 'bg-white/10');
    expect(control.querySelector('.bb-toggle-thumb')).toHaveClass('shadow-sm');
  });
});

describe('Checkbox', () => {
  it('supports controlled state and surrounding label activation', () => {
    function Harness() {
      const [checked, setChecked] = useState(false);
      return (
        <label>
          <Checkbox checked={checked} onCheckedChange={setChecked} />
          <span>Include metadata</span>
        </label>
      );
    }

    render(<Harness />);
    const control = screen.getByRole('checkbox', { name: 'Include metadata' });
    expect(control).toHaveClass('bb-checkbox');
    expect(control).toHaveAttribute('aria-checked', 'false');
    fireEvent.click(screen.getByText('Include metadata'));
    expect(control).toHaveAttribute('aria-checked', 'true');
  });

  it('supports indeterminate state, form values, and input refs', () => {
    const inputRef = createRef<HTMLInputElement>();
    render(
      <form data-testid="checkbox-form">
        <Checkbox
          aria-label="Select files"
          defaultChecked
          indeterminate
          inputRef={inputRef}
          name="files"
          value="selected"
        />
      </form>,
    );
    const control = screen.getByRole('checkbox', { name: 'Select files' });
    expect(control).toHaveAttribute('aria-checked', 'mixed');
    expect(inputRef.current).toBeInstanceOf(HTMLInputElement);
    expect(
      Object.fromEntries(new FormData(screen.getByTestId('checkbox-form') as HTMLFormElement)),
    ).toEqual({
      files: 'selected',
    });
  });

  it('does not change while disabled or read-only', () => {
    const onCheckedChange = vi.fn();
    render(
      <div>
        <Checkbox
          aria-label="Disabled checkbox"
          checked={false}
          disabled
          onCheckedChange={onCheckedChange}
        />
        <Checkbox
          aria-label="Read-only checkbox"
          checked={false}
          readOnly
          onCheckedChange={onCheckedChange}
        />
      </div>,
    );
    fireEvent.click(screen.getByRole('checkbox', { name: 'Disabled checkbox' }));
    fireEvent.click(screen.getByRole('checkbox', { name: 'Read-only checkbox' }));
    expect(onCheckedChange).not.toHaveBeenCalled();
  });
});
