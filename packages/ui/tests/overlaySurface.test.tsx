import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { OverlaySurface } from '../src';

describe('OverlaySurface', () => {
  it('uses the compact neutral HUD surface by default, without positioning or interaction rules', () => {
    render(<OverlaySurface data-testid="hud">F1042</OverlaySurface>);
    const surface = screen.getByTestId('hud');
    expect(surface).toHaveClass('bb-overlay-hud', 'border-0', 'rounded-lg');
    expect(surface).toHaveClass('bb-soft-surface-elevation');
    expect(surface.style.boxShadow).toBe('');
    expect(surface.className).not.toMatch(/absolute|pointer-events|shadow-lg|backdrop-blur/);
  });

  it('keeps captions high-contrast with preserved line breaks and forwarded language', () => {
    render(
      <OverlaySurface variant="caption" lang="en" data-testid="caption">
        {'First line\nSecond line'}
      </OverlaySurface>,
    );
    const surface = screen.getByTestId('caption');
    expect(surface).toHaveClass(
      'bg-[#0d0e11]/[0.88]',
      'text-[#ffffff]',
      'whitespace-pre-line',
      'text-sm',
      'border-0',
    );
    expect(surface).toHaveAttribute('lang', 'en');
    expect(surface).toHaveTextContent('First line Second line');
  });

  it.each(['warning', 'error'] as const)(
    'reuses the $tone feedback tone with media opacity',
    (tone) => {
      render(
        <OverlaySurface variant="feedback" tone={tone} role="alert">
          Playback warning
        </OverlaySurface>,
      );
      const surface = screen.getByRole('alert');
      expect(surface).toHaveClass('bb-feedback', 'bb-overlay-feedback', 'border-0');
      expect(surface).toHaveAttribute('data-tone', tone);
      expect(surface.style.getPropertyValue('--tw-bg-opacity')).toBe('');
      expect(surface).toHaveClass('bb-soft-surface-elevation');
      expect(surface.style.boxShadow).toBe('');
    },
  );

  it('forwards positioning, attributes, ref, and style overrides without owning playback behavior', () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <OverlaySurface
        ref={ref}
        variant="hud"
        className="absolute left-3 px-1.5 text-primary-100"
        data-testid="positioned-overlay"
        style={{ left: 12, boxShadow: 'none' }}
        aria-hidden="true"
      >
        + Key
      </OverlaySurface>,
    );
    const surface = screen.getByTestId('positioned-overlay');
    expect(ref.current).toBe(surface);
    expect(surface).toHaveAttribute('aria-hidden', 'true');
    expect(surface).toHaveClass('absolute', 'left-3', 'px-1.5', 'text-primary-100');
    expect(surface).toHaveStyle({ left: '12px', boxShadow: 'none' });
  });
});
