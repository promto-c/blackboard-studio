import type { Story, StoryDefault } from '@ladle/react';
import { Button, FloatingPanel } from '../src';

export default { title: 'Layout / Floating panel' } satisfies StoryDefault;

function Content() {
  return (
    <div className="grid gap-2">
      {Array.from({ length: 22 }, (_, index) => (
        <div key={index} className="rounded-md bg-white/5 p-3 text-xs">
          Scrollable content {index + 1}
        </div>
      ))}
    </div>
  );
}

export const ScrollEdges: Story = () => (
  <div className="grid max-w-3xl gap-4 sm:grid-cols-2">
    <section className="h-96 overflow-y-auto p-3">
      <FloatingPanel edge="top" offset={8} className="mb-3">
        <Button>Top controls</Button>
      </FloatingPanel>
      <Content />
    </section>
    <section className="h-96 overflow-y-auto p-3">
      <Content />
      <FloatingPanel offset={8} blurWidth="panel" className="mt-3">
        <Button>Bottom controls</Button>
      </FloatingPanel>
    </section>
  </div>
);
