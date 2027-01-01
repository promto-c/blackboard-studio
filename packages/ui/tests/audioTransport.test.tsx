import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AudioTransport } from '../src';

const base = {
  currentTime: 3,
  duration: 12,
  isPlaying: false,
  onPlayPause: vi.fn(),
  onSeek: vi.fn(),
};

describe('AudioTransport', () => {
  it('uses controlled playback and seeks in seconds', () => {
    const play = vi.fn();
    const seek = vi.fn();
    const { rerender } = render(<AudioTransport {...base} onPlayPause={play} onSeek={seek} />);
    expect(screen.getByLabelText('Elapsed and total time')).toHaveTextContent('0:03 / 0:12');
    fireEvent.click(screen.getByRole('button', { name: 'Play' }));
    fireEvent.input(screen.getByRole('slider', { name: 'Playback position' }), {
      target: { value: '7.25' },
    });
    expect(play).toHaveBeenCalledOnce();
    expect(seek).toHaveBeenCalledWith(7.25);
    rerender(<AudioTransport {...base} isPlaying currentTime={7.25} />);
    expect(screen.getByRole('button', { name: 'Pause' })).toBeEnabled();
    expect(screen.getByRole('slider', { name: 'Playback position' })).toHaveValue('7.25');
    expect(screen.queryByRole('button', { name: 'Loop' })).not.toBeInTheDocument();
  });

  it('exposes optional controlled loop and expandable volume controls', () => {
    const loop = vi.fn(),
      volume = vi.fn(),
      mute = vi.fn();
    render(
      <AudioTransport
        {...base}
        loop
        onLoopChange={loop}
        volume={0.7}
        onVolumeChange={volume}
        muted
        onMutedChange={mute}
      />,
    );
    const loopButton = screen.getByRole('button', { name: 'Loop' });
    expect(loopButton).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(loopButton);
    expect(loop).toHaveBeenCalledWith(false);
    expect(screen.queryByRole('slider', { name: 'Volume' })).not.toBeInTheDocument();
    const volumeButton = screen.getByRole('button', { name: 'Volume' });
    fireEvent.click(volumeButton);
    expect(volumeButton).toHaveAttribute('aria-expanded', 'true');
    const slider = screen.getByRole('slider', { name: 'Volume' });
    expect(slider).toHaveValue('70');
    fireEvent.input(slider, { target: { value: '25' } });
    fireEvent.click(screen.getByRole('button', { name: 'Unmute' }));
    expect(volume).toHaveBeenCalledWith(0.25);
    expect(mute).toHaveBeenCalledWith(false);
    fireEvent.click(volumeButton);
    expect(screen.queryByRole('slider', { name: 'Volume' })).not.toBeInTheDocument();
  });

  it('owns the recessed surface and shows fractional seconds for short clips', () => {
    const { rerender } = render(<AudioTransport {...base} currentTime={0.4} duration={0.9} />);
    expect(screen.getByRole('group', { name: 'Audio playback' })).toHaveClass(
      'bb-recessed-panel-surface',
      'bb-audio-transport--recessed',
    );
    expect(screen.getByLabelText('Elapsed and total time')).toHaveTextContent('0.4s / 0.9s');
    rerender(<AudioTransport {...base} surface="plain" />);
    expect(screen.getByRole('group', { name: 'Audio playback' })).not.toHaveClass(
      'bb-recessed-panel-surface',
    );
  });

  it('disables unavailable playback and safely formats long or invalid times', () => {
    const { rerender } = render(
      <AudioTransport {...base} loading duration={0} currentTime={Infinity} />,
    );
    expect(screen.getByRole('button', { name: 'Play' })).toBeDisabled();
    expect(screen.getByRole('slider')).toBeDisabled();
    expect(screen.getByLabelText('Elapsed and total time')).toHaveTextContent('0:00 / 0:00');
    rerender(<AudioTransport {...base} currentTime={3661} duration={3700} />);
    expect(screen.getByLabelText('Elapsed and total time')).toHaveTextContent('1:01:01 / 1:01:40');
  });
});

it('uses a single controlled waveform seek surface with shared playback controls', () => {
  const seek = vi.fn();
  render(<AudioTransport {...base} variant="waveform" waveform={[0.1, 0.8, 0.2]} onSeek={seek} />);
  const slider = screen.getByRole('slider', { name: 'Playback position' });
  fireEvent.change(slider, { target: { value: '6' } });
  expect(seek).toHaveBeenCalledWith(6);
  expect(screen.getAllByRole('slider')).toHaveLength(1);
  expect(screen.getByRole('button', { name: 'Play' })).toBeEnabled();
});

it('normalizes quiet waveform peaks for display without changing the source', () => {
  const peaks = [0.01, 0.02];
  const { container, rerender } = render(
    <AudioTransport {...base} variant="waveform" waveform={peaks} />,
  );
  expect(container.querySelector('.bb-audio-waveform path')?.getAttribute('d')).toContain('v92');
  rerender(
    <AudioTransport
      {...base}
      variant="waveform"
      waveform={peaks}
      waveformAmplitudeScale="absolute"
    />,
  );
  expect(container.querySelector('.bb-audio-waveform path')?.getAttribute('d')).not.toContain(
    'v92',
  );
  expect(peaks).toEqual([0.01, 0.02]);
});
