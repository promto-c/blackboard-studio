// @vitest-environment node

import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
  Badge,
  Checkbox,
  CodeBlock,
  Combobox,
  CollapsibleSection,
  ColorInput,
  ColorPicker,
  Dialog,
  Field,
  NumberField,
  Spinner,
  Switch,
  SplitControl,
  Select,
  ScrollArea,
  ResizableTextArea,
  TextArea,
  AutoTextArea,
  TextInput,
  ToggleButton,
  Tooltip,
} from '../src';

describe('package import safety', () => {
  it('imports and server-renders browser-independent components', () => {
    expect(
      renderToString(
        <div>
          <Badge>Ready</Badge>
          <Spinner />
          <Field label="Name" description="Project display name">
            <TextInput value="Studio" onValueChange={() => undefined} />
          </Field>
          <TextInput aria-label="Draft" defaultValue="Uncontrolled" />
          <TextArea aria-label="Notes" defaultValue="Server rendered notes" />
          <AutoTextArea aria-label="Composer" defaultValue="Server composer" />
          <NumberField aria-label="Frame" defaultValue={24} name="frame" />
          <ToggleButton layout="tile" defaultPressed icon={<span>+</span>} label="Overlay" />
          <SplitControl data-testid="split-control" />
          <ScrollArea axis="y">Scrollable content</ScrollArea>
          <CodeBlock value="const value = 1;" language="typescript" />
          <ResizableTextArea aria-label="Draft" defaultValue="Server draft" />
          <CollapsibleSection title="Details" defaultOpen={false}>
            Hidden details
          </CollapsibleSection>
          <ColorInput aria-label="Accent" defaultValue="#38bdf8" />
          <ColorPicker label="Tint" defaultValue={[0.2, 0.4, 0.8]} />
        </div>,
      ),
    ).toContain('Studio');
  });

  it('server-renders closed and open dialog compositions without browser globals', () => {
    expect(() =>
      renderToString(
        <Dialog open={false} title="Dialog">
          Dialog body
        </Dialog>,
      ),
    ).not.toThrow();
    expect(() =>
      renderToString(
        <Dialog open title="Open Dialog" description="Open dialog description">
          Dialog body
        </Dialog>,
      ),
    ).not.toThrow();
  });

  it('server-renders the select-backed dropdown without browser globals', () => {
    expect(
      renderToString(
        <Select
          value="alpha"
          items={[{ value: 'alpha', label: 'Alpha' }]}
          onValueChange={() => undefined}
        />,
      ),
    ).toContain('Alpha');
  });

  it('server-renders the combobox-backed dropdown without browser globals', () => {
    expect(
      renderToString(
        <Combobox
          value="alpha"
          items={[{ value: 'alpha', label: 'Alpha' }]}
          onValueChange={() => undefined}
        />,
      ),
    ).toContain('Alpha');
  });

  it('server-renders a closed tooltip without browser globals', () => {
    expect(
      renderToString(
        <Tooltip content="Save changes">
          <button type="button">Save</button>
        </Tooltip>,
      ),
    ).toContain('Save');
  });

  it('server-renders a switch without browser globals', () => {
    expect(
      renderToString(
        <Switch defaultChecked aria-label="Enable previews" onCheckedChange={() => undefined} />,
      ),
    ).toContain('role="switch"');
  });

  it('server-renders a checkbox without browser globals', () => {
    expect(renderToString(<Checkbox defaultChecked aria-label="Include metadata" />)).toContain(
      'role="checkbox"',
    );
  });
});
