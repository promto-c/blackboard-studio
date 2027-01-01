import { act, fireEvent, render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Splitter, SplitterIntersection, type SplitterJunctionTopology } from '../src';

const bounds = (left: number, top: number, width: number, height: number): DOMRect =>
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

afterEach(() => {
  vi.useRealTimers();
  document.body.style.cursor = '';
  document.body.style.userSelect = '';
});

describe('SplitterIntersection', () => {
  const junctionCases: Array<{
    topology: SplitterJunctionTopology;
    horizontal: string[];
    vertical: string[];
  }> = [
    { topology: 'cross', horizontal: ['left-0', 'w-full'], vertical: ['top-0', 'h-full'] },
    { topology: 'up', horizontal: ['left-0', 'w-full'], vertical: ['top-0', 'h-1/2'] },
    { topology: 'down', horizontal: ['left-0', 'w-full'], vertical: ['bottom-0', 'h-1/2'] },
    { topology: 'left', horizontal: ['left-0', 'w-1/2'], vertical: ['top-0', 'h-full'] },
    { topology: 'right', horizontal: ['right-0', 'w-1/2'], vertical: ['top-0', 'h-full'] },
  ];

  it.each(junctionCases)(
    'draws the minimal $topology junction without an extra branch or legacy capsule',
    ({ topology, horizontal, vertical }) => {
      render(
        <SplitterIntersection
          label="Resize intersecting panes"
          junctionTopology={topology}
          xValue={240}
          xMin={100}
          xMax={400}
          onXValueChange={() => {}}
          yValue={180}
          yMin={80}
          yMax={300}
          onYValueChange={() => {}}
        />,
      );
      const intersection = screen.getByRole('button', { name: 'Resize intersecting panes' });
      const grip = intersection.querySelector('[data-splitter-grip]') as HTMLElement;
      const horizontalLine = grip.querySelector('[data-grip-horizontal]') as HTMLElement;
      const verticalLine = grip.querySelector('[data-grip-vertical]') as HTMLElement;
      expect(grip).toHaveAttribute('data-grip-topology', topology);
      expect(grip).toHaveStyle({ opacity: '0' });
      expect(grip).toHaveClass('h-6', 'w-6');
      expect(grip.children).toHaveLength(2);
      expect(horizontalLine).toHaveClass(...horizontal);
      expect(verticalLine).toHaveClass(...vertical);
      expect(horizontalLine).toHaveClass('h-[3px]', 'rounded-full');
      expect(verticalLine).toHaveClass('w-[3px]', 'rounded-full');
      expect(intersection).toHaveClass('h-6', 'w-6');
    },
  );

  it('updates the junction shape as panels reconfigure without replacing the hit target', () => {
    const props = {
      label: 'Resize workspace panes',
      xValue: 240,
      xMin: 100,
      xMax: 400,
      onXValueChange: vi.fn(),
      yValue: 180,
      yMin: 80,
      yMax: 300,
      onYValueChange: vi.fn(),
    };
    const { rerender } = render(<SplitterIntersection {...props} junctionTopology="up" />);
    const intersection = screen.getByRole('button', { name: 'Resize workspace panes' });
    const grip = intersection.querySelector('[data-splitter-grip]') as HTMLElement;
    expect(grip.querySelector('[data-grip-vertical]')).toHaveClass('top-0', 'h-1/2');

    rerender(<SplitterIntersection {...props} junctionTopology="down" />);
    expect(screen.getByRole('button', { name: 'Resize workspace panes' })).toBe(intersection);
    expect(grip).toHaveAttribute('data-grip-topology', 'down');
    expect(grip.querySelector('[data-grip-vertical]')).toHaveClass('bottom-0', 'h-1/2');
    expect(grip.querySelector('[data-grip-vertical]')).not.toHaveClass('top-0');

    rerender(<SplitterIntersection {...props} junctionTopology="cross" />);
    expect(grip.querySelector('[data-grip-vertical]')).toHaveClass('top-0', 'h-full');

    fireEvent.pointerDown(intersection, { button: 0, clientX: 100, clientY: 100 });
    fireEvent.pointerMove(window, { clientX: 110, clientY: 120 });
    fireEvent.pointerUp(window, { clientX: 110, clientY: 120 });
    expect(props.onXValueChange).toHaveBeenLastCalledWith(250);
    expect(props.onYValueChange).toHaveBeenLastCalledWith(200);
  });

  it('infers the real pane geometry automatically and reacts when a crossing becomes a T', () => {
    render(
      <div data-workspace-shell="">
        <div
          role="separator"
          aria-label="Vertical divider"
          data-orientation="vertical"
          data-testid="vertical-rail"
        />
        <div
          role="separator"
          aria-label="Horizontal divider"
          data-orientation="horizontal"
          data-testid="horizontal-rail"
        />
        <SplitterIntersection
          label="Resize Composite panes"
          xValue={240}
          xMin={100}
          xMax={400}
          onXValueChange={() => {}}
          yValue={280}
          yMin={80}
          yMax={500}
          yDirection={-1}
          onYValueChange={() => {}}
        />
      </div>,
    );
    const junction = screen.getByRole('button', { name: 'Resize Composite panes' });
    const grip = junction.querySelector('[data-splitter-grip]') as HTMLElement;
    const vertical = screen.getByTestId('vertical-rail');
    const horizontal = screen.getByTestId('horizontal-rail');

    vi.spyOn(junction, 'getBoundingClientRect').mockReturnValue(bounds(88, 88, 24, 24));
    const verticalBounds = vi
      .spyOn(vertical, 'getBoundingClientRect')
      .mockReturnValue(bounds(92, 0, 16, 100));
    const horizontalBounds = vi
      .spyOn(horizontal, 'getBoundingClientRect')
      .mockReturnValue(bounds(0, 92, 200, 16));

    fireEvent.resize(window);
    expect(grip).toHaveAttribute('data-grip-topology', 'up');
    expect(grip.querySelector('[data-grip-vertical]')).toHaveClass('top-0', 'h-1/2');

    // Add a divider below: the same intersection must become a four-way cross.
    verticalBounds.mockReturnValue(bounds(92, 0, 16, 200));
    fireEvent.resize(window);
    expect(grip).toHaveAttribute('data-grip-topology', 'cross');
    expect(grip.querySelector('[data-grip-vertical]')).toHaveClass('top-0', 'h-full');

    // Remove the top half: the same control becomes a downward T.
    verticalBounds.mockReturnValue(bounds(92, 100, 16, 100));
    fireEvent.resize(window);
    expect(grip).toHaveAttribute('data-grip-topology', 'down');

    // Split the left/right layout instead, with the vertical rail continuous.
    verticalBounds.mockReturnValue(bounds(92, 0, 16, 200));
    horizontalBounds.mockReturnValue(bounds(0, 92, 100, 16));
    fireEvent.resize(window);
    expect(grip).toHaveAttribute('data-grip-topology', 'left');
    expect(grip.querySelector('[data-grip-horizontal]')).toHaveClass('w-1/2');
    expect(grip).toHaveStyle({ opacity: '0' });
    expect(junction).toHaveClass('h-6', 'w-6');
  });

  function renderIntersection({
    onXValueChange = vi.fn(),
    onYValueChange = vi.fn(),
  }: {
    onXValueChange?: (value: number) => void;
    onYValueChange?: (value: number) => void;
  } = {}) {
    render(
      <SplitterIntersection
        label="Resize left dock and timeline"
        xValue={240}
        xMin={100}
        xMax={400}
        onXValueChange={onXValueChange}
        yValue={180}
        yMin={80}
        yMax={300}
        yDirection={-1}
        onYValueChange={onYValueChange}
        resetXValue={260}
        resetYValue={200}
      />,
    );
    const intersection = screen.getByRole('button', {
      name: 'Resize left dock and timeline',
    });
    vi.spyOn(intersection, 'getBoundingClientRect').mockReturnValue(bounds(88, 88, 24, 24));
    return { intersection, onXValueChange, onYValueChange };
  }

  it('renders just a quiet two-axis grip, without the legacy dots, glow, or tooltip', () => {
    const { intersection } = renderIntersection();
    expect(intersection).not.toHaveAttribute('title');
    expect(intersection).toHaveClass('cursor-default');
    expect(intersection.querySelectorAll('[data-splitter-grip]')).toHaveLength(1);
    expect(intersection.querySelectorAll('[data-splitter-grip] > div')).toHaveLength(2);
    expect(intersection.querySelector('[data-splitter-grip]')).toHaveStyle({ opacity: '0' });
    expect(intersection).not.toHaveAttribute('data-handle-ready');
  });

  it('reveals only after a still 220ms hover, never on a quick pass', () => {
    vi.useFakeTimers();
    const { intersection } = renderIntersection();
    fireEvent.pointerMove(window, { pointerType: 'mouse', clientX: 100, clientY: 100 });
    act(() => vi.advanceTimersByTime(130));
    fireEvent.pointerMove(window, { pointerType: 'mouse', clientX: 126, clientY: 100 });
    act(() => vi.advanceTimersByTime(220));
    expect(intersection).not.toHaveAttribute('data-handle-ready');

    fireEvent.pointerMove(window, { pointerType: 'mouse', clientX: 100, clientY: 100 });
    act(() => vi.advanceTimersByTime(220));
    expect(intersection).toHaveAttribute('data-handle-ready');
    expect(intersection).toHaveClass('cursor-nwse-resize');
    expect(intersection.querySelector('[data-splitter-grip]')).toHaveStyle({ opacity: '1' });

    fireEvent.pointerMove(window, { pointerType: 'mouse', clientX: 120, clientY: 100 });
    expect(intersection).not.toHaveAttribute('data-handle-ready');
    expect(intersection).toHaveClass('cursor-default');
  });

  it('drags both dimensions at once without resizing on a small click', () => {
    const onXValueChange = vi.fn();
    const onYValueChange = vi.fn();
    const { intersection } = renderIntersection({ onXValueChange, onYValueChange });

    fireEvent.pointerDown(intersection, { button: 0, clientX: 100, clientY: 100 });
    expect(intersection).toHaveAttribute('data-dragging');
    expect(intersection.querySelector('[data-splitter-grip]')).toHaveStyle({ opacity: '1' });
    expect(document.body.style.cursor).toBe('nwse-resize');
    fireEvent.pointerMove(window, { clientX: 101, clientY: 101 });
    fireEvent.pointerUp(window, { pointerType: 'mouse', clientX: 101, clientY: 101 });
    expect(onXValueChange).not.toHaveBeenCalled();
    expect(onYValueChange).not.toHaveBeenCalled();
    expect(document.body.style.cursor).toBe('');

    fireEvent.pointerDown(intersection, { button: 0, clientX: 100, clientY: 100 });
    fireEvent.pointerMove(window, { clientX: 130, clientY: 120 });
    fireEvent.pointerUp(window, { pointerType: 'mouse', clientX: 130, clientY: 120 });
    expect(onXValueChange).toHaveBeenLastCalledWith(270);
    expect(onYValueChange).toHaveBeenLastCalledWith(160);
    expect(intersection).not.toHaveAttribute('data-dragging');
  });

  it('converts monitor split movement to percentages and commits both axes only on release', () => {
    const measurementRef = createRef<HTMLDivElement>();
    const onXValueChange = vi.fn();
    const onXValueCommit = vi.fn();
    const onYValueChange = vi.fn();
    const onYValueCommit = vi.fn();

    render(
      <div ref={measurementRef}>
        <SplitterIntersection
          label="Resize monitors and timeline"
          xValue={50}
          xMin={30}
          xMax={70}
          xUnit="percent"
          xMeasurementRef={measurementRef}
          onXValueChange={onXValueChange}
          onXValueCommit={onXValueCommit}
          yValue={180}
          yMin={80}
          yMax={300}
          yDirection={-1}
          onYValueChange={onYValueChange}
          onYValueCommit={onYValueCommit}
        />
      </div>,
    );
    vi.spyOn(measurementRef.current!, 'getBoundingClientRect').mockReturnValue(
      bounds(0, 0, 800, 400),
    );
    const junction = screen.getByRole('button', { name: 'Resize monitors and timeline' });
    fireEvent.pointerDown(junction, { button: 0, clientX: 400, clientY: 200 });
    fireEvent.pointerMove(window, { clientX: 440, clientY: 180 });

    expect(onXValueChange).toHaveBeenLastCalledWith(55);
    expect(onYValueChange).toHaveBeenLastCalledWith(200);
    expect(onXValueCommit).not.toHaveBeenCalled();
    expect(onYValueCommit).not.toHaveBeenCalled();

    fireEvent.pointerUp(window, { clientX: 440, clientY: 180 });
    expect(onXValueCommit).toHaveBeenCalledExactlyOnceWith(55);
    expect(onYValueCommit).toHaveBeenCalledExactlyOnceWith(200);
  });

  it('supports right-anchored inspector resizing and rolls back cancelled drags', () => {
    const onXValueChange = vi.fn();
    const onXValueCommit = vi.fn();
    const onYValueChange = vi.fn();
    const onYValueCommit = vi.fn();
    render(
      <SplitterIntersection
        label="Resize inspector and timeline"
        xValue={288}
        xMin={248}
        xMax={480}
        xDirection={-1}
        onXValueChange={onXValueChange}
        onXValueCommit={onXValueCommit}
        yValue={280}
        yMin={180}
        yMax={520}
        yDirection={-1}
        onYValueChange={onYValueChange}
        onYValueCommit={onYValueCommit}
      />,
    );

    const junction = screen.getByRole('button', { name: 'Resize inspector and timeline' });
    fireEvent.pointerDown(junction, { button: 0, clientX: 600, clientY: 300 });
    fireEvent.pointerMove(window, { clientX: 576, clientY: 280 });
    expect(onXValueChange).toHaveBeenLastCalledWith(312);
    expect(onYValueChange).toHaveBeenLastCalledWith(300);
    fireEvent.pointerCancel(window);
    expect(onXValueChange).toHaveBeenLastCalledWith(288);
    expect(onYValueChange).toHaveBeenLastCalledWith(280);
    expect(onXValueCommit).not.toHaveBeenCalled();
    expect(onYValueCommit).not.toHaveBeenCalled();

    fireEvent.pointerDown(junction, { button: 0, clientX: 600, clientY: 300 });
    fireEvent.pointerMove(window, { clientX: 576, clientY: 280 });
    fireEvent.pointerUp(window, { clientX: 576, clientY: 280 });
    expect(onXValueCommit).toHaveBeenLastCalledWith(312);
    expect(onYValueCommit).toHaveBeenLastCalledWith(300);
  });

  it('persists keyboard changes and reset values for both axes when callbacks are supplied', () => {
    const onXValueCommit = vi.fn();
    const onYValueCommit = vi.fn();
    render(
      <SplitterIntersection
        label="Resize crossing"
        xValue={50}
        xMin={30}
        xMax={70}
        xUnit="percent"
        onXValueChange={() => {}}
        onXValueCommit={onXValueCommit}
        yValue={280}
        yMin={180}
        yMax={520}
        yDirection={-1}
        onYValueChange={() => {}}
        onYValueCommit={onYValueCommit}
        resetXValue={45}
        resetYValue={320}
      />,
    );
    const junction = screen.getByRole('button', { name: 'Resize crossing' });
    fireEvent.keyDown(junction, { key: 'ArrowRight' });
    expect(onXValueCommit).toHaveBeenLastCalledWith(52);
    fireEvent.keyDown(junction, { key: 'ArrowUp' });
    expect(onYValueCommit).toHaveBeenLastCalledWith(288);
    fireEvent.doubleClick(junction);
    expect(onXValueCommit).toHaveBeenLastCalledWith(45);
    expect(onYValueCommit).toHaveBeenLastCalledWith(320);
  });

  it('supports arrow keys and double-click reset for both axes', () => {
    const onXValueChange = vi.fn();
    const onYValueChange = vi.fn();
    const { intersection } = renderIntersection({ onXValueChange, onYValueChange });
    fireEvent.keyDown(intersection, { key: 'ArrowRight' });
    fireEvent.keyDown(intersection, { key: 'ArrowUp', shiftKey: true });
    expect(onXValueChange).toHaveBeenCalledWith(248);
    expect(onYValueChange).toHaveBeenCalledWith(204);
    fireEvent.doubleClick(intersection);
    expect(onXValueChange).toHaveBeenLastCalledWith(260);
    expect(onYValueChange).toHaveBeenLastCalledWith(200);
    fireEvent.keyDown(intersection, { key: 'Enter' });
    expect(onXValueChange).toHaveBeenLastCalledWith(260);
    expect(onYValueChange).toHaveBeenLastCalledWith(200);
  });

  it('shows independent cursor-tracking glow lines at the rail junction even when grips are masked', () => {
    render(
      <>
        <div>
          <div>Left panel</div>
          <Splitter
            label="Left dock"
            orientation="vertical"
            value={240}
            min={100}
            max={400}
            onValueChange={() => {}}
            interactionRange={{ end: 0.88 }}
          />
        </div>
        <div>
          <div>Timeline</div>
          <Splitter
            label="Timeline"
            orientation="horizontal"
            value={180}
            min={80}
            max={300}
            onValueChange={() => {}}
            interactionRange={{ start: 0.12 }}
          />
        </div>
      </>,
    );
    const v = screen.getByRole('separator', { name: 'Resize left dock' });
    const h = screen.getByRole('separator', { name: 'Resize timeline' });
    vi.spyOn(v, 'getBoundingClientRect').mockReturnValue(bounds(232, 0, 16, 100));
    vi.spyOn(h, 'getBoundingClientRect').mockReturnValue(bounds(0, 92, 400, 16));

    fireEvent.pointerMove(window, { pointerType: 'mouse', clientX: 240, clientY: 100 });
    const vLine = v.firstElementChild as HTMLElement;
    const hLine = h.firstElementChild as HTMLElement;
    expect(Number(vLine.style.opacity)).toBeGreaterThan(0);
    expect(Number(hLine.style.opacity)).toBeGreaterThan(0);
    expect(vLine.style.backgroundImage).toContain('linear-gradient(');
    expect(hLine.style.backgroundImage).toContain('linear-gradient(');
    expect(vLine.style.backgroundImage).toContain('45, 212, 191');
    expect(hLine.style.backgroundImage).toContain('45, 212, 191');
    expect(v.querySelector('[data-splitter-grip]')).toHaveStyle({ opacity: '0' });
  });
});
