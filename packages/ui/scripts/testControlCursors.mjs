/** Exercise the published CSS and exported components, without any Studio host styles. */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import * as UI from '../dist/index.js';

const ui = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const styles = [resolve(ui, 'dist/styles.css')];
assert.ok(styles.every(existsSync), 'Build shared UI first.');
const h = React.createElement;
const icon = () => h('svg', { viewBox: '0 0 12 12' }, h('path', { d: 'M1 6h10' }));
const options = [
  { value: 'a', label: 'A' },
  { value: 'b', label: 'B' },
];
const selection = { items: options, value: 'a', onValueChange: () => {} };
const inline = { options, value: 'a', label: 'Inline', onChange: () => {} };
const cases = [];
function check(id, component, selector, cursor) {
  cases.push({ id, component, selector, cursor });
}
const buttonCases = [
  ['button', UI.Button, {}],
  ['icon', UI.IconButton, { icon, tooltip: 'Icon' }],
  ['badge', UI.BadgeButton, {}],
  ['toggle', UI.ToggleButton, { layout: 'tile', label: 'Toggle' }],
  ['choice', UI.ChoiceSurface, {}],
  ['row', UI.SelectionRow, { selected: true }],
  ['split', UI.SplitControlAction, {}],
  ['switch', UI.Switch, { 'aria-label': 'Switch' }],
  ['diagnostic', UI.DiagnosticAction, {}],
  ['job', UI.JobStatusAction, {}],
  ['toast', UI.ToastAction, {}],
];
for (const [id, Component, props] of buttonCases) {
  const children = [UI.IconButton, UI.ToggleButton, UI.Switch].includes(Component)
    ? undefined
    : h('span', null, 'Action');
  check(id, h(Component, props, children), 'button', 'pointer');
  check(
    id + '-disabled',
    h(Component, { ...props, disabled: true }, children),
    'button',
    'not-allowed',
  );
}
check('menu-trigger', h(UI.Menu, null, h(UI.MenuTrigger, null, 'Menu')), 'button', 'pointer');
check('select', h(UI.Select, selection), 'button', 'pointer');
check('combobox', h(UI.Combobox, selection), 'button', 'pointer');
check(
  'select-readonly',
  h(UI.Select, { ...selection, readOnly: true, appearance: 'badge' }),
  'button',
  'default',
);
check(
  'combobox-disabled',
  h(UI.Combobox, { ...selection, disabled: true }),
  'button',
  'not-allowed',
);
check('inline', h(UI.InlineOptionMenu, inline), 'button', 'pointer');
check(
  'inline-fixed',
  h(UI.InlineOptionMenu, { ...inline, disabled: true }),
  '.bb-inline-option-select__value',
  'default',
);
check('disclosure', h(UI.CollapsibleSection, { title: 'Details' }, 'Text'), 'button', 'pointer');
check('list', h(UI.SelectionList, { ...selection }), 'button[role=option]', 'pointer');
check('rating', h(UI.RatingField, { label: 'Rating' }), 'button[role=radio]', 'pointer');
check('number-stepper', h(UI.NumberField, { defaultValue: 3 }), 'button', 'pointer');
check('search-clear', h(UI.SearchField, { defaultValue: 'test' }), 'button', 'pointer');
check(
  'search-disabled',
  h(UI.SearchField, { defaultValue: 'test', disabled: true }),
  'input',
  'not-allowed',
);
check('text', h(UI.TextInput, { defaultValue: 'text' }), 'input', 'text');
check('text-readonly', h(UI.TextInput, { readOnly: true, defaultValue: 'text' }), 'input', 'text');
check('text-disabled', h(UI.TextInput, { disabled: true }), 'input', 'not-allowed');
check('color', h(UI.ColorInput, { defaultValue: '#123456' }), 'input', 'pointer');
check(
  'color-readonly',
  h(UI.ColorInput, { readOnly: true, defaultValue: '#123456' }),
  'input',
  'default',
);
check(
  'color-disabled',
  h(UI.ColorPicker, { label: 'Color', disabled: true }),
  'input[type=color]',
  'not-allowed',
);
check('checkbox', h(UI.Checkbox, { 'aria-label': 'Check' }), '[role=checkbox]', 'pointer');
check(
  'checkbox-readonly',
  h(UI.Checkbox, { readOnly: true, 'aria-label': 'Check' }),
  '[role=checkbox]',
  'default',
);
check(
  'checkbox-disabled',
  h(UI.Checkbox, { disabled: true, 'aria-label': 'Check' }),
  '[role=checkbox]',
  'not-allowed',
);
check(
  'checkbox-label',
  h('label', null, h(UI.Checkbox), h('span', null, 'Label')),
  'label span:last-child',
  'pointer',
);
check(
  'checkbox-label-disabled',
  h('label', null, h(UI.Checkbox, { disabled: true }), h('span', null, 'Label')),
  'label span:last-child',
  'not-allowed',
);
check('slider', h(UI.Slider, { label: 'Value' }), 'input', 'pointer');
check(
  'frame-slider-disabled',
  h(UI.FrameSlider, { label: 'Frame', minFrame: 1, maxFrame: 20, value: 5, disabled: true }),
  'input',
  'not-allowed',
);
check(
  'range',
  h(UI.RangeSlider, { label: 'Range', defaultValue: [0.2, 0.8] }),
  '[data-range-fill]',
  'grab',
);
check(
  'range-handle',
  h(UI.RangeSlider, { label: 'Range', defaultValue: [0.2, 0.8] }),
  'button[role=slider]',
  'ew-resize',
);
check(
  'range-disabled',
  h(UI.RangeSlider, { label: 'Range', disabled: true }),
  '[data-range-fill]',
  'not-allowed',
);
check(
  'range-disabled-handle',
  h(UI.RangeSlider, { label: 'Range', disabled: true }),
  'button[role=slider]',
  'not-allowed',
);
check(
  'menu-option',
  h('div', { role: 'menuitem', className: 'bb-menu-item' }, 'Menu'),
  '[role=menuitem]',
  'default',
);
check(
  'dropdown-option',
  h('div', { className: 'bb-selection-popup' }, h('div', { role: 'option' }, 'Option')),
  '[role=option]',
  'default',
);
check(
  'dropdown-option-disabled',
  h(
    'div',
    { className: 'bb-selection-popup' },
    h('div', { role: 'option', 'aria-disabled': true }, 'Option'),
  ),
  '[role=option]',
  'not-allowed',
);
check('plain-link', h('a', { href: '#test' }, 'Link'), 'a', 'pointer');
check(
  'special',
  h('button', { className: 'cursor-ew-resize' }, h('span', null, 'Custom')),
  'span',
  'ew-resize',
);
check('readonly-label', h('span', null, 'Prose'), 'span', 'text');
const markup = renderToStaticMarkup(
  h(
    'main',
    null,
    ...cases.map(({ id, component }) =>
      h('div', { key: id, id, 'data-text-selection-scope': '' }, component),
    ),
    h('div', { id: 'standalone' }, h(UI.Button, null, 'Outside scope')),
  ),
);
const checks = cases.map(({ id, selector, cursor }) => ({ id, selector, cursor }));
checks.push({ id: 'standalone', selector: 'button', cursor: 'pointer' });
const tmp = mkdtempSync(join(tmpdir(), 'bb-control-cursors-'));
try {
  const page = join(tmp, 'index.html');
  writeFileSync(
    page,
    [
      '<!doctype html><html><head>',
      ...styles.map((path) => '<link rel="stylesheet" href="' + pathToFileURL(path).href + '">'),
      '</head><body>',
      markup,
      '<pre id="results"></pre><script>',
      'const checks=' + JSON.stringify(checks) + ';',
      'document.getElementById("results").textContent=JSON.stringify(checks.map(c=>{const e=document.querySelector("#"+c.id+" "+c.selector);return {...c,actual:e?getComputedStyle(e).cursor:null}}));',
      '</script></body></html>',
    ].join('\n'),
  );
  const chrome = spawnSync(
    process.env.CHROME_BIN || '/usr/bin/google-chrome',
    [
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox',
      '--disable-dev-shm-usage',
      '--allow-file-access-from-files',
      '--dump-dom',
      '--user-data-dir=' + join(tmp, 'profile'),
      pathToFileURL(page).href,
    ],
    { encoding: 'utf8', maxBuffer: 2 * 1024 * 1024, timeout: 20000 },
  );
  assert.equal(chrome.status, 0, chrome.stderr);
  const match = chrome.stdout.match(/<pre id="results">([^<]*)<\/pre>/);
  assert.ok(match, 'Missing computed-style results');
  const results = JSON.parse(match[1]);
  const failures = results.filter((c) => c.actual !== c.cursor);
  assert.deepEqual(failures, [], 'Computed cursor mismatch');
  console.log(results.length + ' packaged control cursor checks passed (no host CSS).');
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
