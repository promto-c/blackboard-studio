import { render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DocumentScrollbar } from '../src';
import { getScrollbarThumbGeometry } from '../src/scrollbarThumb';

const media = (matches: boolean) => ({
  matches,
  addEventListener: vi.fn(),
  removeEventListener: vi.fn(),
});

afterEach(() => {
  vi.unstubAllGlobals();
  for (const key of ['clientHeight', 'scrollHeight'])
    Reflect.deleteProperty(document.documentElement, key);
});

describe('DocumentScrollbar', () => {
  it('shares proportional thumb metrics and clamps overscroll', () => {
    expect(getScrollbarThumbGeometry(100, 100, 0).size).toBe(0);
    const start = getScrollbarThumbGeometry(500, 1500, -20);
    const end = getScrollbarThumbGeometry(500, 1500, 1500);
    expect(start.offset).toBe(0);
    expect(end.offset).toBe(end.travel);
    expect(start.size).toBe(end.size);
  });

  it('adds the overlay without wrapping document content and restores native scrollbar on unmount', () => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => media(true)),
    );
    Object.defineProperty(document.documentElement, 'clientHeight', {
      configurable: true,
      value: 500,
    });
    Object.defineProperty(document.documentElement, 'scrollHeight', {
      configurable: true,
      value: 1500,
    });
    const { container, unmount } = render(<DocumentScrollbar />);
    expect(document.documentElement).toHaveAttribute('data-bb-document-scrollbar');
    expect(container.querySelector('[data-document-scrollbar]')).toHaveClass('fixed', 'w-0.5');
    expect(container.querySelector('[data-scroll-viewport]')).toBeNull();
    unmount();
    expect(document.documentElement).not.toHaveAttribute('data-bb-document-scrollbar');
  });

  it('keeps native scrolling on touch or forced-colors devices', () => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => media(false)),
    );
    const { container } = render(<DocumentScrollbar />);
    expect(container.querySelector('[data-document-scrollbar]')).toBeNull();
    expect(document.documentElement).not.toHaveAttribute('data-bb-document-scrollbar');
  });
});
