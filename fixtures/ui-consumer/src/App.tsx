import { Plus, type OutlineIconProps } from '@bb-studio/icons';
import { useState, type FormEvent } from 'react';
import {
  Badge,
  CollapsibleSection,
  ColorPicker,
  CodeBlock,
  Combobox,
  Field,
  FrameTransport,
  IconButton,
  NumberField,
  Popover,
  Select,
  ScrollArea,
  ResizableTextArea,
  SelectionList,
  Splitter,
  Switch,
  TextInput,
  ToggleButton,
  type TextInputProps,
  type NormalizedRgbColor,
} from '@bb-studio/ui';

const nativeInputProps: Pick<TextInputProps, 'autoComplete' | 'name' | 'required'> = {
  autoComplete: 'organization',
  name: 'projectName',
  required: true,
};

function SampleIcon(props: OutlineIconProps) {
  return <Plus {...props} strokeWidth={2} />;
}

export function App() {
  const [projectName, setProjectName] = useState('External consumer');
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [projectVisibility, setProjectVisibility] = useState<string | number>('private');
  const [sidebarWidth, setSidebarWidth] = useState(180);
  const [accentColor, setAccentColor] = useState<NormalizedRgbColor>([0.22, 0.74, 0.97]);
  const [renderScale, setRenderScale] = useState<number | null>(1);
  const [frame, setFrame] = useState(12);
  const [selectedProject, setSelectedProject] = useState<string | number>('project-a');
  const [projectLocal, setProjectLocal] = useState(true);
  const [submittedName, setSubmittedName] = useState<string>();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmittedName(projectName);
  }

  return (
    <main className="consumer-shell">
      <Badge tone="accent">Packed package</Badge>
      <h1>Blackboard UI external consumer</h1>
      <ToggleButton defaultPressed icon={<span aria-hidden="true">+</span>} label="Overlay" />
      <IconButton icon={SampleIcon} tooltip="Add layer" />
      <Popover
        trigger={<button type="button">Open package details</button>}
        className="consumer-popover"
      >
        {(close) => (
          <button type="button" onClick={close}>
            Close package details
          </button>
        )}
      </Popover>
      <form onSubmit={handleSubmit}>
        <Field label="Project name" description="Used in the external consumer">
          <TextInput {...nativeInputProps} value={projectName} onValueChange={setProjectName} />
        </Field>
        <Switch
          checked={notificationsEnabled}
          label="Notifications"
          onCheckedChange={setNotificationsEnabled}
        />
        <Select
          aria-label="Project visibility"
          items={[
            { value: 'private', label: 'Private' },
            { value: 'team', label: 'Team' },
          ]}
          name="visibility"
          required
          value={projectVisibility}
          onValueChange={setProjectVisibility}
        />
        <Combobox
          aria-label="Project category"
          defaultValue="design"
          items={[
            { value: 'design', label: 'Design' },
            { value: 'motion', label: 'Motion' },
          ]}
          name="category"
        />
        <Field label="Render scale">
          <NumberField
            name="renderScale"
            value={renderScale}
            onValueChange={setRenderScale}
            min={0.25}
            max={4}
            step={0.25}
            suffix="×"
          />
        </Field>
        <button type="submit">Create project</button>
      </form>
      <CollapsibleSection defaultOpen={false} title="Advanced settings">
        Packed disclosure content
      </CollapsibleSection>
      <ColorPicker label="Accent color" value={accentColor} onValueChange={setAccentColor} />
      <SelectionList
        label="Projects"
        value={selectedProject}
        density="compact"
        items={[
          {
            value: 'project-a',
            label: 'External 4K project',
            secondaryLabel: '3840×2160 · 25 fps',
            trailingAction: {
              label: projectLocal
                ? 'Remove browser-local media copy'
                : 'Save a browser-local media copy',
              restingIcon: <SampleIcon />,
              restingContent: projectLocal ? 'Local copy' : 'Server',
              icon: <SampleIcon />,
              content: projectLocal ? 'Remove local' : 'Save local',
              tone: projectLocal ? 'error' : 'neutral',
              onSelect: () => setProjectLocal((current) => !current),
            },
          },
          {
            value: 'project-b',
            label: 'External HD project',
            secondaryLabel: '1920×1080 · 24 fps',
          },
        ]}
        onValueChange={setSelectedProject}
      />
      <FrameTransport
        frame={frame}
        minFrame={0}
        maxFrame={120}
        onFrameChange={setFrame}
        sliderProps={{
          name: 'frame',
          'data-consumer-control': 'frame-slider',
          formatValue: (value) => `Frame ${value + 1} of 121`,
          statusTracks: [
            {
              id: 'preview',
              label: 'Preview',
              color: '#58aee8',
              segments: [{ startFrame: 0, endFrame: 42, state: 'cached' }],
            },
            {
              id: 'inference',
              label: 'Inference',
              color: '#43d2b3',
              segments: [{ startFrame: 12, endFrame: 26, state: 'cached' }],
            },
          ],
        }}
        readout={<span>{frame + 1} / 121</span>}
      />
      <CodeBlock value="const packed = true;" language="typescript" />
      <ResizableTextArea aria-label="Packed notes" defaultValue="Resizable packed control" />
      <div style={{ display: 'flex', height: 120 }}>
        <div style={{ width: sidebarWidth }}>
          <ScrollArea fill axis="y" aria-label="Recent projects">
            <div style={{ height: 240 }}>Scrollable packed content</div>
          </ScrollArea>
        </div>
        <Splitter
          label="Sidebar"
          max={260}
          min={120}
          orientation="vertical"
          value={sidebarWidth}
          onValueChange={setSidebarWidth}
        />
      </div>
      {submittedName ? <output>Created {submittedName}</output> : null}
    </main>
  );
}
