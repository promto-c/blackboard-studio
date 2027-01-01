import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Badge, BadgeButton, BadgeLink, Button, InlineNotice } from '../src';

const tones = [
  { tone: 'neutral', noticeTone: 'neutral' },
  { tone: 'success', noticeTone: 'success' },
  { tone: 'warning', noticeTone: 'warning' },
  { tone: 'error', noticeTone: 'error' },
  { tone: 'info', noticeTone: 'info' },
  { tone: 'accent', noticeTone: null },
] as const;

describe('Badge feedback styling', () => {
  it('uses error tone consistently for badges and destructive Buttons', () => {
    const { rerender } = render(<Badge tone="error">Unavailable</Badge>);
    const badge = screen.getByText('Unavailable');
    expect(badge).toHaveAttribute('data-tone', 'error');
    expect(badge).toHaveClass('bb-feedback');

    rerender(<BadgeButton tone="error">Remove</BadgeButton>);
    expect(screen.getByRole('button', { name: 'Remove' })).toHaveAttribute('data-tone', 'error');

    rerender(<Button tone="error">Delete</Button>);
    expect(screen.getByRole('button', { name: 'Delete' })).toHaveClass('bb-action-tone-error');
  });

  it.each(tones)('uses shared semantic $tone styling', ({ tone, noticeTone }) => {
    render(<Badge tone={tone}>Badge value</Badge>);
    const badge = screen.getByText('Badge value');
    expect(badge).toHaveClass('border-0', 'rounded-md', 'bb-feedback');
    expect(badge).toHaveAttribute('data-tone', tone);
    expect(badge.className).not.toMatch(/gradient-|shadow-|\bborder(?!-0)\b/);
    expect(badge.style.boxShadow).toBe('');

    if (noticeTone) {
      render(<InlineNotice tone={noticeTone}>Notice value</InlineNotice>);
      const notice = screen.getByText('Notice value');
      expect(notice).toHaveClass('bb-feedback');
      expect(notice).toHaveAttribute('data-tone', noticeTone);
    }
  });

  it('emphasizes warning status badges without recoloring a composed warning action or other tones', () => {
    const { rerender } = render(<Badge tone="warning">Stale</Badge>);
    expect(screen.getByText('Stale')).toHaveClass('bb-warning-emphasis');
    rerender(<Badge tone="info">Info</Badge>);
    expect(screen.getByText('Info')).not.toHaveClass('bb-warning-emphasis');
    rerender(<BadgeButton tone="warning">Recovery body</BadgeButton>);
    expect(screen.getByRole('button', { name: 'Recovery body' })).not.toHaveClass(
      'bb-warning-emphasis',
    );
  });

  it('defaults static and actionable badges to auto while preserving explicit overrides', () => {
    const { rerender } = render(<Badge tone="warning">Status</Badge>);
    expect(screen.getByText('Status')).toHaveAttribute('data-surface', 'auto');
    rerender(
      <Badge tone="warning" surface="auto">
        Status
      </Badge>,
    );
    expect(screen.getByText('Status')).toHaveAttribute('data-surface', 'auto');
    rerender(
      <Badge tone="warning" surface="glass">
        Status
      </Badge>,
    );
    expect(screen.getByText('Status')).toHaveAttribute('data-surface', 'glass');
    rerender(
      <Badge tone="warning" surface="solid">
        Status
      </Badge>,
    );
    expect(screen.getByText('Status')).toHaveAttribute('data-surface', 'solid');

    rerender(<BadgeButton tone="info">Auto bind</BadgeButton>);
    expect(screen.getByRole('button', { name: 'Auto bind' })).toHaveAttribute(
      'data-surface',
      'auto',
    );
    rerender(
      <BadgeButton tone="info" surface="auto">
        Auto bind
      </BadgeButton>,
    );
    expect(screen.getByRole('button', { name: 'Auto bind' })).toHaveAttribute(
      'data-surface',
      'auto',
    );
    rerender(
      <BadgeButton tone="info" variant="flat">
        Auto bind
      </BadgeButton>,
    );
    expect(screen.getByRole('button', { name: 'Auto bind' })).toHaveAttribute(
      'data-variant',
      'flat',
    );
  });

  it('uses the small badge by default and responds to explicit sizes', () => {
    const { rerender } = render(<Badge>Size</Badge>);
    const badge = screen.getByText('Size');
    const small = badge.className;
    rerender(<Badge size="sm">Size</Badge>);
    expect(badge.className).toBe(small);
    rerender(<Badge size="md">Size</Badge>);
    const medium = badge.className;
    expect(medium).not.toBe(small);
    rerender(<Badge size="lg">Size</Badge>);
    expect(badge.className).not.toBe(medium);
    expect(badge.className).not.toBe(small);
    rerender(
      <Badge size="lg" uppercase>
        Size
      </Badge>,
    );
    expect(badge).toHaveClass('uppercase');
  });

  it.each([
    { size: 'sm', height: 'h-5', font: 'text-[10px]', padding: 'px-2' },
    { size: 'md', height: 'h-6', font: 'text-[10px]', padding: 'px-2' },
    { size: 'lg', height: 'h-7', font: 'text-[11px]', padding: 'px-2.5' },
  ] as const)(
    'uses the independent $size BadgeButton control scale',
    ({ size, height, font, padding }) => {
      render(<BadgeButton size={size}>Action</BadgeButton>);
      const button = screen.getByRole('button', { name: 'Action' });
      expect(button).toHaveAttribute('data-size', size);
      expect(button).toHaveClass(height, font, padding);
    },
  );

  it('keeps badge download links native with the same geometry and appearance', () => {
    render(
      <>
        <BadgeButton size="md" tone="accent">
          Action
        </BadgeButton>
        <BadgeLink size="md" tone="accent" href="/file.zip" download="file.zip">
          Download
        </BadgeLink>
      </>,
    );
    const button = screen.getByRole('button', { name: 'Action' });
    const link = screen.getByRole('link', { name: 'Download' });
    expect(link).toHaveAttribute('href', '/file.zip');
    expect(link).toHaveAttribute('download', 'file.zip');
    for (const attr of ['data-size', 'data-tone', 'data-variant', 'data-surface']) {
      expect(link.getAttribute(attr)).toBe(button.getAttribute(attr));
    }
    expect(link).toHaveClass(...button.className.split(' '));
  });

  it('preserves explicit caller height and typography overrides on BadgeButton', () => {
    render(
      <BadgeButton size="sm" className="h-9 px-3 text-xs">
        Custom
      </BadgeButton>,
    );
    const button = screen.getByRole('button', { name: 'Custom' });
    expect(button).toHaveClass('h-9', 'px-3', 'text-xs');
    expect(button).not.toHaveClass('h-5', 'px-2', 'text-[10px]');
  });

  it('retains ref, props, truncation, layout overrides and explicit style overrides', () => {
    const ref = createRef<HTMLSpanElement>();
    render(
      <Badge
        ref={ref}
        data-testid="badge"
        tone="warning"
        truncate
        shrink
        className="ml-2 text-xs"
        style={{ boxShadow: 'none' }}
      >
        A long status label
      </Badge>,
    );
    const badge = screen.getByTestId('badge');
    expect(ref.current).toBe(badge);
    expect(badge).toHaveClass('ml-2', 'text-xs', 'shrink-0');
    expect(badge).not.toHaveClass('text-[11px]');
    expect(badge.firstElementChild).toHaveClass('truncate');
    expect(badge.style.boxShadow).toBe('none');
  });
});
