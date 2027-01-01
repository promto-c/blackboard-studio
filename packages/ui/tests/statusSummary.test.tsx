import { render, screen, within } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { StatusSummaryGroup, StatusSurface } from '../src';

describe('StatusSummaryGroup', () => {
  it('renders both categories in one borderless, elevated surface', () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <StatusSummaryGroup
        ref={ref}
        sections={[
          {
            title: 'Connection',
            rows: [
              { label: 'Network', value: 'Online', tone: 'success' },
              { label: 'Offline', value: 'Preparing', tone: 'warning' },
            ],
          },
          {
            title: 'Storage',
            rows: [
              { label: 'Stored', value: 'Pending', tone: 'warning' },
              { label: 'Shell', value: '0 B' },
            ],
          },
        ]}
      />,
    );

    const connection = screen.getByRole('region', { name: 'Connection' });
    const storage = screen.getByRole('region', { name: 'Storage' });
    const surface = ref.current;
    if (!surface) throw new Error('StatusSummaryGroup must forward a DOM ref');
    expect(surface).toHaveClass('grid-cols-2', 'rounded-lg', 'bb-elevated-surface');
    expect(surface.style.boxShadow).toBe('');
    expect(storage).toHaveClass('border-l', 'border-white/[0.07]');
    expect(connection).not.toHaveClass('border-l');
    expect(within(connection).getByText('Online')).toHaveClass('text-[#a8d3b9]');
    expect(within(connection).getByText('Preparing')).toHaveClass('text-[#c9b79b]');
    expect(within(storage).getByText('Pending')).toHaveClass('text-[#c9b79b]');
    expect(within(storage).getByText('0 B')).toHaveClass('text-gray-200');
  });

  it('supports custom content, attributes and the same surface foundation', () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <StatusSurface ref={ref} data-testid="island" className="p-2" aria-label="Engine connection">
        Engine
      </StatusSurface>,
    );
    expect(screen.getByTestId('island')).toHaveClass('bb-elevated-surface', 'p-2');
    expect(ref.current).toHaveTextContent('Engine');
    expect(ref.current).toHaveAttribute('aria-label', 'Engine connection');
    expect(ref.current).toHaveClass('bb-elevated-surface');
    expect(ref.current!.style.boxShadow).toBe('');
  });
});
