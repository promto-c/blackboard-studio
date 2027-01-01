import { act, fireEvent, render, screen } from '@testing-library/react';
import type { FormEvent } from 'react';
import { describe, expect, it, vi } from 'vitest';
import {
  FrameSlider,
  FrameStatusTracks,
  FrameTransport,
  frameFlagsToRanges,
  frameNumbersToRanges,
  getFrameStatusHits,
  type FrameStatusTrack,
} from '../src';

describe('FrameTransport', () => {
  it('provides bounded first, previous, play, next, and last actions', () => {
    const onFrameChange = vi.fn();
    const onPlayPause = vi.fn();
    render(
      <FrameTransport
        frame={5}
        minFrame={2}
        maxFrame={8}
        onFrameChange={onFrameChange}
        onPlayPause={onPlayPause}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'First frame' }));
    fireEvent.click(screen.getByRole('button', { name: 'Previous frame' }));
    fireEvent.click(screen.getByRole('button', { name: 'Play' }));
    fireEvent.click(screen.getByRole('button', { name: 'Next frame' }));
    fireEvent.click(screen.getByRole('button', { name: 'Last frame' }));

    expect(onFrameChange.mock.calls).toEqual([[2], [4], [6], [8]]);
    expect(onPlayPause).toHaveBeenCalledOnce();
    expect(screen.getByRole('button', { name: 'First frame' })).toHaveAttribute(
      'data-frame-transport-action',
      'first',
    );
    expect(screen.getByRole('button', { name: 'Last frame' })).toHaveAttribute(
      'data-frame-transport-action',
      'last',
    );
  });

  it('accepts a host-owned rich slider without duplicating transport behavior', () => {
    render(
      <FrameTransport
        frame={3}
        minFrame={0}
        maxFrame={10}
        onFrameChange={() => undefined}
        slider={<div data-testid="rich-timeline">cache-aware slider</div>}
      />,
    );

    expect(screen.getByTestId('rich-timeline')).toHaveTextContent('cache-aware slider');
    expect(screen.queryByRole('slider')).not.toBeInTheDocument();
  });
});

describe('FrameStatusTracks', () => {
  it('normalizes sparse frame numbers and boolean flags into contiguous ranges', () => {
    expect(frameNumbersToRanges([5, 3, 4, 9, 9, 100], 3, 10)).toEqual([
      { startFrame: 3, endFrame: 5 },
      { startFrame: 9, endFrame: 9 },
    ]);
    expect(frameFlagsToRanges([false, true, true, false, true], 0, 4)).toEqual([
      { startFrame: 1, endFrame: 2 },
      { startFrame: 4, endFrame: 4 },
    ]);
  });

  it('renders multiple stacked status tracks and resolves all active states for a frame', () => {
    const tracks: FrameStatusTrack[] = [
      {
        id: 'decode',
        label: 'Decode',
        color: '#58aee8',
        segments: [{ startFrame: 0, endFrame: 4, state: 'cached' }],
      },
      {
        id: 'encode',
        label: 'Encode',
        color: '#9a7cf5',
        segments: [
          { startFrame: 2, endFrame: 3, state: 'available', opacity: 0.25 },
          { startFrame: 3, endFrame: 5, state: 'caching', opacity: 0.5 },
        ],
      },
    ];
    const { container } = render(<FrameStatusTracks minFrame={0} maxFrame={5} tracks={tracks} />);

    expect(container.querySelectorAll('[data-frame-status-track]')).toHaveLength(2);
    expect(container.querySelectorAll('[data-state="cached"]')).toHaveLength(1);
    expect(container.querySelectorAll('[data-state="caching"]')).toHaveLength(1);
    expect(getFrameStatusHits(tracks, 3).map((hit) => hit.track.id)).toEqual(['decode', 'encode']);
    expect(getFrameStatusHits(tracks, 5).map((hit) => hit.track.id)).toEqual(['encode']);
  });
});

describe('FrameSlider', () => {
  it('shows the shared tooltip at the pointer frame after a delay and clears it on leave', () => {
    vi.useFakeTimers();
    try {
      render(
        <FrameSlider
          label="Frame"
          value={20}
          minFrame={0}
          maxFrame={100}
          onFrameChange={() => undefined}
          renderHoverContent={(frame) => `Frame ${frame}`}
          hoverDelayMs={100}
        />,
      );
      const slider = screen.getByRole('slider', { name: 'Frame' });
      vi.spyOn(slider, 'getBoundingClientRect').mockReturnValue(new DOMRect(100, 80, 200, 24));
      fireEvent.pointerMove(slider, { clientX: 220, clientY: 90 });
      expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
      act(() => vi.advanceTimersByTime(100));
      const tooltip = screen.getByRole('tooltip');
      expect(tooltip).toHaveTextContent('Frame 60');
      expect(tooltip).toHaveStyle({ left: '220px', top: '72px' });
      expect(tooltip).toHaveClass('bg-gradient-to-b', 'backdrop-blur-xl');
      fireEvent.pointerMove(slider, { clientX: 260, clientY: 90 });
      act(() => vi.advanceTimersByTime(100));
      expect(screen.getByRole('tooltip')).toHaveTextContent('Frame 80');
      fireEvent.pointerLeave(slider);
      expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it('opt-in adaptive density expands during pointer/keyboard scrubbing and resets on release', () => {
    const onInteractionStart = vi.fn();
    const onInteractionEnd = vi.fn();
    const onFrameChange = vi.fn();
    const { container } = render(
      <FrameSlider
        label="Frame"
        density="adaptive"
        value={2}
        minFrame={0}
        maxFrame={10}
        onFrameChange={onFrameChange}
        onInteractionStart={onInteractionStart}
        onInteractionEnd={onInteractionEnd}
        statusTracks={[
          {
            id: 'cache',
            label: 'Cache',
            segments: [{ startFrame: 0, endFrame: 8, state: 'cached' }],
          },
        ]}
      />,
    );
    const root = container.querySelector('.bb-frame-slider');
    const slider = screen.getByRole('slider', { name: 'Frame' });
    expect(root).toHaveClass('bb-frame-slider--adaptive');
    expect(root).not.toHaveClass('bb-frame-slider--scrubbing', 'bb-frame-slider--multi-status');
    expect(container.querySelector('.bb-frame-status-tracks')).toHaveAttribute(
      'data-track-count',
      '1',
    );

    fireEvent.pointerDown(slider, { pointerId: 1, pointerType: 'touch', button: 0 });
    expect(root).toHaveClass('bb-frame-slider--scrubbing');
    fireEvent.input(slider, { target: { value: '6' } });
    expect(onFrameChange).toHaveBeenLastCalledWith(6);
    fireEvent.pointerUp(window, { pointerId: 1, pointerType: 'touch' });
    expect(root).not.toHaveClass('bb-frame-slider--scrubbing');

    fireEvent.pointerDown(slider, { pointerId: 2, pointerType: 'touch', button: 0 });
    fireEvent.pointerCancel(window, { pointerId: 2, pointerType: 'touch' });
    expect(root).not.toHaveClass('bb-frame-slider--scrubbing');

    fireEvent.keyDown(slider, { key: 'ArrowRight' });
    expect(root).toHaveClass('bb-frame-slider--scrubbing');
    fireEvent.keyUp(slider, { key: 'ArrowRight' });
    expect(root).not.toHaveClass('bb-frame-slider--scrubbing');
    expect(onInteractionStart).toHaveBeenCalledTimes(3);
    expect(onInteractionEnd).toHaveBeenCalledTimes(3);
  });

  it('preserves multi-track readability and ordinary slider density by default', () => {
    const props = {
      label: 'Frame',
      value: 2,
      minFrame: 0,
      maxFrame: 5,
      statusTracks: [
        { id: 'cache', label: 'Cache', segments: [] },
        { id: 'tracking', label: 'Tracking', segments: [] },
      ],
      onFrameChange: vi.fn(),
    };
    const { container, rerender } = render(<FrameSlider {...props} />);
    const root = container.querySelector('.bb-frame-slider');
    expect(root).not.toHaveClass('bb-frame-slider--adaptive', 'bb-frame-slider--multi-status');

    rerender(<FrameSlider {...props} density="adaptive" />);
    expect(root).toHaveClass('bb-frame-slider--adaptive', 'bb-frame-slider--multi-status');
    expect(container.querySelector('.bb-frame-status-tracks')).toHaveAttribute(
      'data-track-count',
      '2',
    );

    rerender(<FrameSlider {...props} density="default" />);
    expect(root).not.toHaveClass('bb-frame-slider--adaptive', 'bb-frame-slider--multi-status');
  });

  it('keeps default markers bounded, sorted, deduplicated, and positioned at their frames', () => {
    const { container } = render(
      <FrameSlider
        label="Frame"
        value={2}
        minFrame={0}
        maxFrame={10}
        markers={[10, 4, -1, 0, 4, 11]}
        onFrameChange={() => undefined}
      />,
    );

    const markers = container.querySelectorAll('.bb-frame-slider__marker');
    expect(markers).toHaveLength(3);
    expect(Array.from(markers, (marker) => marker.getAttribute('style'))).toEqual([
      'left: 0%;',
      'left: 40%;',
      'left: 100%;',
    ]);
    expect(container.querySelector('.bb-frame-slider__marker-slot')).not.toBeInTheDocument();
  });

  it('renders custom decorative content for normalized markers without default marker visuals', () => {
    const renderMarker = vi.fn((frame: number) => <span data-marker-frame={frame}>◇</span>);
    const { container } = render(
      <FrameSlider
        label="Frame"
        value={2}
        minFrame={0}
        maxFrame={10}
        markers={[10, 4, -1, 0, 4, 11]}
        renderMarker={renderMarker}
        onFrameChange={() => undefined}
      />,
    );

    expect(renderMarker.mock.calls).toEqual([[0], [4], [10]]);
    expect(container.querySelector('.bb-frame-slider__marker')).not.toBeInTheDocument();
    const slots = container.querySelectorAll('.bb-frame-slider__marker-slot');
    expect(slots).toHaveLength(3);
    expect(slots[0]).toHaveStyle({ left: '0%' });
    expect(slots[1]).toHaveStyle({ left: '40%' });
    expect(slots[2]).toHaveStyle({ left: '100%' });
    for (const slot of slots) expect(slot).toHaveAttribute('aria-hidden', 'true');
  });

  it('retains Shift snapping and native event composition when custom markers render no content', () => {
    const onFrameChange = vi.fn();
    const onPointerDown = vi.fn();
    const onInput = vi.fn((event: FormEvent<HTMLInputElement>) => {
      if (event.currentTarget.value === '8') event.preventDefault();
    });
    render(
      <FrameSlider
        label="Frame"
        value={2}
        minFrame={0}
        maxFrame={12}
        markers={[10, 5, 5, 20]}
        renderMarker={() => null}
        onFrameChange={onFrameChange}
        onPointerDown={onPointerDown}
        onInput={onInput}
      />,
    );

    const slider = screen.getByRole('slider', { name: 'Frame' });
    fireEvent.pointerDown(slider, { shiftKey: true });
    expect(onPointerDown).toHaveBeenCalledOnce();
    fireEvent.input(slider, { target: { value: '7' } });
    expect(onFrameChange).toHaveBeenLastCalledWith(5);
    fireEvent.input(slider, { target: { value: '8' } });
    expect(onInput).toHaveBeenCalledTimes(2);
    expect(onFrameChange).toHaveBeenCalledOnce();
    fireEvent.pointerUp(slider);
    fireEvent.input(slider, { target: { value: '9' } });
    expect(onFrameChange).toHaveBeenLastCalledWith(9);
  });

  it('renders structured multi-track status data without host-owned geometry', () => {
    const tracks: FrameStatusTrack[] = [
      {
        id: 'frame',
        label: 'Frame',
        color: '#58aee8',
        segments: [{ startFrame: 0, endFrame: 5, state: 'cached' }],
      },
      {
        id: 'mask',
        label: 'Mask',
        color: '#43d2b3',
        segments: [{ startFrame: 2, endFrame: 4, state: 'cached' }],
      },
    ];
    const { container } = render(
      <FrameSlider
        label="Frame"
        value={2}
        minFrame={0}
        maxFrame={5}
        statusTracks={tracks}
        onFrameChange={() => undefined}
      />,
    );

    expect(container.querySelectorAll('[data-frame-status-track]')).toHaveLength(2);
  });

  it('uses integer frame changes and Shift snaps to the nearest marker', () => {
    const onFrameChange = vi.fn();
    render(
      <FrameSlider
        label="Frame"
        value={2}
        minFrame={0}
        maxFrame={12}
        markers={[1, 5, 10]}
        onFrameChange={onFrameChange}
      />,
    );

    const slider = screen.getByRole('slider', { name: 'Frame' });
    fireEvent.input(slider, { target: { value: '7' } });
    expect(onFrameChange).toHaveBeenLastCalledWith(7);

    fireEvent.pointerDown(slider, { shiftKey: true });
    fireEvent.input(slider, { target: { value: '7' } });
    expect(onFrameChange).toHaveBeenLastCalledWith(5);
  });
});
