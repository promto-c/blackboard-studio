import { fireEvent, render, screen } from '@testing-library/react';
import { createRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { NumberField } from '../src';

describe('NumberField', () => {
  it('supports controlled values with live-change and commit details', () => {
    const onValueChange = vi.fn();
    const onValueCommit = vi.fn();

    function Harness() {
      const [value, setValue] = useState<number | null>(4);
      return (
        <NumberField
          aria-label="Amount"
          value={value}
          onValueChange={(nextValue, details) => {
            setValue(nextValue);
            onValueChange(nextValue, details.reason);
          }}
          onValueCommit={(nextValue, details) => onValueCommit(nextValue, details.reason)}
        />
      );
    }

    render(<Harness />);
    const input = screen.getByRole('textbox', { name: 'Amount' });
    const group = input.closest('.bb-number-field__group');
    expect(group).toHaveClass('bb-recessed-number-surface', 'rounded-[8px]', 'border-0');
    expect(input).toHaveClass('text-right', 'tabular-nums');

    fireEvent.change(input, { target: { value: '8' } });
    expect(onValueChange).toHaveBeenLastCalledWith(8, 'input-change');

    fireEvent.blur(input);
    expect(onValueCommit).toHaveBeenLastCalledWith(8, 'input-blur');
  });

  it('supports uncontrolled state, native input events, and stepper controls', () => {
    const onChange = vi.fn();
    const onValueChange = vi.fn();
    render(
      <NumberField
        aria-label="Copies"
        defaultValue={2}
        min={0}
        max={4}
        onChange={onChange}
        onValueChange={onValueChange}
      />,
    );

    const input = screen.getByRole('textbox', { name: 'Copies' });
    const steppers = [
      screen.getByRole('button', { name: 'Increase value' }),
      screen.getByRole('button', { name: 'Decrease value' }),
    ];
    for (const stepper of steppers) {
      expect(stepper).toHaveClass('border-0');
      expect(stepper.className).toContain('shadow-[inset_');
    }

    fireEvent.change(input, { target: { value: '3' } });
    expect(input).toHaveValue('3');
    expect(onChange).toHaveBeenCalledOnce();
    expect(onValueChange).toHaveBeenLastCalledWith(3, expect.any(Object));

    fireEvent.click(screen.getByRole('button', { name: 'Increase value' }));
    expect(input).toHaveValue('4');
    fireEvent.click(screen.getByRole('button', { name: 'Decrease value' }));
    expect(input).toHaveValue('3');
  });

  it('forwards refs and native input attributes while participating in forms', () => {
    const inputRef = createRef<HTMLInputElement>();
    const rootRef = createRef<HTMLDivElement>();
    const { container } = render(
      <form id="settings-form">
        <NumberField
          ref={inputRef}
          rootRef={rootRef}
          aria-label="Opacity"
          size="md"
          data-analytics-id="opacity"
          defaultValue={0.75}
          form="settings-form"
          name="opacity"
          required
          suffix="%"
        />
      </form>,
    );

    const input = screen.getByRole('textbox', { name: 'Opacity' });
    expect(inputRef.current).toBe(input);
    expect(rootRef.current).toHaveClass('bb-number-field');
    expect(input).toHaveAttribute('data-analytics-id', 'opacity');
    expect(input).not.toHaveAttribute('size');
    expect(screen.getByText('%')).toHaveAttribute('aria-hidden', 'true');

    const form = container.querySelector('form')!;
    expect(new FormData(form).get('opacity')).toBe('0.75');
  });

  it('preserves disabled and read-only behavior and can omit steppers', () => {
    const onValueChange = vi.fn();
    const { rerender } = render(
      <NumberField
        aria-label="Disabled amount"
        defaultValue={2}
        disabled
        onValueChange={onValueChange}
      />,
    );

    expect(screen.getByRole('textbox', { name: 'Disabled amount' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Increase value' })).toBeDisabled();
    expect(document.querySelector('[data-disabled]')).not.toBeNull();

    rerender(
      <NumberField
        aria-label="Read-only amount"
        defaultValue={2}
        readOnly
        showSteppers={false}
        onValueChange={onValueChange}
      />,
    );
    const readOnlyInput = screen.getByRole('textbox', { name: 'Read-only amount' });
    expect(readOnlyInput).toHaveAttribute('readonly');
    expect(screen.queryByRole('button', { name: 'Increase value' })).toBeNull();
    fireEvent.keyDown(readOnlyInput, { key: 'ArrowUp' });
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('supports keyboard stepping with small and large modifier steps', () => {
    const onValueChange = vi.fn();
    render(
      <NumberField
        aria-label="Position"
        defaultValue={10}
        step={1}
        smallStep={0.1}
        largeStep={5}
        onValueChange={onValueChange}
      />,
    );
    const input = screen.getByRole('textbox', { name: 'Position' });

    fireEvent.keyDown(input, { key: 'ArrowUp' });
    expect(onValueChange).toHaveBeenLastCalledWith(11, expect.any(Object));
    fireEvent.keyDown(input, { altKey: true, key: 'ArrowUp' });
    expect(onValueChange).toHaveBeenLastCalledWith(11.1, expect.any(Object));
    fireEvent.keyDown(input, { key: 'ArrowDown', shiftKey: true });
    expect(onValueChange).toHaveBeenLastCalledWith(6.1, expect.any(Object));
  });
});
