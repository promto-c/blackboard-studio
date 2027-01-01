import { fireEvent, render, screen } from '@testing-library/react';
import { createRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { RangeSlider, Slider } from '../src';

describe('Slider', () => {
  it('supports controlled live-change and keyboard commit semantics', () => {
    const onValueChange = vi.fn();
    const onValueCommit = vi.fn();

    function Harness() {
      const [value, setValue] = useState(4);
      return (
        <Slider
          label="Exposure"
          value={value}
          min={0}
          max={10}
          onValueChange={(nextValue) => {
            setValue(nextValue);
            onValueChange(nextValue);
          }}
          onValueCommit={onValueCommit}
        />
      );
    }

    render(<Harness />);
    const slider = screen.getByRole('slider', { name: 'Exposure' });
    fireEvent.keyDown(slider, { key: 'ArrowRight' });
    fireEvent.input(slider, { target: { value: '5' } });

    expect(onValueChange).toHaveBeenLastCalledWith(5);
    expect((slider as HTMLInputElement).value).toBe('5');
    expect(onValueCommit).not.toHaveBeenCalled();

    fireEvent.keyUp(slider, { key: 'ArrowRight' });
    expect(onValueCommit).toHaveBeenCalledOnce();
    expect(onValueCommit).toHaveBeenLastCalledWith(5);
  });

  it('supports uncontrolled state and commits pointer interactions once', () => {
    const onValueChange = vi.fn();
    const onValueCommit = vi.fn();
    const onInteractionStart = vi.fn();
    const onInteractionEnd = vi.fn();

    render(
      <Slider
        label="Opacity"
        defaultValue={2}
        min={0}
        max={10}
        onValueChange={onValueChange}
        onValueCommit={onValueCommit}
        onInteractionStart={onInteractionStart}
        onInteractionEnd={onInteractionEnd}
      />,
    );

    const slider = screen.getByRole('slider', { name: 'Opacity' });
    expect((slider as HTMLInputElement).value).toBe('2');

    fireEvent.pointerDown(slider, { button: 0, pointerId: 1 });
    fireEvent.input(slider, { target: { value: '7' } });
    expect((slider as HTMLInputElement).value).toBe('7');
    expect(onValueChange).toHaveBeenLastCalledWith(7);
    expect(onValueCommit).not.toHaveBeenCalled();

    fireEvent.pointerUp(window, { pointerId: 1 });
    expect(onValueCommit).toHaveBeenCalledOnce();
    expect(onValueCommit).toHaveBeenLastCalledWith(7);
    expect(onInteractionStart).toHaveBeenCalledOnce();
    expect(onInteractionEnd).toHaveBeenCalledOnce();
  });

  it('keeps disabled sliders inert', () => {
    const onValueChange = vi.fn();
    const onValueCommit = vi.fn();
    render(
      <Slider
        label="Gain"
        defaultValue={1}
        min={0}
        max={10}
        disabled
        onValueChange={onValueChange}
        onValueCommit={onValueCommit}
      />,
    );
    const disabledSlider = screen.getByRole('slider', { name: 'Gain' });
    expect(disabledSlider).toBeDisabled();
    fireEvent.input(disabledSlider, { target: { value: '8' } });
    expect(onValueChange).not.toHaveBeenCalled();
    expect(onValueCommit).not.toHaveBeenCalled();
  });

  it('keeps the historical min-to-value fill when no accent origin is provided', () => {
    const { container } = render(<Slider label="Legacy" value={75} min={0} max={100} />);
    const track = container.querySelector<HTMLElement>('.glass-slider-container');

    expect(track).not.toBeNull();
    expect(track?.style.getPropertyValue('--slider-fill-percent')).toBe('75%');
    expect(track?.style.getPropertyValue('--slider-value-ratio')).toBe('0.75');
    expect(container.querySelector('[data-slider-accent-range]')).toBeNull();
    expect(container.querySelector('[data-slider-accent-origin-marker]')).toBeNull();
  });

  it('colors only the interval between the semantic origin and the current value', () => {
    const { container, rerender } = render(
      <Slider label="Contrast" value={75} min={0} max={100} accentOrigin={50} />,
    );
    const track = container.querySelector<HTMLElement>('.glass-slider-container');
    const getAccent = () => container.querySelector<HTMLElement>('[data-slider-accent-range]');
    const getMarker = () =>
      container.querySelector<HTMLElement>('[data-slider-accent-origin-marker]');

    expect(track?.style.getPropertyValue('--slider-fill-percent')).toBe('0%');
    expect(track?.style.getPropertyValue('--slider-value-ratio')).toBe('0.75');
    expect(track).toHaveAttribute('data-slider-accent-origin', '');
    expect(getAccent()?.style.left).toBe('50%');
    expect(getAccent()?.style.width).toBe('25%');
    expect(getMarker()?.style.left).toBe('50%');

    rerender(<Slider label="Contrast" value={25} min={0} max={100} accentOrigin={50} />);

    expect(getAccent()?.style.left).toBe('25%');
    expect(getAccent()?.style.width).toBe('25%');
    expect(getMarker()?.style.left).toBe('50%');
  });

  it('does not draw an unnecessary origin marker at a track edge', () => {
    const { container } = render(
      <Slider label="Radius" value={40} min={0} max={100} accentOrigin={0} />,
    );

    expect(container.querySelector('[data-slider-accent-range]')).not.toBeNull();
    expect(container.querySelector('[data-slider-accent-origin-marker]')).toBeNull();
  });

  it('preserves the overflow visualization while the value is in overflow state', () => {
    const { container } = render(
      <Slider
        label="Iterations"
        value={11}
        min={0}
        max={10}
        step={1}
        accentOrigin={5}
        overflowLabel="∞"
      />,
    );
    const track = container.querySelector<HTMLElement>('.glass-slider-container');

    expect(track?.className).toContain('glass-slider-overflow');
    expect(track?.style.getPropertyValue('--slider-fill-percent')).toBe('100%');
    expect(track?.style.getPropertyValue('--slider-value-ratio')).toBe('1');
    expect(container.querySelector('[data-slider-accent-range]')).toBeNull();
    expect(container.querySelector('[data-slider-accent-origin-marker]')).toBeNull();
  });

  it('reserves an explicit lower endpoint without treating fine numeric values as special', () => {
    const onValueChange = vi.fn();
    const { rerender, container } = render(
      <Slider
        label="Sigma"
        value={0}
        min={0.001}
        max={1}
        step={0.001}
        lowerEndpoint={{ value: 0, label: 'Auto' }}
        onValueChange={onValueChange}
      />,
    );
    const slider = screen.getByRole('slider', { name: 'Sigma' });
    expect(slider).toHaveAttribute('min', '0');
    expect(slider).toHaveAttribute('aria-valuetext', 'Auto');
    expect(container.querySelector('[data-slider-lower-endpoint]')).not.toBeNull();
    fireEvent.input(slider, { target: { value: '0.001' } });
    expect(onValueChange).toHaveBeenLastCalledWith(0.001);
    rerender(
      <Slider
        label="Sigma"
        value={0.00001}
        min={0.001}
        max={1}
        step={0.001}
        lowerEndpoint={{ value: 0, label: 'Auto' }}
        onValueChange={onValueChange}
      />,
    );
    expect(slider).toHaveValue('0.001');
    expect(slider).toHaveAttribute('aria-valuetext', '0.00001');
    expect(container.querySelector('[data-slider-lower-endpoint]')).toBeNull();
    fireEvent.input(slider, { target: { value: '0' } });
    expect(onValueChange).toHaveBeenLastCalledWith(0);
  });

  it('preserves native range props, ref, consumer events, and track composition', () => {
    const ref = createRef<HTMLInputElement>();
    const onInput = vi.fn();
    const onValueChange = vi.fn();
    const { container } = render(
      <Slider
        ref={ref}
        label="Frame"
        value={2}
        min={0}
        max={10}
        name="frame"
        data-testid="frame-slider"
        rootClassName="timeline-slider-root"
        className="timeline-slider-input"
        trackOverlay={<span data-testid="frame-cache-overlay" />}
        onInput={onInput}
        onValueChange={onValueChange}
      />,
    );

    const slider = screen.getByTestId('frame-slider');
    expect(ref.current).toBe(slider);
    expect(slider).toHaveAttribute('name', 'frame');
    expect(slider).toHaveClass('glass-slider', 'timeline-slider-input');
    expect(container.querySelector('.bb-slider')).toHaveClass('timeline-slider-root');
    expect(screen.getByTestId('frame-cache-overlay')).toBeInTheDocument();

    fireEvent.input(slider, { target: { value: '3' } });
    expect(onInput).toHaveBeenCalledOnce();
    expect(onValueChange).toHaveBeenCalledWith(3);
  });

  it('ends an active pointer lifecycle when unmounted', () => {
    const onInteractionStart = vi.fn();
    const onInteractionEnd = vi.fn();
    const { unmount } = render(
      <Slider
        label="Scale"
        defaultValue={1}
        onInteractionStart={onInteractionStart}
        onInteractionEnd={onInteractionEnd}
      />,
    );

    fireEvent.pointerDown(screen.getByRole('slider', { name: 'Scale' }), {
      button: 0,
      pointerId: 1,
    });
    unmount();

    expect(onInteractionStart).toHaveBeenCalledOnce();
    expect(onInteractionEnd).toHaveBeenCalledOnce();
  });
});

describe('RangeSlider', () => {
  it('supports uncontrolled state with live-change and keyboard commit semantics', () => {
    const onValueChange = vi.fn();
    const onValueCommit = vi.fn();

    render(
      <RangeSlider
        label="Saturation"
        defaultValue={[0.2, 0.8]}
        step={0.1}
        onValueChange={onValueChange}
        onValueCommit={onValueCommit}
      />,
    );

    const low = screen.getByRole('slider', { name: 'Saturation low' });
    fireEvent.keyDown(low, { key: 'ArrowRight' });

    expect(onValueChange).toHaveBeenLastCalledWith([0.3, 0.8]);
    expect(onValueCommit).toHaveBeenLastCalledWith([0.3, 0.8]);
    expect(screen.getByRole('slider', { name: 'Saturation low' })).toHaveAttribute(
      'aria-valuenow',
      '0.3',
    );
  });

  it('supports controlled values and commits whole-range pointer drags', () => {
    const onValueCommit = vi.fn();
    const onInteractionStart = vi.fn();
    const onInteractionEnd = vi.fn();

    function Harness() {
      const [value, setValue] = useState<[number, number]>([0.2, 0.6]);
      return (
        <RangeSlider
          label="Hue"
          value={value}
          step={0.1}
          onValueChange={setValue}
          onValueCommit={onValueCommit}
          onInteractionStart={onInteractionStart}
          onInteractionEnd={onInteractionEnd}
        />
      );
    }

    const { container } = render(<Harness />);
    const fill = container.querySelector<HTMLElement>('[data-range-fill]')!;
    const track = fill.parentElement as HTMLElement;
    vi.spyOn(track, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      right: 100,
      top: 0,
      bottom: 18,
      width: 100,
      height: 18,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });
    Object.defineProperties(track, {
      setPointerCapture: { value: vi.fn() },
      hasPointerCapture: { value: vi.fn(() => true) },
      releasePointerCapture: { value: vi.fn() },
    });

    fireEvent.pointerDown(fill, { button: 0, pointerId: 1, clientX: 30 });
    fireEvent.pointerMove(track, { pointerId: 1, clientX: 50 });
    expect(onValueCommit).not.toHaveBeenCalled();
    fireEvent.pointerUp(track, { pointerId: 1, clientX: 50 });

    expect(onValueCommit).toHaveBeenCalledOnce();
    expect(onValueCommit).toHaveBeenLastCalledWith([0.4, 0.8]);
    expect(onInteractionStart).toHaveBeenCalledOnce();
    expect(onInteractionEnd).toHaveBeenCalledOnce();
  });

  it('prevents either handle from crossing the configured minimum gap', () => {
    const onValueChange = vi.fn();
    render(
      <RangeSlider
        label="Clip"
        value={[0.4, 0.5]}
        step={0.1}
        minGap={0.1}
        onValueChange={onValueChange}
      />,
    );

    fireEvent.keyDown(screen.getByRole('slider', { name: 'Clip low' }), {
      key: 'ArrowRight',
    });
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('keeps disabled handles inert', () => {
    const onValueChange = vi.fn();
    const onValueCommit = vi.fn();
    render(
      <RangeSlider
        label="Clip"
        defaultValue={[0.2, 0.8]}
        disabled
        onValueChange={onValueChange}
        onValueCommit={onValueCommit}
      />,
    );

    const low = screen.getByRole('slider', { name: 'Clip low' });
    expect(low).toBeDisabled();
    fireEvent.keyDown(low, { key: 'ArrowRight' });
    expect(onValueChange).not.toHaveBeenCalled();
    expect(onValueCommit).not.toHaveBeenCalled();
  });
});

it('cancels a pointer preview once and ignores a different pointer releasing', () => {
  const cancel = vi.fn();
  const commit = vi.fn();
  render(
    <Slider
      label="Opacity"
      defaultValue={100}
      onInteractionCancel={cancel}
      onValueCommit={commit}
    />,
  );
  const slider = screen.getByRole('slider', { name: 'Opacity' });
  fireEvent.pointerDown(slider, { pointerId: 1 });
  fireEvent.input(slider, { target: { value: '40' } });
  fireEvent.pointerDown(slider, { pointerId: 2 });
  fireEvent.pointerUp(window, { pointerId: 2 });
  fireEvent.pointerCancel(window, { pointerId: 1 });
  fireEvent.pointerUp(window, { pointerId: 1 });
  expect(cancel).toHaveBeenCalledOnce();
  expect(commit).not.toHaveBeenCalled();
});
