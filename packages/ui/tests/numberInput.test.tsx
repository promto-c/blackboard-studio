import { fireEvent, render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { NumberInput } from '../src';

describe('NumberInput', () => {
  it('renders a native numeric input with shared recessed geometry and a right-aligned value', () => {
    const onChange = vi.fn();
    const ref = createRef<HTMLInputElement>();
    render(
      <NumberInput
        ref={ref}
        aria-label="Frame offset"
        min={-5}
        max={20}
        step={0.001}
        value={1.25}
        onChange={(event) => onChange(event.currentTarget.value)}
        className="w-28"
      />,
    );
    const input = screen.getByRole('spinbutton', { name: 'Frame offset' });
    expect(input).toBe(ref.current);
    expect(input).toHaveAttribute('type', 'number');
    expect(input).toHaveAttribute('min', '-5');
    expect(input).toHaveAttribute('max', '20');
    expect(input).toHaveAttribute('step', '0.001');
    expect(input).toHaveClass('bb-recessed-number-surface', 'rounded-[8px]', 'border-0');
    expect(input).toHaveClass('text-right', 'font-mono', 'tabular-nums', 'w-28');
    fireEvent.change(input, { target: { value: '1.375' } });
    expect(onChange).toHaveBeenCalledOnce();
    expect(onChange).toHaveBeenCalledWith('1.375');
  });

  it('preserves default values, native form participation, and centered alignment when requested', () => {
    const { container } = render(
      <form>
        <NumberInput
          aria-label="Current verified frame"
          name="frame"
          defaultValue={19}
          min={1}
          max={100}
          align="center"
          size="sm"
          required
        />
      </form>,
    );
    const input = screen.getByRole('spinbutton', { name: 'Current verified frame' });
    expect(input).toHaveClass('text-center', 'min-h-7', 'rounded-[8px]');
    expect(new FormData(container.querySelector('form')!).get('frame')).toBe('19');
  });

  it('supports disabled, invalid and compact states without text caret-tracking behavior', () => {
    render(
      <NumberInput aria-label="Invalid duration" value={0} disabled aria-invalid="true" compact />,
    );
    const input = screen.getByRole('spinbutton', { name: 'Invalid duration' });
    expect(input).toBeDisabled();
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveClass('disabled:opacity-55', 'min-h-8');
    expect(input).not.toHaveClass('bb-text-input');
    fireEvent.keyDown(input, { key: 'ArrowUp' });
    expect(input).toHaveValue(0);
  });
});
