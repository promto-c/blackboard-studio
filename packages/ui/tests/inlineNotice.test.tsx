import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { InlineNotice, type InlineNoticeTone } from '../src';

const tones: InlineNoticeTone[] = ['error', 'warning', 'success', 'info', 'neutral'];

describe('InlineNotice', () => {
  it.each(tones)('uses shared $tone semantic styling', (tone) => {
    render(<InlineNotice tone={tone}>Feedback</InlineNotice>);
    const notice = screen.getByText('Feedback');
    expect(notice).toHaveClass('bb-feedback', 'border-0', 'rounded-lg');
    expect(notice).toHaveAttribute('data-tone', tone);
    expect(notice).toHaveAttribute('data-surface', 'auto');
    expect(notice.className).not.toMatch(/gradient-|shadow-|border-[a-z]+-/);
    expect(notice.style.boxShadow).toBe('');
  });

  it.each(tones)('supports opt-in glass $tone without changing semantics', (tone) => {
    const ref = createRef<HTMLDivElement>();
    render(
      <InlineNotice tone={tone} surface="glass" role="status" ref={ref} data-testid="notice">
        Feedback
      </InlineNotice>,
    );
    const notice = screen.getByRole('status');
    expect(notice).toHaveAttribute('data-tone', tone);
    expect(notice).toHaveAttribute('data-surface', 'glass');
    expect(ref.current).toBe(notice);
    expect(notice).toHaveClass('bb-feedback', 'border-0');
    expect(notice).not.toHaveAttribute('surface');
    expect(notice.style.opacity).toBe('');
  });

  it.each(tones)('uses Panel-style auto appearance for $tone without changing role', (tone) => {
    render(
      <InlineNotice tone={tone} surface="auto" role="status">
        Auto feedback
      </InlineNotice>,
    );
    const element = screen.getByRole('status');
    expect(element).toHaveAttribute('data-tone', tone);
    expect(element).toHaveAttribute('data-surface', 'auto');
    expect(element).not.toHaveAttribute('surface');
    expect(element.style.opacity).toBe('');
  });

  it.each(tones)('keeps explicit solid $tone opaque', (tone) => {
    render(
      <InlineNotice tone={tone} surface="solid">
        Opaque guidance
      </InlineNotice>,
    );
    const notice = screen.getByText('Opaque guidance');
    expect(notice).toHaveAttribute('data-tone', tone);
    expect(notice).toHaveAttribute('data-surface', 'solid');
  });

  it('defaults to informational auto when no tone is provided', () => {
    render(<InlineNotice>Informational guidance</InlineNotice>);
    expect(screen.getByText('Informational guidance')).toHaveAttribute('data-surface', 'auto');
  });

  it('forwards attributes, ref, content, and supports local density overrides', () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <InlineNotice
        tone="error"
        role="alert"
        ref={ref}
        className="mt-3 p-3 text-xs"
        data-testid="notice"
      >
        Error <strong>details</strong>
      </InlineNotice>,
    );
    const notice = screen.getByRole('alert');
    expect(ref.current).toBe(notice);
    expect(notice).toHaveAttribute('data-testid', 'notice');
    expect(notice).toHaveClass('p-3', 'text-xs');
    expect(screen.getByText('details')).toBeInTheDocument();
  });

  it('allows an explicit inline style override without changing the preset', () => {
    render(<InlineNotice style={{ boxShadow: 'none' }}>Custom elevation</InlineNotice>);
    expect(screen.getByText('Custom elevation').style.boxShadow).toBe('none');
  });
});
