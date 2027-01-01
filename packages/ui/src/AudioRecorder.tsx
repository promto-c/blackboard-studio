import React, { useEffect, useRef, useState } from 'react';
import { Button } from './Button';
import { Microphone } from '@bb-studio/icons';

export interface LiveAudioFrame {
  peak: number;
  rms: number;
}
export type ReadAudioFrame = () => LiveAudioFrame | null;

export function audioLevelDb(amplitude: number): number {
  return amplitude > 0 && Number.isFinite(amplitude)
    ? Math.min(0, 20 * Math.log10(amplitude))
    : -Infinity;
}

export interface LiveAudioWaveformProps {
  readFrame: ReadAudioFrame;
  frozen?: boolean;
}

/** Rolling amplitude history; samples are read from a host-owned audio engine. */
export function LiveAudioWaveform({ readFrame, frozen = false }: LiveAudioWaveformProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (frozen) return;
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const peaks = new Float32Array(60);
    let cursor = 0,
      count = 0,
      animation = 0,
      last = -Infinity;
    const draw = (now: number) => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.round(canvas.clientWidth * ratio),
        height = Math.round(canvas.clientHeight * ratio);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      if (now - last >= 30) {
        peaks[cursor] = Math.max(0, Math.min(1, readFrame()?.peak ?? 0));
        cursor = (cursor + 1) % peaks.length;
        count = Math.min(count + 1, peaks.length);
        last = now;
      }
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = getComputedStyle(canvas).color;
      // Fixed center marks the present: recorded history scrolls left, future stays empty.
      const center = width / 2;
      const step = center / peaks.length;
      const barWidth = Math.min(step, Math.max(1, step * 0.6));
      for (let i = 0; i < count; i++) {
        const h = Math.max(
          ratio,
          peaks[(cursor - count + i + peaks.length) % peaks.length] * height * 0.92,
        );
        const x = center - (count - i) * step;
        ctx.fillRect(x, (height - h) / 2, barWidth, h);
      }
      animation = requestAnimationFrame(draw);
    };
    animation = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animation);
  }, [readFrame, frozen]);
  return (
    <div className="bb-live-audio-waveform-stage" aria-hidden="true">
      <canvas ref={ref} className="bb-live-audio-waveform" />
      <span className="bb-live-audio-waveform__playhead" />
    </div>
  );
}

const LEVEL_SEGMENTS = 32;
const MIN_LEVEL_DB = -60;
const meterFraction = (db: number) => Math.max(0, Math.min(1, (db - MIN_LEVEL_DB) / -MIN_LEVEL_DB));

/** Segmented RMS meter with a discrete peak marker and clipping indication. */
export function AudioLevelMeter({ peak, rms }: LiveAudioFrame) {
  const db = audioLevelDb(rms);
  const peakDb = audioLevelDb(peak);
  const active = Math.round(meterFraction(db) * LEVEL_SEGMENTS);
  const peakIndex = Math.ceil(meterFraction(peakDb) * LEVEL_SEGMENTS) - 1;
  const clipping = peak >= 0.99;
  return (
    <div className="bb-audio-level">
      <Microphone className="bb-audio-level__mic" aria-hidden="true" />
      <span
        className="bb-audio-level__track"
        role="meter"
        aria-label="Microphone input level"
        aria-valuemin={MIN_LEVEL_DB}
        aria-valuemax={0}
        aria-valuenow={Math.max(MIN_LEVEL_DB, db)}
        aria-valuetext={Number.isFinite(db) ? `${Math.round(db)} dBFS` : 'Silence'}
      >
        {Array.from({ length: LEVEL_SEGMENTS }, (_, index) => {
          const upperDb = MIN_LEVEL_DB + (index + 1) * (-MIN_LEVEL_DB / LEVEL_SEGMENTS);
          const tone = upperDb >= -3 ? 'error' : upperDb >= -15 ? 'warning' : 'normal';
          return (
            <span
              key={index}
              aria-hidden="true"
              className="bb-audio-level__segment"
              data-tone={tone}
              data-active={index < active || undefined}
              data-peak={index === peakIndex || undefined}
            />
          );
        })}
      </span>
      <span className={clipping ? 'bb-audio-level__clip' : ''}>
        {clipping ? 'Clip' : Number.isFinite(db) ? `${Math.round(db)} dBFS` : '−∞ dBFS'}
      </span>
    </div>
  );
}

export interface AudioRecorderProps {
  readFrame: ReadAudioFrame;
  startedAt: number;
  onStop: () => void;
  /** Preserve the last monitor frame and elapsed time during a recording handoff. */
  frozen?: boolean;
}

/** Visualization and stop action only; microphone ownership remains with the host. */
export function AudioRecorder({
  readFrame,
  startedAt,
  onStop,
  frozen = false,
}: AudioRecorderProps) {
  const [now, setNow] = useState(() => performance.now());
  const [frame, setFrame] = useState<LiveAudioFrame | null>(null);
  useEffect(() => {
    if (frozen) return;
    const timer = window.setInterval(() => {
      setNow(performance.now());
      setFrame(readFrame());
    }, 100);
    return () => window.clearInterval(timer);
  }, [readFrame, frozen]);
  const elapsed = Math.max(0, (now - startedAt) / 1000);
  const time = `${String(Math.floor(elapsed / 60)).padStart(2, '0')}:${String(Math.floor(elapsed % 60)).padStart(2, '0')}.`;
  const tenths = Math.floor(elapsed * 10) % 10;
  return (
    <div className="bb-audio-recorder">
      <div className="bb-recessed-panel-surface bb-audio-recorder__monitor">
        <div className="bb-audio-recorder__time" aria-label="Recording elapsed time">
          {time}
          <span className="bb-audio-recorder__time-fraction">{tenths}</span>
        </div>
        <LiveAudioWaveform readFrame={readFrame} frozen={frozen} />
        {frame ? (
          <AudioLevelMeter {...frame} />
        ) : (
          <div className="bb-audio-recorder__unavailable">Input monitor unavailable</div>
        )}
      </div>
      <Button tone="error" className="bb-audio-recorder__stop" onClick={onStop} disabled={frozen}>
        <span aria-hidden="true" className="bb-audio-recorder__square" />
        Stop recording
      </Button>
    </div>
  );
}
