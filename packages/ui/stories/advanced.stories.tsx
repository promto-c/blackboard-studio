import { useEffect, useRef, useState } from 'react';
import type { Story, StoryDefault } from '@ladle/react';
import {
  CodeBlock,
  Combobox,
  Dialog,
  Menu,
  MenuCheckboxItem,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuPopup,
  MenuSeparator,
  MenuTrigger,
  Popover,
  RangeSlider,
  ResizableTextArea,
  Select,
  Slider,
  ScrollArea,
  SplitControl,
  SplitControlAction,
  Splitter,
  Tooltip,
  type SelectOption,
} from '../src';

export default {
  title: 'Current API / Advanced Controls',
} satisfies StoryDefault;

const dropdownOptions: SelectOption[] = [
  { value: 'draft', label: 'Draft', secondaryLabel: 'Still being edited' },
  { value: 'review', label: 'In review', badges: ['Team'] },
  { value: 'ready', label: 'Ready', badges: ['Approved'] },
  { value: 'archived', label: 'Archived' },
];

export const SelectAndComboboxStates: Story = () => {
  const [value, setValue] = useState<string | number>('draft');

  return (
    <div className="bb-workbench-stack">
      <Select items={dropdownOptions} value={value} onValueChange={setValue} />
      <Combobox
        defaultOpen
        items={dropdownOptions}
        popupClassName="w-72"
        value={value}
        onValueChange={setValue}
      />
      <Select disabled items={dropdownOptions} value="ready" onValueChange={() => {}} />
      <output className="bb-workbench-note">Selected value: {value}</output>
    </div>
  );
};

export const SelectionPopupLayering: Story = () => {
  const manyOptions: SelectOption[] = Array.from({ length: 36 }, (_, index) => ({
    value: `layer-${index + 1}`,
    label: `Layer ${index + 1}`,
    secondaryLabel: `Long scrollable option ${index + 1}`,
  }));

  return (
    <div className="relative h-72 w-[34rem] overflow-hidden rounded-xl border border-white/10 bg-gray-950/60 p-4">
      <div className="w-72">
        <Combobox
          defaultOpen
          items={manyOptions}
          popupClassName="w-80"
          placeholder="Choose a layer"
        />
      </div>
      <div className="pointer-events-none absolute inset-x-3 top-24 z-[500] rounded-lg border border-amber-300/30 bg-amber-950/95 p-5 text-center text-xs text-amber-100 shadow-xl">
        Simulated high-layer application chrome; the portalled popup must remain above this surface.
      </div>
    </div>
  );
};

export const EditableCode: Story = () => {
  const [code, setCode] = useState(
    `function greet(name: string) {\n  return \`Hello, \${name}!\`;\n}`,
  );

  return (
    <div className="bb-workbench-stack">
      <CodeBlock value={code} language="typescript" onValueChange={setCode} />
      <CodeBlock value={code} language="typescript" readOnly showLineNumbers={false} wordWrap />
    </div>
  );
};

export const ResizableTextarea: Story = () => (
  <div className="w-96">
    <ResizableTextArea
      aria-label="Workbench notes"
      defaultValue="Drag the lower-right handle or focus it and use Arrow Up/Down."
      defaultHeight={136}
      minHeight={96}
      maxHeight={240}
    />
  </div>
);

export const Sliders: Story = () => {
  const [value, setValue] = useState(42);
  const [range, setRange] = useState<[number, number]>([0.2, 0.8]);

  return (
    <div className="bb-workbench-stack">
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-3 text-xs text-gray-400">
          <span>Opacity</span>
          <output>{value}%</output>
        </div>
        <Slider label="Opacity" max={100} value={value} onValueChange={setValue} />
      </div>
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-3 text-xs text-gray-400">
          <span>Working range</span>
          <output>{range.map((nextValue) => `${Math.round(nextValue * 100)}%`).join(' – ')}</output>
        </div>
        <RangeSlider label="Working range" value={range} onValueChange={setRange} />
      </div>
      <div className="space-y-1.5">
        <span className="text-xs text-gray-400">Disabled range</span>
        <RangeSlider disabled label="Disabled range" value={[0.15, 0.6]} />
      </div>
    </div>
  );
};

export const PopoverSurface: Story = () => {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <div className="bb-workbench-stack">
      <Popover
        align="start"
        open={isOpen}
        onOpenChange={setIsOpen}
        trigger={
          <button
            type="button"
            className="rounded-lg border border-white/10 bg-white/[0.08] px-3 py-2 text-sm text-gray-100"
          >
            Toggle details
          </button>
        }
        className="w-64"
      >
        <div className="grid gap-1 p-1 text-sm text-gray-100">
          <strong>Package-owned surface</strong>
          <span className="text-xs text-gray-400">
            This portaled content inherits the root glass variant and package theme tokens.
          </span>
        </div>
      </Popover>
    </div>
  );
};

export const TooltipAndMenu: Story = () => {
  const [menuOpen, setMenuOpen] = useState(true);

  return (
    <div className="bb-workbench-row items-start">
      <Tooltip content="Package-owned tooltip surface" delay={0}>
        <button
          type="button"
          className="rounded-lg border border-white/10 bg-white/[0.08] px-3 py-2 text-sm text-gray-100"
        >
          Tooltip trigger
        </button>
      </Tooltip>
      <Menu
        open={menuOpen}
        onOpenChange={setMenuOpen}
        triggerId="workbench-menu-trigger"
        modal={false}
      >
        <MenuTrigger
          id="workbench-menu-trigger"
          render={
            <button
              type="button"
              className="rounded-lg border border-white/10 bg-white/[0.08] px-3 py-2 text-sm text-gray-100"
            >
              Menu trigger
            </button>
          }
        />
        <MenuPopup className="w-52">
          <MenuGroup>
            <MenuGroupLabel>Project actions</MenuGroupLabel>
            <MenuItem>Open project</MenuItem>
            <MenuCheckboxItem closeOnClick={false}>Pin action</MenuCheckboxItem>
          </MenuGroup>
          <MenuSeparator />
          <MenuItem disabled>Unavailable</MenuItem>
          <MenuItem tone="error">Delete project</MenuItem>
        </MenuPopup>
      </Menu>
    </div>
  );
};

export const DialogStates: Story = () => {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <div className="bb-workbench-row">
      <button
        type="button"
        className="rounded-lg border border-white/10 bg-white/[0.08] px-3 py-2 text-sm text-gray-100"
        onClick={() => setIsOpen(true)}
      >
        Open dialog
      </button>
      <Dialog
        open={isOpen}
        onOpenChange={setIsOpen}
        title="Workbench Dialog"
        description="General modal behavior belongs to the shared UI package."
      >
        <div className="rounded-lg border border-white/10 bg-white/[0.04] p-4 text-sm text-gray-200">
          Product-specific workflows compose this surface from their owning application package.
        </div>
      </Dialog>
    </div>
  );
};

export const SplitControlStates: Story = () => {
  const [value, setValue] = useState<string | number>('review');

  return (
    <div className="bb-workbench-stack">
      <SplitControl className="w-72">
        <Select
          items={dropdownOptions}
          popupClassName="w-72"
          value={value}
          onValueChange={setValue}
        />
        <SplitControlAction aria-label="Apply selection">✓</SplitControlAction>
      </SplitControl>
      <SplitControl className="w-56" density="toolbar">
        <Select
          size="sm"
          layout="content"
          items={dropdownOptions}
          value={value}
          onValueChange={setValue}
        />
        <SplitControlAction aria-label="Apply toolbar selection">✓</SplitControlAction>
      </SplitControl>
    </div>
  );
};

export const ScrollAndSplitter: Story = () => {
  const [panelWidth, setPanelWidth] = useState(240);
  const splitterRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    splitterRef.current?.focus();
  }, []);

  return (
    <div className="flex h-64 w-[42rem] overflow-hidden rounded-xl border border-white/10 bg-gray-950/60">
      <div className="min-w-0" style={{ width: panelWidth }}>
        <ScrollArea
          fill
          axis="y"
          fadeEdges
          rootClassName="h-full"
          contentClassName="space-y-2 p-3 pr-4"
          aria-label="Workbench layers"
        >
          {Array.from({ length: 14 }, (_, index) => (
            <div key={index} className="rounded-lg border border-white/10 bg-white/[0.04] p-2">
              Layer {index + 1}
            </div>
          ))}
        </ScrollArea>
      </div>
      <Splitter
        ref={splitterRef}
        label="Layers"
        max={360}
        min={160}
        orientation="vertical"
        resetValue={240}
        value={panelWidth}
        onValueChange={setPanelWidth}
      />
      <div className="grid min-w-0 flex-1 place-items-center text-sm text-gray-500">
        Viewer area
      </div>
    </div>
  );
};
