import * as Icons from '@bb-studio/icons';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import process from 'node:process';
import React from 'react';
import { renderToString } from 'react-dom/server';
import {
  Badge,
  CollapsibleSection,
  ColorInput,
  ColorPicker,
  CodeBlock,
  Combobox,
  Field,
  IconButton,
  NumberField,
  Popover,
  Select,
  ScrollArea,
  ResizableTextArea,
  TextArea,
  AutoTextArea,
  Splitter,
  Switch,
  TextInput,
  ToggleButton,
} from '@bb-studio/ui';

const require = createRequire(import.meta.url);
const commonJsIcons = require('@bb-studio/icons');
const commonJsUi = require('@bb-studio/ui');

for (const exportName of [
  'Badge',
  'CollapsibleSection',
  'ColorInput',
  'ColorPicker',
  'CodeBlock',
  'Combobox',
  'Field',
  'IconButton',
  'NumberField',
  'Popover',
  'Select',
  'ScrollArea',
  'ResizableTextArea',
  'TextArea',
  'AutoTextArea',
  'Splitter',
  'Switch',
  'TextInput',
  'ToggleButton',
]) {
  assert.ok(commonJsUi[exportName], `Expected CommonJS export ${exportName}`);
}

const markup = renderToString(
  React.createElement(
    'form',
    null,
    React.createElement(
      Field,
      { label: 'Project name', name: 'projectName' },
      React.createElement(TextInput, {
        onValueChange() {},
        required: true,
        value: 'External consumer',
      }),
    ),
    React.createElement(Badge, { variant: 'accent' }, 'Ready'),
    React.createElement(Switch, {
      'aria-label': 'Notifications',
      defaultChecked: true,
    }),
    React.createElement(Select, {
      'aria-label': 'Visibility',
      defaultValue: 'private',
      items: [{ label: 'Private', value: 'private' }],
      name: 'visibility',
    }),
    React.createElement(Combobox, {
      'aria-label': 'Category',
      defaultValue: 'design',
      items: [{ label: 'Design', value: 'design' }],
      name: 'category',
    }),
    React.createElement(ScrollArea, { axis: 'y' }, 'Scrollable content'),
    React.createElement(ColorInput, { 'aria-label': 'Accent', defaultValue: '#38bdf8' }),
    React.createElement(ColorPicker, {
      defaultValue: [0.22, 0.74, 0.97],
      label: 'Tint',
    }),
    React.createElement(NumberField, {
      'aria-label': 'Render scale',
      defaultValue: 1,
      name: 'renderScale',
    }),
    React.createElement(CodeBlock, {
      language: 'typescript',
      value: 'const packed = true;',
    }),
    React.createElement(TextArea, { name: 'native-notes', defaultValue: 'Native notes' }),
    React.createElement(AutoTextArea, { 'aria-label': 'Composer', defaultValue: 'Composer' }),
    React.createElement(ResizableTextArea, {
      'aria-label': 'Notes',
      defaultValue: 'Server-rendered notes',
    }),
    React.createElement(IconButton, {
      icon: (props) => React.createElement('svg', props),
      tooltip: 'Add layer',
    }),
    React.createElement(Splitter, {
      label: 'Sidebar',
      max: 260,
      min: 120,
      onValueChange() {},
      orientation: 'vertical',
      value: 180,
    }),
    React.createElement(
      Popover,
      { trigger: React.createElement('button', { type: 'button' }, 'Open details') },
      'Package details',
    ),
    React.createElement(ToggleButton, {
      defaultPressed: true,
      icon: React.createElement('span', null, '+'),
      label: 'Overlay',
    }),
    React.createElement(
      CollapsibleSection,
      { defaultOpen: false, title: 'Details' },
      'Hidden details',
    ),
  ),
);

assert.match(markup, /name="projectName"/);
assert.match(markup, /required=""/);
assert.match(markup, />Ready<\/span>/);

// Ordinary outlines inherit a 1.5 root stroke. Explicit exceptions preserve
// their current optical defaults; filled or self-contained glyphs do not
// support a root-weight override. Do not classify from the output under test.
const fixedGeometryIcons = new Set(['Alpha', 'EllipsisVertical', 'Gamma', 'GripVertical', 'Pause']);
const opticalWeightIcons = new Set([
  'BracketGroup',
  'CompareCanvasReference',
  'CompareSplit',
  'CompareViewportReference',
  'CompareWipe',
  'LensRedistort',
  'LensUndistort',
]);
for (const [name, Icon] of Object.entries(Icons)) {
  if (
    typeof Icon !== 'function' ||
    ['createMergeOperationIcon', 'MergeOperationIcon', 'Channels'].includes(name)
  )
    continue;
  const ordinary = renderToString(React.createElement(Icon, { className: 'icon' }));
  const weighted = renderToString(
    React.createElement(Icon, { className: 'icon', strokeWidth: 2.25 }),
  );
  assert.equal(
    renderToString(
      React.createElement(commonJsIcons[name], { className: 'icon', strokeWidth: 2.25 }),
    ),
    weighted,
    name,
  );
  if (!fixedGeometryIcons.has(name)) {
    assert.match(
      ordinary,
      new RegExp(`^<svg[^>]* stroke-width="${opticalWeightIcons.has(name) ? '1\\.7' : '1\\.5'}"`),
      name,
    );
    assert.equal(
      weighted,
      ordinary.replace(/^(<svg[^>]* stroke-width=")[^"]+"/, (_, prefix) => prefix + '2.25"'),
      name,
    );
  } else {
    assert.doesNotMatch(ordinary, /^<svg[^>]* stroke-width="/, name);
    assert.equal(weighted, ordinary, name);
  }
}
assert.match(
  renderToString(React.createElement(Icons.Microphone, { strokeWidth: 2, 'aria-label': 'Mic' })),
  /aria-label="Mic"/,
);
process.stdout.write('ESM, CommonJS, and server-rendering smoke passed.\n');
