import React, { memo, useMemo } from 'react';

export interface AudioWaveformProps {
  peaks?: readonly number[];
  duration: number;
  currentTime: number;
  onSeek: (seconds: number) => void;
  disabled?: boolean;
  label?: string;
  height?: number;
  valueText?: string;
  amplitudeScale?: 'absolute' | 'normalized';
}

/** Controlled, accessible seek surface. Peaks are normalized absolute amplitudes. */
export const AudioWaveform = memo(function AudioWaveform({
  peaks,
  duration,
  currentTime,
  onSeek,
  disabled,
  label = 'Playback position',
  height = 48,
  valueText,
  amplitudeScale = 'normalized',
}: AudioWaveformProps) {
  const end = Number.isFinite(duration) ? Math.max(0, duration) : 0;
  const time = Number.isFinite(currentTime) ? Math.max(0, Math.min(end, currentTime)) : 0;
  const progress = end ? (time / end) * 100 : 0;
  const path = useMemo(() => {
    if (!peaks?.length) return '';
    const maximum = peaks.reduce(
      (max, peak) => (Number.isFinite(peak) ? Math.max(max, Math.abs(peak)) : max),
      0,
    );
    const scale = amplitudeScale === 'normalized' && maximum > 0 ? 1 / maximum : 1;
    return peaks
      .map((peak, index) => {
        const x = ((index + 0.5) / peaks.length) * 1000;
        const h = Math.max(2, Math.min(1, Number.isFinite(peak) ? Math.abs(peak) * scale : 0) * 92);
        return `M${x} ${50 - h / 2}v${h}`;
      })
      .join(' ');
  }, [peaks, amplitudeScale]);
  return (
    <div className="bb-audio-waveform" style={{ height: Math.max(32, height) }}>
      <svg aria-hidden="true" viewBox="0 0 1000 100" preserveAspectRatio="none">
        <path
          d={path || 'M0 50H1000'}
          stroke="currentColor"
          strokeWidth={peaks?.length ? 650 / peaks.length : 2}
          fill="none"
        />
      </svg>
      <div
        className="bb-audio-waveform__played"
        style={{ clipPath: `inset(0 ${100 - progress}% 0 0)` }}
      >
        <svg aria-hidden="true" viewBox="0 0 1000 100" preserveAspectRatio="none">
          <path
            d={path || 'M0 50H1000'}
            stroke="currentColor"
            strokeWidth={peaks?.length ? 650 / peaks.length : 2}
            fill="none"
          />
        </svg>
      </div>
      <span
        aria-hidden="true"
        className="bb-audio-waveform__cursor"
        style={{ left: `${progress}%` }}
      />
      <input
        type="range"
        aria-label={label}
        aria-valuetext={valueText}
        min={0}
        max={Math.max(0.01, end)}
        step="any"
        value={time}
        disabled={disabled || !end}
        onChange={(event) => onSeek(Math.min(end, Number(event.currentTarget.value)))}
      />
    </div>
  );
});
