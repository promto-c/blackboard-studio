import { fireEvent, render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { ChoiceSurface } from '../src';

describe('ChoiceSurface', () => {
  it('uses the canonical borderless elevation and immediately invokes the choice', () => {
    const onClick = vi.fn();
    const ref = createRef<HTMLButtonElement>();
    render(
      <ChoiceSurface ref={ref} onClick={onClick} className="p-4" aria-label="Reference Import">
        Reference Import
      </ChoiceSurface>,
    );
    const button = screen.getByRole('button', { name: 'Reference Import' });
    expect(button).toBe(ref.current);
    expect(button).toHaveAttribute('type', 'button');
    expect(button).not.toHaveAttribute('aria-pressed');
    expect(button).not.toHaveAttribute('data-recommended');
    expect(button).toHaveClass('rounded-xl', 'border-0', 'bg-white/[0.035]', 'p-4');
    expect(button).toHaveClass('focus-visible:ring-2');
    expect(button.className).not.toMatch(/border-primary|ring-inset|shadow-\[/);
    expect(button).toHaveClass('bb-soft-surface-elevation');
    expect(button.style.boxShadow).toBe('');
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('treats a recommendation as a suggestion, not a persistent selection', () => {
    render(
      <ChoiceSurface recommended data-testid="suggested" style={{ marginTop: 6 }}>
        <span>Image Set</span>
        <span>Recommended</span>
      </ChoiceSurface>,
    );
    const button = screen.getByTestId('suggested');
    expect(button).toHaveAttribute('data-recommended', 'true');
    expect(button).not.toHaveAttribute('aria-pressed');
    expect(button).toHaveClass('bg-primary-500/[0.115]', 'hover:bg-primary-500/[0.15]');
    expect(button).not.toHaveClass('bg-white/[0.035]');
    expect(button).toHaveStyle({ marginTop: '6px' });
    expect(button).toHaveClass('bb-soft-surface-elevation');
    expect(button.style.boxShadow).toBe('');
    expect(button.querySelector('svg')).toBeNull();
  });

  it('preserves native disabled behavior and forwards styling overrides', () => {
    const onClick = vi.fn();
    render(
      <ChoiceSurface disabled onClick={onClick} className="p-3" style={{ boxShadow: 'none' }}>
        Reference unavailable
      </ChoiceSurface>,
    );
    const button = screen.getByRole('button');
    expect(button).toBeDisabled();
    expect(button).toHaveClass('disabled:cursor-not-allowed', 'disabled:opacity-45');
    expect(button.style.boxShadow).toBe('none');
    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });
});
