import { useEffect, useState } from 'react';
import type { Story, StoryDefault } from '@ladle/react';
import { AudioTransport, PANEL_ISLAND_CLASS } from '../src';

export default { title: 'Foundation / Audio transport' } satisfies StoryDefault;

export const Controlled: Story = () => {
  const duration = 18;
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [loop, setLoop] = useState(false);
  const [volume, setVolume] = useState(0.8);
  const [muted, setMuted] = useState(false);
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => setTime((t) => Math.min(duration, t + 0.1)), 100);
    return () => clearInterval(timer);
  }, [playing]);
  useEffect(() => {
    if (time < duration || !playing) return;
    if (loop) setTime(0);
    else setPlaying(false);
  }, [time, loop, playing]);
  return (
    <div className={PANEL_ISLAND_CLASS + ' max-w-md p-3'}>
      <AudioTransport
        currentTime={time}
        duration={duration}
        isPlaying={playing}
        onPlayPause={() => {
          if (time >= duration) setTime(0);
          setPlaying((p) => !p);
        }}
        onSeek={setTime}
        loop={loop}
        onLoopChange={setLoop}
        volume={volume}
        onVolumeChange={setVolume}
        muted={muted}
        onMutedChange={setMuted}
      />
    </div>
  );
};
