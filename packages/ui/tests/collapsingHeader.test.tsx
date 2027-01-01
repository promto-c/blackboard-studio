import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { CollapsingHeader } from '../src';

describe('CollapsingHeader', () => {
  it('keeps the identity and controls separate from the shared decoration', () => {
    vi.stubGlobal('CSS', { supports: () => true, registerProperty() {} });
    try {
      const ref = React.createRef<HTMLElement>();
      render(
        <CollapsingHeader ref={ref} actions={<button>Settings</button>}>
          <h1>Sample app</h1>
        </CollapsingHeader>,
      );
      const header = screen.getByRole('banner');
      expect(header).toBe(ref.current);
      expect(header).toHaveAttribute('data-edge', 'top');
      expect(header).toHaveAttribute('data-blur-width', 'full');
      expect(header.style.getPropertyValue('--bb-header-distance')).toBe('64px');
      expect(header.style.getPropertyValue('--bb-header-scale')).toBe('0.78');
      expect(screen.getByRole('heading')).toBeInTheDocument();
      expect(
        screen.getByRole('button', { name: 'Settings' }).closest('.bb-collapsing-header__actions'),
      ).not.toBeNull();
      expect(header.querySelectorAll('.bb-floating-panel-edge')).toHaveLength(1);
    } finally {
      vi.unstubAllGlobals();
    }
  });
  it('owns one responsive navigation slot before the persistent actions', () => {
    vi.stubGlobal('CSS', { supports: () => true, registerProperty() {} });
    try {
      render(
        <CollapsingHeader
          navigation={<nav aria-label="Destinations" />}
          actions={<button>Settings</button>}
        >
          <h1>App</h1>
        </CollapsingHeader>,
      );
      const header = screen.getByRole('banner');
      expect(header).toHaveAttribute('data-has-navigation', 'true');
      expect(screen.getAllByRole('navigation')).toHaveLength(1);
      expect(
        screen.getByRole('navigation').closest('.bb-collapsing-header__navigation'),
      ).not.toBeNull();
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
