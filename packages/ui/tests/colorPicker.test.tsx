import { fireEvent, render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { ColorPicker } from '../src';

describe('ColorPicker', () => {
  it('forwards root and input refs, native props, and an accessible group contract', () => {
    const rootRef = createRef<HTMLFieldSetElement>();
    const inputRef = createRef<HTMLInputElement>();
    const onValueChange = vi.fn();
    render(
      <ColorPicker
        ref={rootRef}
        colorInputRef={inputRef}
        data-analytics-id="layer-color"
        label="Layer color"
        value={[0, 0.5, 1]}
        onValueChange={onValueChange}
      />,
    );

    const group = screen.getByRole('group', { name: 'Layer color' });
    const input = screen.getByLabelText('Layer color');
    expect(rootRef.current).toBe(group);
    expect(inputRef.current).toBe(input);
    expect(group).toHaveAttribute('data-analytics-id', 'layer-color');
    expect(input).toHaveValue('#0080ff');

    fireEvent.change(input, { target: { value: '#ff8000' } });
    expect(onValueChange).toHaveBeenCalledWith([1, 128 / 255, 0]);
  });

  it('supports uncontrolled RGB and alpha values', () => {
    const onAlphaChange = vi.fn();
    render(
      <ColorPicker
        defaultAlpha={0.5}
        defaultValue={[1, 0, 0]}
        label="Brush color"
        showAlpha
        alphaLabel="Opacity"
        onAlphaChange={onAlphaChange}
      />,
    );

    const colorInput = screen
      .getByRole('group', { name: 'Brush color' })
      .querySelector<HTMLInputElement>('input[type="color"]');
    const alphaInput = screen.getByRole('textbox', { name: 'Brush color Opacity' });
    expect(colorInput).not.toBeNull();
    expect(screen.getByText('#FF0000')).toBeInTheDocument();
    expect(alphaInput).toHaveValue('50');

    fireEvent.change(colorInput!, { target: { value: '#00ff00' } });
    expect(screen.getByText('#00FF00')).toBeInTheDocument();
    fireEvent.change(alphaInput, { target: { value: '25' } });
    expect(alphaInput).toHaveValue('25');
    expect(onAlphaChange).toHaveBeenCalledWith(0.25);
  });

  it('uses native fieldset disabled behavior for every control', () => {
    render(<ColorPicker disabled label="Disabled color" showAlpha />);

    expect(screen.getByRole('group', { name: 'Disabled color' })).toHaveAttribute('data-disabled');
    const colorInput = screen
      .getByRole('group', { name: 'Disabled color' })
      .querySelector<HTMLInputElement>('input[type="color"]');
    expect(colorInput).toBeDisabled();
    expect(screen.getByRole('textbox', { name: 'Disabled color A' })).toBeDisabled();
  });
});
