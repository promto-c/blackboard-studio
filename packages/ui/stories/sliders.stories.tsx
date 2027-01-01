import { useState } from 'react';
import type { Story, StoryDefault } from '@ladle/react';
import { FrameSlider, FrameTransport, RangeSlider, Slider, type FrameStatusTrack } from '../src';

export default {
  title: 'Foundation / Sliders',
} satisfies StoryDefault;

export const TemporalNavigation: Story = () => {
  const [frame, setFrame] = useState(42);
  const [isPlaying, setIsPlaying] = useState(false);
  const statusTracks: FrameStatusTrack[] = [
    {
      id: 'source',
      label: 'Source',
      color: '#58aee8',
      segments: [
        { startFrame: 0, endFrame: 74, state: 'available', opacity: 0.25 },
        { startFrame: 0, endFrame: 48, state: 'cached', opacity: 0.9 },
      ],
    },
    {
      id: 'encode',
      label: 'Encode',
      color: '#9a7cf5',
      segments: [
        { startFrame: 8, endFrame: 34, state: 'cached', opacity: 0.9 },
        { startFrame: 35, endFrame: 46, state: 'caching', opacity: 0.45 },
      ],
    },
    {
      id: 'inference',
      label: 'Inference',
      color: '#43d2b3',
      segments: [{ startFrame: 16, endFrame: 28, state: 'cached', opacity: 0.9 }],
    },
  ];

  return (
    <div className="bb-workbench-stack">
      <FrameTransport
        frame={frame}
        minFrame={0}
        maxFrame={120}
        isPlaying={isPlaying}
        onFrameChange={setFrame}
        onPlayPause={() => setIsPlaying((current) => !current)}
        sliderProps={{
          markers: [12, 42, 88, 110],
          statusTracks,
          renderHoverContent: (hoverFrame, hits) => (
            <>
              Frame {hoverFrame} · {hits.map((hit) => hit.track.label).join(', ') || 'uncached'}
            </>
          ),
        }}
        readout={<span>{frame} / 120</span>}
      />

      <FrameSlider
        label="Cache-aware frame"
        value={frame}
        minFrame={0}
        maxFrame={120}
        markers={[12, 42, 88, 110]}
        statusTracks={statusTracks}
        onFrameChange={setFrame}
        renderHoverContent={(hoverFrame, hits) => (
          <>
            Frame {hoverFrame} · {hits.map((hit) => hit.track.label).join(', ') || 'uncached'}
          </>
        )}
      />
    </div>
  );
};

export const ValueContracts: Story = () => {
  const [value, setValue] = useState(42);
  const [range, setRange] = useState<[number, number]>([0.2, 0.8]);
  const [lastCommit, setLastCommit] = useState('None');

  return (
    <div className="bb-workbench-stack">
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-3 text-xs text-gray-400">
          <span>Opacity</span>
          <output>{value}%</output>
        </div>
        <Slider
          label="Opacity"
          max={100}
          value={value}
          onValueChange={setValue}
          onValueCommit={(nextValue) => setLastCommit(`Opacity: ${nextValue}`)}
        />
      </div>
      <div className="space-y-1.5">
        <span className="text-xs text-gray-400">Uncontrolled scale</span>
        <Slider
          label="Uncontrolled scale"
          defaultValue={1.25}
          min={0}
          max={4}
          step={0.05}
          onValueCommit={(nextValue) => setLastCommit(`Scale: ${nextValue}`)}
        />
      </div>
      <div className="space-y-1.5">
        <span className="text-xs text-gray-400">Disabled slider</span>
        <Slider disabled label="Disabled slider" defaultValue={35} max={100} />
      </div>
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-3 text-xs text-gray-400">
          <span>Working range</span>
          <output>{range.map((nextValue) => `${Math.round(nextValue * 100)}%`).join(' – ')}</output>
        </div>
        <RangeSlider
          label="Working range"
          value={range}
          onValueChange={setRange}
          onValueCommit={(nextValue) => setLastCommit(`Range: ${nextValue.join(' – ')}`)}
        />
      </div>
      <div className="space-y-1.5">
        <span className="text-xs text-gray-400">Uncontrolled range</span>
        <RangeSlider label="Uncontrolled range" defaultValue={[0.15, 0.6]} />
      </div>
      <div className="space-y-1.5">
        <span className="text-xs text-gray-400">Disabled range</span>
        <RangeSlider disabled label="Disabled range" defaultValue={[0.25, 0.75]} />
      </div>
      <output className="bb-workbench-note">Last commit: {lastCommit}</output>
    </div>
  );
};

export const CustomMarkers: Story = () => {
  const [frame, setFrame] = useState(42);

  return (
    <div className="bb-workbench-stack">
      <FrameSlider
        label="Frame with outlined markers"
        value={frame}
        minFrame={0}
        maxFrame={120}
        markers={[12, 42, 88, 110]}
        onFrameChange={setFrame}
        renderMarker={() => (
          <span
            style={{
              width: 6,
              height: 6,
              border: '1px solid currentColor',
              transform: 'rotate(45deg)',
              color: '#9a7cf5',
            }}
          />
        )}
      />
      <output className="bb-workbench-note">
        Frame {frame}. Hold Shift while dragging to snap to an outlined marker.
      </output>
    </div>
  );
};

/** Compact mobile transport density with a stable 28px scrub hit area. */
export const AdaptiveFrameDensity: Story = () => {
  const [frame, setFrame] = useState(33);
  const cache: FrameStatusTrack = {
    id: 'cache',
    label: 'Cache',
    segments: [{ startFrame: 0, endFrame: 56, color: '#6ee7b7', opacity: 0.65 }],
  };

  return (
    <div className="bb-workbench-stack" style={{ maxWidth: 760 }}>
      <div className="flex h-9 items-center gap-2">
        <span className="shrink-0 text-xs text-gray-400">Mobile</span>
        <div className="flex h-9 min-w-0 flex-1 items-center rounded-lg bg-black/20 px-2">
          <FrameSlider
            density="adaptive"
            rootClassName="min-w-0 flex-1"
            label="Adaptive timeline frame"
            minFrame={0}
            maxFrame={56}
            value={frame}
            onFrameChange={setFrame}
            markers={[10, 33, 50]}
            statusTracks={[cache]}
          />
        </div>
        <output className="shrink-0 text-xs text-gray-300">{frame} / 56</output>
      </div>
      <p className="text-xs text-gray-400">
        Idle 5px · hover/focus 8px · scrubbing 10px. Touch and drag use the same native range.
      </p>
      <div className="flex h-9 items-center gap-2">
        <span className="shrink-0 text-xs text-gray-400">Multi-track</span>
        <div className="flex h-9 min-w-0 flex-1 items-center rounded-lg bg-black/20 px-2">
          <FrameSlider
            density="adaptive"
            rootClassName="min-w-0 flex-1"
            label="Adaptive multi-track frame"
            minFrame={0}
            maxFrame={56}
            value={frame}
            onFrameChange={setFrame}
            statusTracks={[
              cache,
              {
                id: 'tracking',
                label: 'Tracking',
                segments: [{ startFrame: 8, endFrame: 39, color: '#9a7cf5' }],
              },
            ]}
          />
        </div>
      </div>
    </div>
  );
};
