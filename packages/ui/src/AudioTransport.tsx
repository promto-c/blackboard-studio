import React, { useId, useState } from 'react';
import { Pause, Play, RotateLoop, Volume, VolumeMuted } from '@bb-studio/icons';
import { Button } from './Button';
import { AudioWaveform } from './AudioWaveform';
import { Slider } from './Slider';
import { Spinner } from './Spinner';
import { cn } from './cn';

export interface AudioTransportLabels {
  play: string;
  pause: string;
  seek: string;
  loop: string;
  volume: string;
  mute: string;
  unmute: string;
}

export interface AudioTransportProps {
  /** Current media position in seconds. The host owns the playback clock. */
  currentTime: number;
  duration: number;
  isPlaying: boolean;
  onPlayPause: () => void;
  onSeek: (seconds: number) => void;
  loop?: boolean;
  onLoopChange?: (next: boolean) => void;
  /** Linear playback gain in the inclusive range [0, 1]. */
  volume?: number;
  onVolumeChange?: (next: number) => void;
  muted?: boolean;
  onMutedChange?: (next: boolean) => void;
  disabled?: boolean;
  playDisabled?: boolean;
  loading?: boolean;
  label?: string;
  labels?: Partial<AudioTransportLabels>;
  /** Recessed by default; plain for an already-styled host surface. */
  surface?: 'recessed' | 'plain';
  variant?: 'compact' | 'waveform';
  waveform?: readonly number[];
  waveformHeight?: number;
  waveformAmplitudeScale?: 'absolute' | 'normalized';
  className?: string;
}

function bounded(value: number, max: number): number {
  return Number.isFinite(value) ? Math.max(0, Math.min(max, value)) : 0;
}

function mediaTime(seconds: number): string {
  const whole = Math.floor(Math.max(0, Number.isFinite(seconds) ? seconds : 0));
  const hours = Math.floor(whole / 3600);
  const minutes = Math.floor((whole % 3600) / 60);
  const remainder = String(whole % 60).padStart(2, '0');
  return hours
    ? `${hours}:${String(minutes).padStart(2, '0')}:${remainder}`
    : `${minutes}:${remainder}`;
}

/**
 * Controlled audio playback interface, independent of HTMLMediaElement, Web Audio,
 * files and decoding. The only local state is expansion of the volume controls.
 */
export function AudioTransport({
  currentTime,
  duration,
  isPlaying,
  onPlayPause,
  onSeek,
  loop = false,
  onLoopChange,
  volume = 1,
  onVolumeChange,
  muted = false,
  onMutedChange,
  disabled = false,
  playDisabled = false,
  loading = false,
  label = 'Audio playback',
  labels,
  surface = 'recessed',
  variant = 'compact',
  waveform,
  waveformHeight,
  waveformAmplitudeScale,
  className,
}: AudioTransportProps) {
  const [volumeOpen, setVolumeOpen] = useState(false);
  const volumeId = useId();
  const end = Number.isFinite(duration) ? Math.max(0, duration) : 0;
  const time = bounded(currentTime, end);
  const level = bounded(volume, 1);
  const short = end > 0 && end < 10;
  const formatTime = (seconds: number) =>
    short ? Math.max(0, seconds).toFixed(1) + 's' : mediaTime(seconds);
  const hasVolume = !!onVolumeChange || !!onMutedChange;
  const playLabel = isPlaying ? (labels?.pause ?? 'Pause') : (labels?.play ?? 'Play');
  const volumeLabel = labels?.volume ?? 'Volume';
  const loopLabel = labels?.loop ?? 'Loop';
  const muteLabel = muted ? (labels?.unmute ?? 'Unmute') : (labels?.mute ?? 'Mute');
  const VolumeIcon = muted || level === 0 ? VolumeMuted : Volume;

  return (
    <div
      className={cn(
        'bb-audio-transport',
        surface === 'recessed' && 'bb-recessed-panel-surface bb-audio-transport--recessed',
        className,
      )}
      role="group"
      aria-label={label}
    >
      {variant === 'waveform' && (
        <AudioWaveform
          peaks={waveform}
          duration={end}
          currentTime={time}
          onSeek={onSeek}
          disabled={disabled}
          height={waveformHeight}
          amplitudeScale={waveformAmplitudeScale}
          label={labels?.seek}
          valueText={`${formatTime(time)} of ${formatTime(end)}`}
        />
      )}
      <div className="bb-audio-transport__main">
        <Button
          tone="accent"
          className="bb-audio-transport__icon"
          aria-label={playLabel}
          title={playLabel}
          disabled={disabled || playDisabled || loading || end === 0}
          onClick={onPlayPause}
          data-audio-transport-action="play-pause"
        >
          {loading ? (
            <Spinner />
          ) : isPlaying ? (
            <Pause className="h-4 w-4" />
          ) : (
            <Play className="h-4 w-4" />
          )}
        </Button>
        {variant === 'compact' && (
          <Slider
            rootClassName="bb-audio-transport__seek"
            label={labels?.seek ?? 'Playback position'}
            min={0}
            max={Math.max(0.01, end)}
            step={0.01}
            value={time}
            displayFormatter={formatTime}
            aria-valuetext={`${formatTime(time)} of ${formatTime(end)}`}
            disabled={disabled || end === 0}
            onValueChange={(value) => onSeek(bounded(value, end))}
          />
        )}
        <output
          className="bb-audio-transport__time"
          aria-label="Elapsed and total time"
          aria-live="off"
        >
          {formatTime(time)} / {formatTime(end)}
        </output>
        {variant === 'waveform' && <span className="bb-audio-transport__seek" />}
        {onLoopChange && (
          <Button
            variant="ghost"
            selected={loop}
            aria-label={loopLabel}
            title={loopLabel}
            aria-pressed={loop}
            disabled={disabled}
            className="bb-audio-transport__icon"
            onClick={() => onLoopChange(!loop)}
            data-audio-transport-action="loop"
          >
            <RotateLoop className="h-4 w-4" />
          </Button>
        )}
        {hasVolume && (
          <Button
            variant="ghost"
            aria-label={volumeLabel}
            title={volumeLabel}
            aria-expanded={volumeOpen}
            aria-controls={volumeId}
            selected={volumeOpen}
            disabled={disabled}
            className="bb-audio-transport__icon"
            onClick={() => setVolumeOpen((open) => !open)}
            data-audio-transport-action="volume"
          >
            <VolumeIcon className="h-4 w-4" />
          </Button>
        )}
      </div>
      {hasVolume && (
        <div id={volumeId} hidden={!volumeOpen} className="bb-audio-transport__volume">
          {onMutedChange && (
            <Button
              variant="ghost"
              aria-label={muteLabel}
              title={muteLabel}
              aria-pressed={muted}
              selected={muted}
              disabled={disabled}
              className="bb-audio-transport__icon"
              onClick={() => onMutedChange(!muted)}
            >
              <VolumeIcon className="h-4 w-4" />
            </Button>
          )}
          {onVolumeChange && (
            <>
              <Slider
                rootClassName="bb-audio-transport__seek"
                label={volumeLabel}
                min={0}
                max={100}
                step={1}
                value={Math.round(level * 100)}
                disabled={disabled}
                displayFormatter={(value) => `${value}%`}
                onValueChange={(value) => onVolumeChange(bounded(value / 100, 1))}
              />
              <output className="bb-audio-transport__time">{Math.round(level * 100)}%</output>
            </>
          )}
        </div>
      )}
    </div>
  );
}
