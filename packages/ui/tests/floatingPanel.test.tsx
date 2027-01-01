import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { FloatingPanel } from '../src';

describe('FloatingPanel', () => {
  it('defaults to a sticky bottom panel and keeps decorative layers out of interaction', () => {
    const action = vi.fn();
    const ref = React.createRef<HTMLDivElement>();
    render(
      <FloatingPanel ref={ref} role="region" aria-label="Preview" className="host">
        <button onClick={action}>Play</button>
      </FloatingPanel>,
    );
    const panel = screen.getByRole('region', { name: 'Preview' });
    expect(panel).toBe(ref.current);
    expect(panel).toHaveAttribute('data-edge', 'bottom');
    expect(panel).toHaveAttribute('data-position', 'sticky');
    expect(panel).toHaveAttribute('data-blur-width', 'full');
    expect(panel).not.toHaveAttribute('data-fade-at-scroll-end');
    expect(panel).toHaveClass('bb-floating-panel', 'host');
    expect(panel.querySelector('.bb-floating-panel-surface')).toHaveClass('bb-panel-island');
    expect(panel.querySelectorAll('[aria-hidden="true"]')).toHaveLength(1);
    expect(panel.querySelectorAll('.bb-floating-panel-edge > span')).toHaveLength(3);
    fireEvent.click(screen.getByRole('button', { name: 'Play' }));
    expect(action).toHaveBeenCalledOnce();
  });

  it('supports a top fixed panel and native attributes with one explicit offset', () => {
    render(
      <FloatingPanel
        edge="top"
        position="fixed"
        blurWidth="panel"
        offset={24}
        data-testid="top"
        surfaceClassName="controls"
        style={{ width: 320 }}
      >
        Top controls
      </FloatingPanel>,
    );
    const panel = screen.getByTestId('top');
    expect(panel).toHaveAttribute('data-edge', 'top');
    expect(panel).toHaveAttribute('data-position', 'fixed');
    expect(panel).toHaveAttribute('data-blur-width', 'panel');
    expect(panel.style.getPropertyValue('--bb-floating-panel-offset')).toBe('24px');
    expect(panel.style.width).toBe('320px');
    expect(panel.querySelector('.bb-floating-panel-surface')).toHaveClass('controls');
  });

  it('allows responsive CSS offsets and string lengths without duplicating the surface', () => {
    const { rerender } = render(
      <FloatingPanel data-testid="panel" offset="1rem">
        Content
      </FloatingPanel>,
    );
    const panel = screen.getByTestId('panel');
    expect(panel.style.getPropertyValue('--bb-floating-panel-offset')).toBe('1rem');
    rerender(<FloatingPanel data-testid="panel">Content</FloatingPanel>);
    expect(panel.style.getPropertyValue('--bb-floating-panel-offset')).toBe('');
    expect(panel.querySelectorAll('.bb-floating-panel-surface')).toHaveLength(1);
  });
  it('opts into root scroll fade only on the bottom edge', () => {
    vi.stubGlobal('CSS', { supports: () => true, registerProperty() {} });
    try {
      const { rerender } = render(
        <FloatingPanel fadeAtScrollEnd data-testid="fade">
          Bottom
        </FloatingPanel>,
      );
      expect(screen.getByTestId('fade')).toHaveAttribute('data-fade-at-scroll-end', 'true');
      rerender(
        <FloatingPanel edge="top" fadeAtScrollEnd data-testid="fade">
          Top
        </FloatingPanel>,
      );
      expect(screen.getByTestId('fade')).not.toHaveAttribute('data-fade-at-scroll-end');
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
