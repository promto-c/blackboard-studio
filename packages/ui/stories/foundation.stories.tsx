import { useEffect, useState, type CSSProperties } from 'react';
import type { Story, StoryDefault } from '@ladle/react';
import { Reset } from '@bb-studio/icons';
import {
  ActionNotice,
  Badge,
  BadgeButton,
  Button,
  Checkbox,
  SegmentedControl,
  CollapsibleSection,
  ColorInput,
  ColorPicker,
  Field,
  FieldHeader,
  IconButton,
  InlineNotice,
  NumberField,
  SelectionList,
  Slider,
  Spinner,
  Switch,
  ResizableTextArea,
  TextInput,
  ToastSurface,
  ToggleButton,
  type NormalizedRgbColor,
} from '../src';

export default {
  title: 'Foundation',
} satisfies StoryDefault;

function SampleIcon() {
  return (
    <svg aria-hidden="true" className="bb-workbench-icon" fill="none" viewBox="0 0 16 16">
      <path d="M3 8h10M8 3v10" stroke="currentColor" strokeLinecap="round" />
    </svg>
  );
}

export const BadgesAndStatus: Story = () => (
  <div className="bb-workbench-stack">
    <div className="bb-workbench-row">
      <Badge>Neutral</Badge>
      <Badge tone="success">Ready</Badge>
      <Badge tone="warning">Warning</Badge>
      <Badge tone="error">Failed</Badge>
      <Badge tone="info">Info</Badge>
      <Badge tone="accent">Accent</Badge>
      <Badge tone="warning" size="sm" uppercase>
        Small
      </Badge>
      <Badge tone="warning" size="md">
        Medium
      </Badge>
      <Badge tone="warning" size="lg">
        Large
      </Badge>
      <Spinner />
    </div>
    <p className="bb-workbench-note">
      These stories consume only package-owned CSS. Utility-backed component styling will become
      complete as Phase 2 rules move out of Studio.
    </p>
  </div>
);

/** Production-equivalent semantic/appearance combinations for visual review. */
export const FeedbackSurfaces: Story = () => (
  <div className="flex max-w-xl flex-col gap-3 rounded-xl bg-[#171717] p-4 text-gray-100">
    {(['neutral', 'success', 'warning', 'error', 'info', 'accent'] as const).map((tone) => (
      <div key={tone} className="flex flex-wrap items-center gap-2">
        <span className="w-16 text-xs text-gray-400">{tone}</span>
        <Badge tone={tone}>{tone}</Badge>
        <BadgeButton tone={tone}>Auto</BadgeButton>
        <BadgeButton tone={tone} surface="solid">
          Solid
        </BadgeButton>
        <BadgeButton tone={tone} surface="glass">
          Glass
        </BadgeButton>
        <BadgeButton tone={tone} surface="solid" variant="raised">
          Raised
        </BadgeButton>
        <BadgeButton tone={tone} variant="ghost">
          Ghost
        </BadgeButton>
        <BadgeButton tone={tone} variant="dashed">
          + Add
        </BadgeButton>
      </div>
    ))}
    <div className="mt-2 grid gap-2 sm:grid-cols-2">
      <InlineNotice tone="info">Default panel-style info</InlineNotice>
      <InlineNotice tone="success">Default panel-style success</InlineNotice>
      <InlineNotice tone="warning" surface="solid">
        Critical solid warning
      </InlineNotice>
      <InlineNotice tone="error">Default panel-style error</InlineNotice>
      <InlineNotice tone="warning">Default panel-style warning</InlineNotice>
      <InlineNotice tone="warning" surface="glass">
        Glass inline warning
      </InlineNotice>
      <ActionNotice
        tone="success"
        surface="glass"
        title="Connection ready"
        description="Reusable glass action notice."
      />
      <ToastSurface tone="warning" title="Warning toast" description="Hover to inspect opacity" />
    </div>
  </div>
);

export const ButtonsAndSegmentedControls: Story = () => {
  const [density, setDensity] = useState<'comfortable' | 'compact'>('comfortable');

  return (
    <div className="bb-workbench-stack">
      <div className="bb-workbench-row">
        <Button>Default</Button>
        <Button tone="accent">Accent</Button>
        <Button variant="raised">Raised</Button>
        <Button variant="solid" tone="accent">
          Solid
        </Button>
        <Button variant="outline" tone="accent">
          Outline
        </Button>
        <Button variant="ghost">Ghost</Button>
        <Button tone="error">Delete</Button>
        <Button variant="ghost" tone="error">
          Dismiss
        </Button>
        <Button disabled>Disabled</Button>
        <Button size="sm" selected>
          Small selected
        </Button>
      </div>
      <SegmentedControl
        options={[
          { value: 'comfortable', label: 'Comfortable' },
          { value: 'compact', label: 'Compact' },
        ]}
        value={density}
        onValueChange={setDensity}
        aria-label="Thumbnail density"
      />
    </div>
  );
};

/** Canonical recessed segments: content-width, fill-width, and rich option content. */
export const SegmentedChoices: Story = () => {
  const [scope, setScope] = useState<'project' | 'all'>('project');
  const [preview, setPreview] = useState<'image' | 'sequence' | 'video'>('image');
  const [historyLimit, setHistoryLimit] = useState(20);

  return (
    <div className="bb-workbench-stack">
      <div className="bb-workbench-field">
        <p className="bb-workbench-note">Content-width / accessible trailing count</p>
        <SegmentedControl
          aria-label="Job scope"
          options={[
            { value: 'project', label: 'Project' },
            {
              value: 'all',
              label: 'All',
              ariaLabel: 'All jobs, 2 active elsewhere',
              trailing: <span aria-hidden="true">2</span>,
            },
          ]}
          value={scope}
          onValueChange={setScope}
        />
      </div>
      <div className="bb-workbench-field" style={{ width: 320, maxWidth: '100%' }}>
        <p className="bb-workbench-note">Fill-width / icons, descriptions, and disabled options</p>
        <SegmentedControl
          aria-label="Preview format"
          layout="fill"
          options={[
            { value: 'image', label: 'Image', icon: <SampleIcon />, description: 'Single frame' },
            { value: 'sequence', label: 'Sequence', description: 'All frames' },
            { value: 'video', label: 'Video', disabled: true },
          ]}
          value={preview}
          onValueChange={setPreview}
        />
      </div>
      <div className="bb-workbench-field">
        <p className="bb-workbench-note">Numeric values / value-based callback</p>
        <SegmentedControl
          aria-label="History limit"
          options={[
            { value: 10, label: '10' },
            { value: 20, label: '20' },
            { value: 40, label: '40' },
          ]}
          value={historyLimit}
          onValueChange={setHistoryLimit}
        />
      </div>
    </div>
  );
};

export const SelectionHeadingAction: Story = () => {
  const [display, setDisplay] = useState<string | number>('p3');
  return (
    <div className="bb-workbench-field">
      <SelectionList
        label="Display"
        value={display}
        items={[
          { value: 'srgb', label: 'sRGB' },
          { value: 'p3', label: 'Display P3' },
        ]}
        onValueChange={setDisplay}
        actions={
          <IconButton
            icon={Reset}
            tooltip="Reset display"
            variant="plain"
            size="sm"
            disabled={display === 'srgb'}
            onClick={() => setDisplay('srgb')}
          />
        }
      />
    </div>
  );
};

export const SelectionRowActions: Story = () => {
  const [project, setProject] = useState<string | number>('project-a');
  const [local, setLocal] = useState(true);

  return (
    <div className="bb-workbench-field">
      <SelectionList
        label="Projects"
        value={project}
        density="compact"
        items={[
          {
            value: 'project-a',
            label: 'Demo 4K',
            secondaryLabel: '3840×2160 · 25 fps',
            trailingAction: {
              label: local ? 'Remove browser-local media copy' : 'Save a browser-local media copy',
              restingIcon: <SampleIcon />,
              restingContent: local ? 'Local copy' : 'Server',
              icon: <SampleIcon />,
              content: local ? 'Remove local' : 'Save local',
              tone: local ? 'error' : 'neutral',
              onSelect: () => setLocal((current) => !current),
            },
          },
          {
            value: 'project-b',
            label: 'Proxy pass',
            secondaryLabel: '1920×1080 · 24 fps',
          },
        ]}
        onValueChange={setProject}
      />
    </div>
  );
};

export const TextControls: Story = () => {
  const [name, setName] = useState('Blackboard project');
  const [notes, setNotes] = useState('A reusable UI package story.');
  const [scale, setScale] = useState<number | null>(1.25);

  return (
    <div className="bb-workbench-stack">
      <div className="bb-workbench-field">
        <label htmlFor="foundation-name">Name</label>
        <TextInput id="foundation-name" name="name" value={name} onValueChange={setName} />
      </div>
      <Field
        label="Project name"
        description="Resettable field composition"
        actions={
          <IconButton
            icon={Reset}
            onClick={() => setName('Untitled')}
            tooltip="Reset project name"
          />
        }
      >
        <TextInput value={name} onValueChange={setName} />
      </Field>
      <div className="bb-workbench-field">
        <label htmlFor="foundation-notes">Notes</label>
        <ResizableTextArea id="foundation-notes" value={notes} onValueChange={setNotes} />
      </div>
      <TextInput
        aria-invalid="true"
        aria-label="Invalid example"
        value="Invalid value"
        onValueChange={() => {}}
      />
      <TextInput
        aria-label="Disabled example"
        disabled
        value="Disabled value"
        onValueChange={() => {}}
      />
      <TextInput aria-label="Uncontrolled example" defaultValue="Uncontrolled text input" />
      <div className="bb-workbench-row">
        <TextInput aria-label="Compact input" compact placeholder="Compact" />
        <TextInput aria-label="Toolbar input" size="sm" placeholder="Toolbar" />
      </div>
      <ResizableTextArea
        aria-label="Uncontrolled notes"
        defaultValue="Uncontrolled multiline input"
      />
      <div className="bb-workbench-field">
        <label htmlFor="foundation-scale">Scale</label>
        <NumberField
          id="foundation-scale"
          value={scale}
          onValueChange={setScale}
          min={0}
          max={4}
          step={0.05}
          suffix="×"
        />
      </div>
      <NumberField aria-label="Uncontrolled frame" defaultValue={24} min={0} showSteppers={false} />
      <NumberField aria-label="Disabled number field" defaultValue={12} disabled />
    </div>
  );
};

/** Inspect label/description priority using only @bb-studio/ui's compiled stylesheet. */
export const FieldHeadingWidths: Story = () => {
  const longHelp = 'This secondary description is deliberately long to test label priority.';
  return (
    <div className="bb-workbench-stack">
      {[140, 270, 440].map((width) => (
        <div key={width} style={{ width, maxWidth: '100%' }} className="space-y-4">
          <p className="bb-workbench-note">{width}px inspector</p>
          <FieldHeader
            label="Gamma"
            description={longHelp}
            actions={<IconButton icon={Reset} tooltip="Reset Gamma" />}
          />
          <Field label="Process Color Space" description="Scene Linear">
            <TextInput aria-label="Process Color Space" defaultValue="ACEScg" />
          </Field>
          <Switch label="Use Adaptive Sampling" description={longHelp} defaultChecked size="sm" />
        </div>
      ))}
    </div>
  );
};

export const SelectionControls: Story = () => {
  const [enabled, setEnabled] = useState(true);
  const [active, setActive] = useState(false);
  const [selected, setSelected] = useState(true);
  const [color, setColor] = useState('#38bdf8');

  return (
    <div className="bb-workbench-stack">
      <Switch
        checked={enabled}
        description="Controlled checked state"
        label="Enable previews"
        onCheckedChange={setEnabled}
      />
      <Switch aria-label="Disabled switch" checked={false} disabled onCheckedChange={() => {}} />
      <Switch aria-label="Outlined switch" defaultChecked size="sm" variant="outlined" />
      <label className="flex cursor-pointer items-center gap-2 text-xs text-gray-300">
        <Checkbox checked={selected} onCheckedChange={setSelected} />
        Include project metadata
      </label>
      <label className="flex cursor-pointer items-center gap-2 text-xs text-gray-300">
        <Checkbox indeterminate />
        Partially selected group
      </label>
      <div className="bb-workbench-row">
        <ToggleButton
          layout="tile"
          pressed={active}
          icon={<SampleIcon />}
          label="Overlay"
          onClick={() => setActive((current) => !current)}
        />
        <ColorInput aria-label="Accent color" value={color} onValueChange={setColor} />
        <output>{color}</output>
      </div>
    </div>
  );
};

export const ColorControls: Story = () => {
  const [color, setColor] = useState<NormalizedRgbColor>([0.22, 0.74, 0.97]);
  const [alpha, setAlpha] = useState(0.72);

  return (
    <div className="bb-workbench-stack max-w-sm">
      <ColorPicker
        label="Controlled tint"
        value={color}
        onValueChange={setColor}
        alpha={alpha}
        onAlphaChange={setAlpha}
        alphaLabel="Opacity"
      />
      <ColorPicker label="Uncontrolled tint" defaultValue={[0.96, 0.45, 0.2]} />
      <ColorPicker disabled label="Disabled tint" defaultValue={[0.4, 0.4, 0.4]} showAlpha />
    </div>
  );
};

export const CollapsibleStates: Story = () => {
  const [open, setOpen] = useState(true);

  return (
    <div className="bb-workbench-stack">
      <CollapsibleSection
        title="Controlled section"
        open={open}
        onOpenChange={setOpen}
        action={<BadgeButton tone="info">Action</BadgeButton>}
      >
        <p className="text-xs text-gray-400">Maintained disclosure state and relationships.</p>
      </CollapsibleSection>
      <CollapsibleSection
        title="Encoding"
        headerMeta="Signed asinh"
        titleAccessory={<BadgeButton variant="ghost">Info</BadgeButton>}
        defaultOpen={false}
      >
        <p className="text-xs text-gray-400">An independent accessory beside the title.</p>
      </CollapsibleSection>
      <CollapsibleSection disabled title="Disabled section" defaultOpen={false}>
        Disabled content
      </CollapsibleSection>
    </div>
  );
};

const lightThemeTokens = {
  '--bb-color-accent-50': '239 246 255',
  '--bb-color-accent-100': '219 234 254',
  '--bb-color-accent-200': '191 219 254',
  '--bb-color-accent-300': '147 197 253',
  '--bb-color-accent-400': '96 165 250',
  '--bb-color-accent-500': '59 130 246',
  '--bb-color-accent-600': '37 99 235',
  '--bb-color-accent-700': '29 78 216',
  '--bb-color-accent-800': '30 64 175',
  '--bb-color-accent-900': '30 58 138',
  '--bb-color-accent-950': '23 37 84',
  '--bb-color-neutral-50': '17 24 39',
  '--bb-color-neutral-100': '31 41 55',
  '--bb-color-neutral-200': '55 65 81',
  '--bb-color-neutral-300': '75 85 99',
  '--bb-color-neutral-400': '107 114 128',
  '--bb-color-neutral-500': '107 114 128',
  '--bb-color-neutral-600': '156 163 175',
  '--bb-color-neutral-700': '209 213 219',
  '--bb-color-neutral-750': '220 223 228',
  '--bb-color-neutral-800': '229 231 235',
  '--bb-color-neutral-900': '243 244 246',
  '--bb-color-neutral-950': '249 250 251',
  '--bb-color-contrast-high': '0 0 0',
  '--bb-color-contrast-low': '255 255 255',
  '--bb-color-surface-1': '249 250 251',
  '--bb-color-surface-2': '243 244 246',
  '--bb-color-surface-3': '229 231 235',
  '--bb-color-text-1': '17 24 39',
  '--bb-color-text-2': '55 65 81',
  '--bb-color-text-muted': '107 114 128',
  background: 'rgb(var(--bb-color-surface-1))',
  color: 'rgb(var(--bb-color-text-1))',
} as CSSProperties;

export const LightThemeTokens: Story = () => {
  const [enabled, setEnabled] = useState(true);
  const [name, setName] = useState('Light consumer theme');
  const [value, setValue] = useState(65);

  useEffect(() => {
    const root = document.documentElement;
    const previousStyle = root.dataset.componentStyle;
    root.dataset.componentStyle = 'flat';

    return () => {
      root.dataset.componentStyle = previousStyle ?? 'glass';
    };
  }, []);

  return (
    <div className="bb-workbench-stack rounded-xl p-5 shadow-lg" style={lightThemeTokens}>
      <TextInput aria-label="Project name" value={name} onValueChange={setName} />
      <Switch
        checked={enabled}
        description="Neutral and contrast tokens are consumer-overridden"
        label="Light appearance"
        onCheckedChange={setEnabled}
      />
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-3 text-xs text-gray-600">
          <span>Intensity</span>
          <output>{value}%</output>
        </div>
        <Slider label="Intensity" max={100} value={value} onValueChange={setValue} />
      </div>
    </div>
  );
};
