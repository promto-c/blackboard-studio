import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { FloatingNavigation } from '../src/FloatingNavigation';
const items = [
  { value: 'studio', label: 'Studio', icon: <svg /> },
  { value: 'library', label: 'Library', icon: <svg /> },
];
describe('FloatingNavigation', () => {
  it('shares one active page, destination actions and responsive inline mode', () => {
    const changed = vi.fn();
    render(
      <FloatingNavigation items={items} value="studio" onValueChange={changed} desktop="inline" />,
    );
    const nav = screen.getByRole('navigation', { name: 'Main navigation' });
    expect(nav).toHaveAttribute('data-desktop', 'inline');
    expect(screen.getByRole('button', { name: 'Studio' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('button', { name: 'Library' })).not.toHaveAttribute('aria-current');
    fireEvent.click(screen.getByRole('button', { name: 'Library' }));
    expect(changed).toHaveBeenCalledWith('library');
  });
  it('keeps disabled items unavailable and native shell explicitly reset', () => {
    const changed = vi.fn();
    render(
      <FloatingNavigation
        items={[items[0]!, { ...items[1]!, disabled: true }]}
        value="studio"
        onValueChange={changed}
      />,
    );
    const b = screen.getByRole('button', { name: 'Library' });
    expect(b).toBeDisabled();
    expect(b).toHaveClass('appearance-none', 'border-0', 'bg-transparent');
    fireEvent.click(b);
    expect(changed).not.toHaveBeenCalled();
  });
  it('opts into the shared scroll edge only when the navigation owns the backdrop', () => {
    const props = { items, value: 'studio', onValueChange: vi.fn() };
    const { rerender } = render(<FloatingNavigation {...props} scrollEdge />);
    const nav = screen.getByRole('navigation');
    const button = screen.getByRole('button', { name: 'Studio' });
    expect(nav.querySelectorAll('.bb-floating-panel-edge')).toHaveLength(1);
    expect(nav.querySelector('.bb-floating-navigation__backdrop')).toHaveAttribute(
      'data-blur-width',
      'full',
    );
    rerender(<FloatingNavigation {...props} scrollEdge blurWidth="panel" />);
    expect(nav.querySelector('.bb-floating-navigation__backdrop')).toHaveAttribute(
      'data-blur-width',
      'panel',
    );
    expect(nav.querySelector('.bb-floating-navigation__backdrop')).toHaveClass(
      'bb-floating-backdrop-host',
    );
    rerender(<FloatingNavigation {...props} />);
    expect(nav.querySelector('.bb-floating-panel-edge')).toBeNull();
    expect(screen.getByRole('button', { name: 'Studio' })).toBe(button);
  });
  it('only fades root scroll edges when requested and active', () => {
    vi.stubGlobal('CSS', { supports: () => true, registerProperty() {} });
    try {
      const props = { items, value: 'studio', onValueChange: vi.fn() };
      const { rerender } = render(<FloatingNavigation {...props} scrollEdge fadeAtScrollEnd />);
      expect(
        screen.getByRole('navigation').querySelector('.bb-floating-navigation__backdrop'),
      ).toHaveAttribute('data-fade-at-scroll-end', 'true');
      rerender(<FloatingNavigation {...props} fadeAtScrollEnd />);
      expect(
        screen.getByRole('navigation').querySelector('.bb-floating-navigation__backdrop'),
      ).toBeNull();
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
