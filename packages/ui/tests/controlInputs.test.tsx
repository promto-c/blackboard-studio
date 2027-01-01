import { fireEvent, render, screen } from '@testing-library/react';
import { createRef, type ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { ColorInput, InlineDimensionPair, ResizableTextArea, TextInput } from '../src';

describe('control inputs', () => {
  it('supports generic and caller-named dimension groups without resetting their inputs', () => {
    const fields = [
      <input key="width" aria-label="Width" defaultValue="1920" />,
      <input key="height" aria-label="Height" defaultValue="1080" />,
    ] as [ReactNode, ReactNode];
    const { rerender } = render(<InlineDimensionPair>{fields}</InlineDimensionPair>);
    expect(screen.getByRole('group', { name: 'Dimensions' })).toBeVisible();
    const width = screen.getByRole('textbox', { name: 'Width' });
    fireEvent.change(width, { target: { value: '1280' } });

    rerender(<InlineDimensionPair aria-label="Output resolution">{fields}</InlineDimensionPair>);
    expect(screen.getByRole('group', { name: 'Output resolution' })).toBeVisible();
    expect(screen.getByRole('textbox', { name: 'Width' })).toBe(width);
    expect(width).toHaveValue('1280');
    expect(screen.getByRole('textbox', { name: 'Height' })).toHaveValue('1080');
  });

  it('forwards native input props and refs while emitting semantic text values', () => {
    const inputRef = createRef<HTMLInputElement>();
    const onValueChange = vi.fn();

    render(
      <TextInput
        ref={inputRef}
        aria-label="Project name"
        data-analytics-id="project-name"
        name="projectName"
        value="Camera"
        onValueChange={onValueChange}
      />,
    );

    const input = screen.getByRole('textbox', { name: 'Project name' });
    expect(inputRef.current).toBe(input);
    expect(input).toHaveAttribute('name', 'projectName');
    expect(input).toHaveAttribute('data-analytics-id', 'project-name');

    fireEvent.change(input, { target: { value: 'Main Camera' } });
    expect(onValueChange).toHaveBeenCalledWith('Main Camera');
  });

  it('preserves the native color input contract', () => {
    const inputRef = createRef<HTMLInputElement>();
    const onValueChange = vi.fn();

    render(
      <ColorInput
        ref={inputRef}
        aria-label="Color"
        disabled
        name="color"
        value="#38bdf8"
        onValueChange={onValueChange}
      />,
    );

    const input = screen.getByLabelText('Color');
    expect(inputRef.current).toBe(input);
    expect(input).toBeDisabled();
    expect(input).toHaveAttribute('name', 'color');
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('keeps read-only color values inert without disabling the field', () => {
    const onValueChange = vi.fn();
    const onClick = vi.fn();
    render(
      <ColorInput
        aria-label="Read-only color"
        value="#123456"
        readOnly
        onValueChange={onValueChange}
        onClick={onClick}
      />,
    );
    const input = screen.getByLabelText('Read-only color');
    expect(input).not.toBeDisabled();
    expect(fireEvent.click(input)).toBe(false);
    expect(onClick).toHaveBeenCalled();
    fireEvent.change(input, { target: { value: '#ffffff' } });
    expect(onValueChange).not.toHaveBeenCalled();
    expect(input).toHaveValue('#123456');
  });

  it('supports uncontrolled color state and composes cancelable native change handlers', () => {
    const onChange = vi.fn();
    const onValueChange = vi.fn();
    const { rerender } = render(
      <ColorInput
        aria-label="Uncontrolled color"
        defaultValue="#38bdf8"
        onChange={onChange}
        onValueChange={onValueChange}
      />,
    );

    const input = screen.getByLabelText('Uncontrolled color');
    fireEvent.change(input, { target: { value: '#ffffff' } });
    expect(input).toHaveValue('#ffffff');
    expect(onChange).toHaveBeenCalledOnce();
    expect(onValueChange).toHaveBeenCalledWith('#ffffff');

    rerender(
      <ColorInput
        aria-label="Uncontrolled color"
        defaultValue="#38bdf8"
        onChange={(event) => event.preventDefault()}
        onValueChange={onValueChange}
      />,
    );
    fireEvent.change(input, { target: { value: '#000000' } });
    expect(onValueChange).toHaveBeenCalledOnce();
  });

  it('uses the shared recessed text-field styling without changing the input contract', () => {
    render(
      <div data-component-style="glass">
        <TextInput aria-label="Filename" defaultValue="export" />
        <TextInput aria-label="Invalid filename" defaultValue="invalid" aria-invalid="true" />
        <TextInput aria-label="Read-only filename" defaultValue="locked" readOnly />
        <TextInput aria-label="Disabled filename" defaultValue="locked" disabled />
      </div>,
    );

    const filename = screen.getByRole('textbox', { name: 'Filename' });
    expect(filename).toHaveValue('export');
    expect(filename).toHaveClass('bb-control-input', 'bb-text-input', 'min-h-8');
    expect(filename).toHaveClass('rounded-[8px]');
    expect(screen.getByRole('textbox', { name: 'Invalid filename' })).toHaveAttribute(
      'aria-invalid',
      'true',
    );
    expect(screen.getByRole('textbox', { name: 'Read-only filename' })).toHaveAttribute('readonly');
    expect(screen.getByRole('textbox', { name: 'Disabled filename' })).toBeDisabled();
  });

  it('tracks focused pointer motion within the anchored ±15% bloom range', () => {
    const onPointerMove = vi.fn();
    const onFocus = vi.fn();
    const onBlur = vi.fn();
    render(
      <TextInput
        aria-label="Pointer search"
        onPointerMove={onPointerMove}
        onFocus={onFocus}
        onBlur={onBlur}
      />,
    );
    const input = screen.getByRole('textbox', { name: 'Pointer search' });
    vi.spyOn(input, 'getBoundingClientRect').mockReturnValue({
      x: 20,
      y: 10,
      left: 20,
      top: 10,
      right: 220,
      bottom: 42,
      width: 200,
      height: 32,
      toJSON: () => undefined,
    });

    // Lighting doesn't react while the input is not focused.
    fireEvent.pointerMove(input, { clientX: 220 });
    expect(input.style.getPropertyValue('--bb-input-bloom-x')).toBe('');
    input.focus();
    expect(onFocus).toHaveBeenCalledOnce();
    fireEvent.pointerMove(input, { clientX: 20 });
    expect(input.style.getPropertyValue('--bb-input-bloom-x')).toBe('35.00%');
    fireEvent.pointerMove(input, { clientX: 120 });
    expect(input.style.getPropertyValue('--bb-input-bloom-x')).toBe('50.00%');
    fireEvent.pointerMove(input, { clientX: 220 });
    expect(input.style.getPropertyValue('--bb-input-bloom-x')).toBe('65.00%');
    fireEvent.pointerMove(input, { clientX: 450 });
    expect(input.style.getPropertyValue('--bb-input-bloom-x')).toBe('65.00%');
    expect(onPointerMove).toHaveBeenCalledTimes(5);
    input.blur();
    expect(onBlur).toHaveBeenCalledOnce();
    expect(input.style.getPropertyValue('--bb-input-bloom-x')).toBe('');
  });

  it('keeps the bottom rim stable while the top-center light responds to pointer height', () => {
    const onPointerMove = vi.fn();
    const onPointerLeave = vi.fn();
    render(
      <TextInput
        aria-label="Hover rim"
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
      />,
    );
    const input = screen.getByRole('textbox', { name: 'Hover rim' });
    vi.spyOn(input, 'getBoundingClientRect').mockReturnValue({
      x: 10,
      y: 20,
      left: 10,
      top: 20,
      right: 210,
      bottom: 52,
      width: 200,
      height: 32,
      toJSON: () => undefined,
    });

    fireEvent.pointerMove(input, { clientX: 130, clientY: 21 });
    expect(input.style.getPropertyValue('--bb-input-rim-x')).toBe('60.0%');
    expect(input.style.getPropertyValue('--bb-input-rim-left-strength')).toBe('0.244');
    expect(input.style.getPropertyValue('--bb-input-rim-right-strength')).toBe('0.424');
    expect(input.style.getPropertyValue('--bb-input-rim-top-strength')).toBe('0.945');
    // Moving straight down preserves the lower rim while the upper-center glint fades.
    fireEvent.pointerMove(input, { clientX: 130, clientY: 51 });
    expect(input.style.getPropertyValue('--bb-input-rim-x')).toBe('60.0%');
    expect(input.style.getPropertyValue('--bb-input-rim-left-strength')).toBe('0.244');
    expect(input.style.getPropertyValue('--bb-input-rim-right-strength')).toBe('0.424');
    expect(input.style.getPropertyValue('--bb-input-rim-top-strength')).toBe('0.101');
    expect(input.style.getPropertyValue('--bb-input-rim-y')).toBe('');

    fireEvent.pointerMove(input, { clientX: 208, clientY: 35 });
    expect(input.style.getPropertyValue('--bb-input-rim-x')).toBe('99.0%');
    expect(input.style.getPropertyValue('--bb-input-rim-right-strength')).toBe('0.982');
    expect(input.style.getPropertyValue('--bb-input-rim-left-strength')).toBe('0.100');
    fireEvent.pointerMove(input, { clientX: 11, clientY: 33 });
    expect(input.style.getPropertyValue('--bb-input-rim-x')).toBe('0.5%');
    expect(input.style.getPropertyValue('--bb-input-rim-left-strength')).toBe('0.991');
    expect(input.style.getPropertyValue('--bb-input-rim-right-strength')).toBe('0.100');
    expect(Number(input.style.getPropertyValue('--bb-input-rim-top-strength'))).toBeLessThan(0.01);

    input.focus();
    expect(input.style.getPropertyValue('--bb-input-rim-x')).toBe('0.5%');
    fireEvent.pointerMove(input, { clientX: 130, clientY: 21 });
    expect(input.style.getPropertyValue('--bb-input-rim-x')).toBe('60.0%');
    expect(input.style.getPropertyValue('--bb-input-rim-left-strength')).toBe('0.244');
    expect(input.style.getPropertyValue('--bb-input-rim-top-strength')).toBe('0.945');
    expect(input.style.getPropertyValue('--bb-input-bloom-x')).toBe('53.00%');
    expect(onPointerMove).toHaveBeenCalledTimes(5);
    fireEvent.pointerLeave(input);
    expect(onPointerLeave).toHaveBeenCalledOnce();
    expect(input.style.getPropertyValue('--bb-input-rim-x')).toBe('');
    expect(input.style.getPropertyValue('--bb-input-rim-top-strength')).toBe('');
    expect(input.style.getPropertyValue('--bb-input-rim-left-strength')).toBe('');
    expect(input.style.getPropertyValue('--bb-input-rim-right-strength')).toBe('');
    expect(input.style.getPropertyValue('--bb-input-bloom-x')).toBe('53.00%');
  });

  it('keeps both corner tints continuous when entering focus diagonally', () => {
    render(<TextInput aria-label="Corner continuity" />);
    const input = screen.getByRole('textbox', { name: 'Corner continuity' });
    vi.spyOn(input, 'getBoundingClientRect').mockReturnValue({
      x: 0,
      y: 0,
      left: 0,
      top: 0,
      right: 200,
      bottom: 32,
      width: 200,
      height: 32,
      toJSON: () => undefined,
    });

    fireEvent.pointerMove(input, { clientX: 1, clientY: 1 });
    const leftBefore = Number(input.style.getPropertyValue('--bb-input-rim-left-strength'));
    const rightBefore = Number(input.style.getPropertyValue('--bb-input-rim-right-strength'));
    input.focus();
    fireEvent.pointerMove(input, { clientX: 2, clientY: 2 });
    const leftAfter = Number(input.style.getPropertyValue('--bb-input-rim-left-strength'));
    const rightAfter = Number(input.style.getPropertyValue('--bb-input-rim-right-strength'));
    expect(Math.abs(leftAfter - leftBefore)).toBeLessThan(0.02);
    expect(Math.abs(rightAfter - rightBefore)).toBeLessThan(0.02);
    expect(leftAfter).toBeGreaterThan(0.9);
    expect(rightAfter).toBeGreaterThanOrEqual(0.1);
    expect(input.style.getPropertyValue('--bb-input-rim-x')).toBe('1.0%');
    // At the upper corner the top highlight is negligible, unlike the lower-corner tint.
    expect(Number(input.style.getPropertyValue('--bb-input-rim-top-strength'))).toBeLessThan(0.02);
    expect(input.style.getPropertyValue('--bb-input-bloom-x')).toBe('35.30%');
  });

  it('keeps the lower rim invariant through the midpoint as the top glint fades smoothly', () => {
    render(<TextInput aria-label="Vertical invariant rim" />);
    const input = screen.getByRole('textbox', { name: 'Vertical invariant rim' });
    vi.spyOn(input, 'getBoundingClientRect').mockReturnValue({
      x: 0,
      y: 0,
      left: 0,
      top: 0,
      right: 200,
      bottom: 32,
      width: 200,
      height: 32,
      toJSON: () => undefined,
    });
    fireEvent.pointerMove(input, { clientX: 100, clientY: 1 });
    const start = [
      input.style.getPropertyValue('--bb-input-rim-x'),
      input.style.getPropertyValue('--bb-input-rim-left-strength'),
      input.style.getPropertyValue('--bb-input-rim-right-strength'),
    ];
    let previousTopStrength = Number(input.style.getPropertyValue('--bb-input-rim-top-strength'));
    for (const clientY of [15.9, 16.1, 31]) {
      fireEvent.pointerMove(input, { clientX: 100, clientY });
      expect([
        input.style.getPropertyValue('--bb-input-rim-x'),
        input.style.getPropertyValue('--bb-input-rim-left-strength'),
        input.style.getPropertyValue('--bb-input-rim-right-strength'),
      ]).toEqual(start);
      const currentTopStrength = Number(
        input.style.getPropertyValue('--bb-input-rim-top-strength'),
      );
      expect(currentTopStrength).toBeLessThan(previousTopStrength);
      previousTopStrength = currentTopStrength;
    }
    expect(start).toEqual(['50.0%', '0.325', '0.325']);
    expect(input.style.getPropertyValue('--bb-input-rim-y')).toBe('');
    expect(input.style.getPropertyValue('--bb-input-rim-bottom-strength')).toBe('');
  });

  it('softly suppresses only the top corners without removing the upper-center glint', () => {
    render(<TextInput aria-label="Top rim corners" />);
    const input = screen.getByRole('textbox', { name: 'Top rim corners' });
    vi.spyOn(input, 'getBoundingClientRect').mockReturnValue({
      x: 0,
      y: 0,
      left: 0,
      top: 0,
      right: 200,
      bottom: 32,
      width: 200,
      height: 32,
      toJSON: () => undefined,
    });
    const at = (x: number) => {
      fireEvent.pointerMove(input, { clientX: x, clientY: 0 });
      return Number(input.style.getPropertyValue('--bb-input-rim-top-strength'));
    };
    expect(at(0)).toBe(0);
    const leftNear = at(1);
    expect(leftNear).toBeGreaterThan(0);
    expect(leftNear).toBeLessThan(0.01);
    expect(at(16)).toBeGreaterThan(leftNear);
    expect(at(32)).toBe(1);
    expect(at(100)).toBe(1);
    expect(at(168)).toBe(1);
    const rightNear = at(199);
    expect(rightNear).toBeLessThan(0.01);
    expect(rightNear).toBeGreaterThan(0);
    expect(at(200)).toBe(0);
    // The lower rim still follows the pointer into both corners.
    expect(input.style.getPropertyValue('--bb-input-rim-x')).toBe('100.0%');
    expect(input.style.getPropertyValue('--bb-input-rim-right-strength')).toBe('1.000');
  });

  it('keeps invalid fields free from hover decor while preserving focused pointer bloom', () => {
    render(<TextInput aria-label="Invalid input" aria-invalid="true" defaultValue="bad" />);
    const input = screen.getByRole('textbox', { name: 'Invalid input' });
    vi.spyOn(input, 'getBoundingClientRect').mockReturnValue({
      x: 10,
      y: 20,
      left: 10,
      top: 20,
      right: 210,
      bottom: 52,
      width: 200,
      height: 32,
      toJSON: () => undefined,
    });
    fireEvent.pointerMove(input, { clientX: 130, clientY: 21 });
    expect(input.style.getPropertyValue('--bb-input-rim-left-strength')).toBe('');
    input.focus();
    fireEvent.pointerMove(input, { clientX: 130, clientY: 21 });
    expect(input.style.getPropertyValue('--bb-input-bloom-x')).toBe('53.00%');
  });

  it('does not track the hover rim on disabled or reduced-motion inputs', () => {
    render(
      <div>
        <TextInput aria-label="Locked rim" disabled />
        <TextInput aria-label="Reduced rim" />
      </div>,
    );
    const locked = screen.getByRole('textbox', { name: 'Locked rim' });
    vi.spyOn(locked, 'getBoundingClientRect').mockReturnValue({
      x: 0,
      y: 0,
      left: 0,
      top: 0,
      right: 200,
      bottom: 32,
      width: 200,
      height: 32,
      toJSON: () => undefined,
    });
    fireEvent.pointerMove(locked, { clientX: 100, clientY: 1 });
    expect(locked.style.getPropertyValue('--bb-input-rim-x')).toBe('');

    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({ matches: true }) as MediaQueryList),
    );
    const reduced = screen.getByRole('textbox', { name: 'Reduced rim' });
    vi.spyOn(reduced, 'getBoundingClientRect').mockReturnValue({
      x: 0,
      y: 0,
      left: 0,
      top: 0,
      right: 200,
      bottom: 32,
      width: 200,
      height: 32,
      toJSON: () => undefined,
    });
    fireEvent.pointerMove(reduced, { clientX: 100, clientY: 1 });
    expect(reduced.style.getPropertyValue('--bb-input-rim-x')).toBe('');
    vi.unstubAllGlobals();
  });

  it('follows the keyboard caret using font metrics and keeps supplied handlers', () => {
    const onKeyUp = vi.fn();
    const onSelect = vi.fn();
    const onInput = vi.fn();
    const measure = vi.fn((value: string) => ({ width: value.length * 10 }));
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
      measureText: measure,
      font: '',
    } as unknown as CanvasRenderingContext2D);
    render(
      <TextInput
        aria-label="Caret search"
        defaultValue="hello"
        onKeyUp={onKeyUp}
        onSelect={onSelect}
        onInput={onInput}
      />,
    );
    const input = screen.getByRole('textbox', { name: 'Caret search' }) as HTMLInputElement;
    vi.spyOn(input, 'getBoundingClientRect').mockReturnValue({
      x: 0,
      y: 0,
      left: 0,
      top: 0,
      right: 200,
      bottom: 32,
      width: 200,
      height: 32,
      toJSON: () => undefined,
    });
    input.focus();
    input.setSelectionRange(0, 0);
    fireEvent.keyUp(input, { key: 'Home' });
    expect(input.style.getPropertyValue('--bb-input-bloom-x')).toBe('35.00%');
    input.setSelectionRange(5, 5);
    fireEvent.keyUp(input, { key: 'End' });
    expect(input.style.getPropertyValue('--bb-input-bloom-x')).toBe('42.50%');
    expect(onKeyUp).toHaveBeenCalledTimes(2);
    expect(measure).toHaveBeenCalled();
    fireEvent.select(input);
    expect(onSelect).toHaveBeenCalled();
    fireEvent.input(input, { target: { value: 'hellos' } });
    expect(onInput).toHaveBeenCalled();
    vi.restoreAllMocks();
  });

  it('leaves the bloom centered for reduced-motion users', () => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({ matches: true }) as MediaQueryList),
    );
    render(<TextInput aria-label="Reduced-motion input" />);
    const input = screen.getByRole('textbox', { name: 'Reduced-motion input' });
    vi.spyOn(input, 'getBoundingClientRect').mockReturnValue({
      x: 0,
      y: 0,
      left: 0,
      top: 0,
      right: 200,
      bottom: 32,
      width: 200,
      height: 32,
      toJSON: () => undefined,
    });
    input.focus();
    fireEvent.pointerMove(input, { clientX: 200 });
    expect(input.style.getPropertyValue('--bb-input-bloom-x')).toBe('');
    vi.unstubAllGlobals();
  });

  it('supports compact and toolbar text-input density without app-local sizing classes', () => {
    render(
      <div>
        <TextInput aria-label="Compact search" compact />
        <TextInput aria-label="Toolbar search" size="sm" />
      </div>,
    );

    const compact = screen.getByRole('textbox', { name: 'Compact search' });
    const toolbar = screen.getByRole('textbox', { name: 'Toolbar search' });
    expect(compact.className).toContain('bb-text-input');
    expect(toolbar.className).toContain('bb-text-input');
    expect(compact.className).toContain('bb-control-compact');
    expect(toolbar.className).toContain('bb-control-toolbar');
  });

  it('supports uncontrolled text input state and composes native and semantic change handlers', () => {
    const onChange = vi.fn();
    const onValueChange = vi.fn();
    render(
      <TextInput
        aria-label="Uncontrolled name"
        defaultValue="Camera"
        onChange={onChange}
        onValueChange={onValueChange}
      />,
    );

    const input = screen.getByRole('textbox', { name: 'Uncontrolled name' });
    fireEvent.change(input, { target: { value: 'Main Camera' } });
    expect(input).toHaveValue('Main Camera');
    expect(onChange).toHaveBeenCalledOnce();
    expect(onValueChange).toHaveBeenCalledWith('Main Camera');
  });

  it('lets a native change handler cancel the semantic text callback', () => {
    const onValueChange = vi.fn();
    render(
      <TextInput
        aria-label="Cancelable name"
        defaultValue="Camera"
        onChange={(event) => event.preventDefault()}
        onValueChange={onValueChange}
      />,
    );

    fireEvent.change(screen.getByRole('textbox', { name: 'Cancelable name' }), {
      target: { value: 'Main Camera' },
    });
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('supports uncontrolled text area state, native props, and textarea refs', () => {
    const ref = createRef<HTMLTextAreaElement>();
    const onChange = vi.fn();
    const onValueChange = vi.fn();
    render(
      <ResizableTextArea
        ref={ref}
        aria-label="Notes"
        data-analytics-id="notes"
        defaultValue="Initial notes"
        onChange={onChange}
        onValueChange={onValueChange}
      />,
    );

    const textarea = screen.getByRole('textbox', { name: 'Notes' });
    expect(ref.current).toBe(textarea);
    expect(textarea).toHaveAttribute('data-analytics-id', 'notes');
    fireEvent.change(textarea, { target: { value: 'Updated notes' } });
    expect(textarea).toHaveValue('Updated notes');
    expect(onChange).toHaveBeenCalledOnce();
    expect(onValueChange).toHaveBeenCalledWith('Updated notes');
  });
});
