import { act, fireEvent, render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { Splitter } from '../src';

class ResizeObserverMock {
  observe() {}
  disconnect() {}
}

beforeAll(() => {
  vi.stubGlobal('ResizeObserver', ResizeObserverMock);
});

afterAll(() => {
  vi.unstubAllGlobals();
});

const rect = (left: number, top: number, width: number, height: number): DOMRect =>
  ({
    left,
    top,
    width,
    height,
    right: left + width,
    bottom: top + height,
    x: left,
    y: top,
    toJSON: () => ({}),
  }) as DOMRect;

describe('Splitter', () => {
  it('covers the full vertical sibling panel, not only its header', () => {
    const onValueChange = vi.fn();
    render(
      <div data-testid="sequence-top-row">
        <div data-testid="sequence-library-panel">
          <div data-testid="sequence-library-header">Library tabs</div>
          <div>Library content</div>
        </div>
        <Splitter
          orientation="vertical"
          label="Media panel"
          min={120}
          max={480}
          value={272}
          onValueChange={onValueChange}
        />
        <div>Monitors</div>
      </div>,
    );

    const parent = screen.getByTestId('sequence-top-row');
    const panel = screen.getByTestId('sequence-library-panel');
    const header = screen.getByTestId('sequence-library-header');
    const separator = screen.getByRole('separator', { name: 'Resize media panel' });
    const rail = separator.parentElement!;
    vi.spyOn(parent, 'getBoundingClientRect').mockReturnValue(rect(0, 48, 1200, 520));
    vi.spyOn(panel, 'getBoundingClientRect').mockReturnValue(rect(0, 48, 272, 520));
    vi.spyOn(header, 'getBoundingClientRect').mockReturnValue(rect(0, 48, 272, 36));

    fireEvent.resize(window);
    expect(rail).toHaveStyle({ top: '0px', height: '520px' });
    fireEvent.pointerDown(separator, { button: 0, clientX: 272, clientY: 475 });
    fireEvent.pointerMove(window, { clientX: 300, clientY: 475 });
    fireEvent.pointerUp(window, { clientX: 300, clientY: 475 });
    expect(onValueChange).toHaveBeenLastCalledWith(300);
  });

  it('covers the full horizontal monitor row, not only its left column', () => {
    const onValueChange = vi.fn();
    render(
      <div data-testid="sequence-workspace">
        <div data-testid="sequence-monitor-row">
          <div data-testid="sequence-library-column">Library</div>
          <div>Monitors</div>
        </div>
        <Splitter
          orientation="horizontal"
          direction={-1}
          label="Sequence timeline"
          min={160}
          max={650}
          value={280}
          onValueChange={onValueChange}
        />
        <div>Timeline</div>
      </div>,
    );

    const parent = screen.getByTestId('sequence-workspace');
    const row = screen.getByTestId('sequence-monitor-row');
    const column = screen.getByTestId('sequence-library-column');
    const separator = screen.getByRole('separator', { name: 'Resize sequence timeline' });
    const rail = separator.parentElement!;
    vi.spyOn(parent, 'getBoundingClientRect').mockReturnValue(rect(0, 0, 1200, 720));
    vi.spyOn(row, 'getBoundingClientRect').mockReturnValue(rect(0, 48, 1200, 390));
    vi.spyOn(column, 'getBoundingClientRect').mockReturnValue(rect(0, 48, 272, 390));

    fireEvent.resize(window);
    expect(rail).toHaveStyle({ left: '0px', width: '1200px' });
    fireEvent.pointerDown(separator, { button: 0, clientX: 900, clientY: 438 });
    fireEvent.pointerMove(window, { clientX: 900, clientY: 410 });
    fireEvent.pointerUp(window, { clientX: 900, clientY: 410 });
    expect(onValueChange).toHaveBeenLastCalledWith(308);
  });

  it('falls back to a visible child only when the adjacent wrapper has no bounds', () => {
    render(
      <div data-testid="workspace">
        <div data-testid="wrapper">
          <div data-testid="visible-content">Visible content</div>
        </div>
        <Splitter
          orientation="vertical"
          label="Overlay"
          min={80}
          max={400}
          value={200}
          onValueChange={() => {}}
        />
      </div>,
    );
    const parent = screen.getByTestId('workspace');
    const wrapper = screen.getByTestId('wrapper');
    const child = screen.getByTestId('visible-content');
    const separator = screen.getByRole('separator', { name: 'Resize overlay' });
    vi.spyOn(parent, 'getBoundingClientRect').mockReturnValue(rect(0, 0, 1000, 700));
    vi.spyOn(wrapper, 'getBoundingClientRect').mockReturnValue(rect(0, 0, 0, 0));
    vi.spyOn(child, 'getBoundingClientRect').mockReturnValue(rect(0, 90, 240, 410));

    fireEvent.resize(window);
    expect(separator.parentElement).toHaveStyle({ top: '90px', height: '410px' });
  });

  it('forwards its separator ref and native props while reporting keyboard changes and commits', () => {
    const ref = createRef<HTMLDivElement>();
    const onKeyDown = vi.fn();
    const onValueChange = vi.fn();
    const onValueCommit = vi.fn();
    render(
      <Splitter
        ref={ref}
        data-analytics-id="sidebar-splitter"
        label="Sidebar"
        max={400}
        min={100}
        orientation="vertical"
        value={240}
        onKeyDown={onKeyDown}
        onValueChange={onValueChange}
        onValueCommit={onValueCommit}
      />,
    );

    const separator = screen.getByRole('separator', { name: 'Resize sidebar' });
    expect(ref.current).toBe(separator);
    expect(separator).toHaveAttribute('aria-orientation', 'vertical');
    expect(separator).toHaveAttribute('aria-valuenow', '240');
    expect(separator).toHaveAttribute('data-analytics-id', 'sidebar-splitter');

    fireEvent.keyDown(separator, { key: 'ArrowRight' });
    expect(onKeyDown).toHaveBeenCalledOnce();
    expect(onValueChange).toHaveBeenCalledWith(248);
    expect(onValueCommit).toHaveBeenCalledWith(248);
  });

  it('keeps a two-axis junction anchored to the measured splitter rail', () => {
    render(
      <div data-testid="workspace">
        <div data-testid="panel">
          <div data-testid="panel-header">Header</div>
          <div>Body</div>
        </div>
        <Splitter
          label="Panel"
          orientation="vertical"
          min={100}
          max={400}
          value={240}
          onValueChange={() => {}}
          endAdornment={
            <div data-testid="rail-end" className="pointer-events-none absolute -bottom-1">
              <button type="button" data-testid="junction" className="pointer-events-auto">
                Junction
              </button>
            </div>
          }
        />
      </div>,
    );
    const workspace = screen.getByTestId('workspace');
    const panel = screen.getByTestId('panel');
    const header = screen.getByTestId('panel-header');
    const separator = screen.getByRole('separator', { name: 'Resize panel' });
    const rail = separator.parentElement!;
    vi.spyOn(workspace, 'getBoundingClientRect').mockReturnValue(rect(0, 0, 1000, 640));
    vi.spyOn(panel, 'getBoundingClientRect').mockReturnValue(rect(0, 0, 240, 640));
    vi.spyOn(header, 'getBoundingClientRect').mockReturnValue(rect(0, 0, 240, 40));

    fireEvent.resize(window);
    expect(rail).toHaveClass('z-30', 'pointer-events-none');
    expect(rail).toHaveStyle({ top: '0px', height: '640px' });
    expect(screen.getByTestId('junction').closest('[data-testid="rail-end"]')?.parentElement).toBe(
      rail,
    );
    expect(separator).toHaveClass('h-full');
    expect(screen.getByTestId('junction')).toHaveClass('pointer-events-auto');
  });

  it('keeps resize feedback accessible without rendering hover tooltips', () => {
    render(
      <Splitter
        label="Sidebar"
        max={400}
        min={100}
        orientation="vertical"
        title="Resize sidebar"
        value={240}
        onValueChange={() => {}}
      />,
    );

    const separator = screen.getByRole('separator', { name: 'Resize sidebar' });
    expect(separator).toHaveAttribute('aria-valuetext', '240px');
    expect(separator).not.toHaveAttribute('title');
    expect(screen.queryByText('240px')).toBeNull();
  });

  it('supports large keyboard steps, bounds, and explicit reset values', () => {
    const onValueChange = vi.fn();
    const onValueCommit = vi.fn();
    render(
      <Splitter
        direction={-1}
        label="Timeline"
        largeStep={30}
        max={300}
        min={100}
        orientation="horizontal"
        resetValue={180}
        value={110}
        onValueChange={onValueChange}
        onValueCommit={onValueCommit}
      />,
    );
    const separator = screen.getByRole('separator', { name: 'Resize timeline' });

    fireEvent.keyDown(separator, { key: 'ArrowDown', shiftKey: true });
    expect(onValueChange).toHaveBeenLastCalledWith(100);
    fireEvent.doubleClick(separator);
    expect(onValueChange).toHaveBeenLastCalledWith(180);
    expect(onValueCommit).toHaveBeenLastCalledWith(180);
  });

  it('reports pointer preview changes and a final commit', () => {
    const onValueChange = vi.fn();
    const onValueCommit = vi.fn();
    render(
      <div>
        <div>Panel</div>
        <Splitter
          label="Panel"
          max={300}
          min={100}
          orientation="vertical"
          value={200}
          onValueChange={onValueChange}
          onValueCommit={onValueCommit}
        />
      </div>,
    );
    const separator = screen.getByRole('separator', { name: 'Resize panel' });

    fireEvent.pointerDown(separator, { button: 0, clientX: 20, clientY: 10 });
    expect(separator).toHaveAttribute('data-dragging');
    fireEvent.pointerMove(window, { clientX: 45, clientY: 10 });
    expect(onValueChange).toHaveBeenLastCalledWith(225);
    fireEvent.pointerUp(window, { clientX: 45, clientY: 10 });
    expect(onValueCommit).toHaveBeenLastCalledWith(225);
    expect(separator).not.toHaveAttribute('data-dragging');
  });

  it('preserves the distance glow while requiring a steady hover to reveal the grip', () => {
    vi.useFakeTimers();
    try {
      render(
        <Splitter
          label="Sidebar"
          max={400}
          min={100}
          orientation="vertical"
          value={240}
          onValueChange={() => {}}
        />,
      );
      const separator = screen.getByRole('separator', { name: 'Resize sidebar' });
      vi.spyOn(separator, 'getBoundingClientRect').mockReturnValue({
        left: 96,
        right: 112,
        top: 0,
        bottom: 200,
        width: 16,
        height: 200,
        x: 96,
        y: 0,
        toJSON: () => ({}),
      });
      const line = separator.firstElementChild as HTMLElement;
      const grip = separator.querySelector('[data-splitter-grip]') as HTMLElement;

      fireEvent.pointerMove(window, { pointerType: 'mouse', clientX: 104, clientY: 55 });
      expect(separator).not.toHaveAttribute('data-handle-ready');
      expect(separator).toHaveClass('cursor-default');
      expect(grip).toHaveStyle({ opacity: '0' });
      expect(Number(line.style.opacity)).toBeGreaterThan(0);

      act(() => vi.advanceTimersByTime(100));
      fireEvent.pointerMove(window, { pointerType: 'mouse', clientX: 125, clientY: 55 });
      act(() => vi.advanceTimersByTime(220));
      expect(separator).not.toHaveAttribute('data-handle-ready');
      expect(Number(line.style.opacity)).toBeGreaterThan(0);

      fireEvent.pointerMove(window, { pointerType: 'mouse', clientX: 104, clientY: 55 });
      act(() => vi.advanceTimersByTime(220));
      expect(separator).toHaveAttribute('data-handle-ready');
      expect(separator).toHaveClass('cursor-col-resize');
      expect(grip).toHaveStyle({ opacity: '1' });

      fireEvent.pointerMove(window, { pointerType: 'mouse', clientX: 125, clientY: 55 });
      expect(separator).not.toHaveAttribute('data-handle-ready');
      expect(separator).toHaveClass('cursor-default');
      expect(grip).toHaveStyle({ opacity: '0' });
    } finally {
      vi.useRealTimers();
    }
  });

  it('restarts the reveal delay when the cursor moves more than five pixels', () => {
    vi.useFakeTimers();
    try {
      render(
        <Splitter
          label="Timeline"
          max={300}
          min={100}
          orientation="horizontal"
          value={200}
          onValueChange={() => {}}
        />,
      );
      const separator = screen.getByRole('separator', { name: 'Resize timeline' });
      vi.spyOn(separator, 'getBoundingClientRect').mockReturnValue({
        left: 0,
        right: 300,
        top: 92,
        bottom: 108,
        width: 300,
        height: 16,
        x: 0,
        y: 92,
        toJSON: () => ({}),
      });

      fireEvent.pointerMove(window, { pointerType: 'mouse', clientX: 60, clientY: 100 });
      act(() => vi.advanceTimersByTime(170));
      fireEvent.pointerMove(window, { pointerType: 'mouse', clientX: 66, clientY: 100 });
      act(() => vi.advanceTimersByTime(170));
      expect(separator).not.toHaveAttribute('data-handle-ready');
      act(() => vi.advanceTimersByTime(50));
      expect(separator).toHaveAttribute('data-handle-ready');
      expect(separator).toHaveClass('cursor-row-resize');
    } finally {
      vi.useRealTimers();
    }
  });

  it('reveals independent grips where horizontal and vertical splitters intersect', () => {
    vi.useFakeTimers();
    try {
      render(
        <>
          <Splitter
            label="Horizontal"
            max={300}
            min={100}
            orientation="horizontal"
            value={200}
            onValueChange={() => {}}
          />
          <Splitter
            label="Vertical"
            max={300}
            min={100}
            orientation="vertical"
            value={200}
            onValueChange={() => {}}
          />
        </>,
      );
      const horizontal = screen.getByRole('separator', { name: 'Resize horizontal' });
      const vertical = screen.getByRole('separator', { name: 'Resize vertical' });
      vi.spyOn(horizontal, 'getBoundingClientRect').mockReturnValue({
        left: 0,
        right: 200,
        top: 92,
        bottom: 108,
        width: 200,
        height: 16,
        x: 0,
        y: 92,
        toJSON: () => ({}),
      });
      vi.spyOn(vertical, 'getBoundingClientRect').mockReturnValue({
        left: 92,
        right: 108,
        top: 0,
        bottom: 200,
        width: 16,
        height: 200,
        x: 92,
        y: 0,
        toJSON: () => ({}),
      });
      fireEvent.pointerMove(window, { pointerType: 'mouse', clientX: 100, clientY: 100 });
      act(() => vi.advanceTimersByTime(220));
      expect(horizontal).toHaveAttribute('data-handle-ready');
      expect(vertical).toHaveAttribute('data-handle-ready');

      fireEvent.pointerMove(window, { pointerType: 'mouse', clientX: 130, clientY: 100 });
      expect(horizontal).toHaveAttribute('data-handle-ready');
      expect(vertical).not.toHaveAttribute('data-handle-ready');
    } finally {
      vi.useRealTimers();
    }
  });

  it('resizes immediately when dragged but ignores sub-threshold pointer movement', () => {
    const onValueChange = vi.fn();
    const onValueCommit = vi.fn();
    render(
      <Splitter
        label="Sidebar"
        max={400}
        min={100}
        orientation="vertical"
        value={200}
        onValueChange={onValueChange}
        onValueCommit={onValueCommit}
      />,
    );
    const separator = screen.getByRole('separator', { name: 'Resize sidebar' });
    fireEvent.pointerDown(separator, { button: 0, clientX: 20, clientY: 10 });
    expect(separator).toHaveAttribute('data-dragging');
    expect(separator).toHaveClass('cursor-col-resize');
    fireEvent.pointerMove(window, { clientX: 22, clientY: 10 });
    fireEvent.pointerUp(window, { clientX: 22, clientY: 10 });
    expect(onValueChange).not.toHaveBeenCalled();
    expect(onValueCommit).not.toHaveBeenCalled();

    fireEvent.pointerDown(separator, { button: 0, clientX: 20, clientY: 10 });
    fireEvent.pointerMove(window, { clientX: 30, clientY: 10 });
    fireEvent.pointerUp(window, { clientX: 30, clientY: 10 });
    expect(onValueChange).toHaveBeenLastCalledWith(210);
    expect(onValueCommit).toHaveBeenLastCalledWith(210);
  });

  it('removes disabled splitters from keyboard interaction', () => {
    const onValueChange = vi.fn();
    render(
      <Splitter
        disabled
        label="Disabled panel"
        max={300}
        min={100}
        orientation="vertical"
        value={200}
        onValueChange={onValueChange}
      />,
    );
    const separator = screen.getByRole('separator', { name: 'Resize disabled panel' });

    expect(separator).toHaveAttribute('aria-disabled', 'true');
    expect(separator).toHaveAttribute('tabindex', '-1');
    fireEvent.keyDown(separator, { key: 'ArrowRight' });
    fireEvent.pointerDown(separator, { button: 0, clientX: 20, clientY: 10 });
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('keeps keyboard resizing available when ResizeObserver is unavailable', () => {
    vi.stubGlobal('ResizeObserver', undefined);
    const onValueChange = vi.fn();

    render(
      <Splitter
        label="Fallback panel"
        max={300}
        min={100}
        orientation="vertical"
        value={200}
        onValueChange={onValueChange}
      />,
    );

    const separator = screen.getByRole('separator', { name: 'Resize fallback panel' });
    fireEvent.keyDown(separator, { key: 'ArrowRight' });
    expect(onValueChange).toHaveBeenCalledWith(208);

    vi.stubGlobal('ResizeObserver', ResizeObserverMock);
  });
});
