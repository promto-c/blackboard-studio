import { createRef } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { NavigationCardSurface } from '../src';

describe('NavigationCardSurface', () => {
  it('uses translucent glass without gradients, borders or an outer shadow', () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <NavigationCardSurface ref={ref} data-testid="card" className="p-4">
        Recent work
      </NavigationCardSurface>,
    );

    const card = screen.getByTestId('card');
    expect(ref.current).toBe(card);
    expect(card).toHaveClass(
      'rounded-xl',
      'border-0',
      'bg-white/[0.043]',
      'hover:bg-white/[0.074]',
      'backdrop-blur-[14px]',
      'focus-visible:ring-2',
      'p-4',
    );
    expect(card).toHaveClass('bb-soft-surface-elevation');
    expect(card.style.boxShadow).toBe('');
    expect(card.className).not.toMatch(/gradient-|border-white|hover:shadow/);
    expect(card).not.toHaveAttribute('role');
    expect(card).not.toHaveAttribute('aria-pressed');
  });

  it('leaves navigation and nested action behavior to the consumer', () => {
    const onOpen = vi.fn();
    const onAction = vi.fn();
    render(
      <NavigationCardSurface role="button" tabIndex={0} onClick={onOpen} aria-label="Open Work">
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onAction();
          }}
        >
          More
        </button>
      </NavigationCardSurface>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'More' }));
    expect(onAction).toHaveBeenCalledOnce();
    expect(onOpen).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Open Work' }));
    expect(onOpen).toHaveBeenCalledOnce();
  });
});
