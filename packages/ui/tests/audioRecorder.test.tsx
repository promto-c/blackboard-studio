import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AudioLevelMeter, audioLevelDb } from '../src';

describe('audio recording meter', () => {
  it('reports RMS in dBFS and flags clipping from peak amplitude', () => {
    const { rerender } = render(<AudioLevelMeter peak={0.5} rms={0.1} />);
    expect(screen.getByRole('meter')).toHaveAttribute('aria-valuenow', '-20');
    expect(screen.getByText('-20 dBFS')).toBeInTheDocument();
    const meter = screen.getByRole('meter');
    expect(meter.querySelectorAll('.bb-audio-level__segment')).toHaveLength(32);
    expect(meter.querySelectorAll('[data-active="true"]')).toHaveLength(21);
    expect(meter.querySelectorAll('[data-peak="true"]')).toHaveLength(1);
    expect(meter.parentElement?.querySelector('.bb-audio-level__mic')).not.toBeNull();

    rerender(<AudioLevelMeter peak={1} rms={0.5} />);
    expect(screen.getByText('Clip')).toBeInTheDocument();
    rerender(<AudioLevelMeter peak={0} rms={0} />);
    expect(screen.getByRole('meter')).toHaveAttribute('aria-valuetext', 'Silence');
    expect(audioLevelDb(0)).toBe(-Infinity);
    expect(meter.querySelectorAll('[data-active="true"]')).toHaveLength(0);
    expect(meter.querySelectorAll('[data-peak="true"]')).toHaveLength(0);
  });
});
