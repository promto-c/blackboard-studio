/** Measure actual exported controls in Chromium, without a host application's styles. */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  BadgeButton,
  OverlaySurface,
  Button,
  IconButton,
  SplitControl,
  SplitControlAction,
  ToggleButton,
  Checkbox,
  Select,
  Combobox,
  SegmentedControl,
  SelectionRow,
} from '../dist/index.js';

const ui = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const styles = [resolve(ui, 'dist/styles.css')];
assert.ok(styles.every(existsSync), 'Build shared UI first.');
const h = React.createElement;
const Icon = ({ className }) =>
  h(
    'svg',
    { className, viewBox: '0 0 24 24' },
    h('path', { d: 'M5 12h14', stroke: 'currentColor' }),
  );
const options = [
  { value: 'a', label: 'One', Icon },
  { value: 'b', label: 'Two', Icon },
];
const fixture = (id, element) =>
  h('div', { id, style: { padding: 10, display: 'inline-flex' } }, element);
const markup = renderToStaticMarkup(
  h(
    'div',
    null,
    fixture('hud', h(OverlaySurface, null, 'HUD')),
    fixture('badge', h(BadgeButton, null, 'Badge')),
    fixture('badge-flat', h(BadgeButton, { variant: 'flat' }, 'Flat')),
    fixture('button', h(Button, null, 'Default')),
    fixture('primary', h(Button, { tone: 'accent' }, 'Primary')),
    fixture('danger', h(Button, { tone: 'error' }, 'Danger')),
    fixture('raised', h(Button, { variant: 'raised' }, 'Raised')),
    fixture('solid-accent', h(Button, { variant: 'solid', tone: 'accent' }, 'Solid')),
    fixture('outline-accent', h(Button, { variant: 'outline', tone: 'accent' }, 'Outline')),
    fixture('ghost-error', h(Button, { variant: 'ghost', tone: 'error' }, 'Ghost error')),
    fixture('warning', h(Button, { tone: 'warning' }, 'Warning')),
    fixture('selected', h(Button, { selected: true }, 'Selected')),
    fixture('ghost', h(Button, { variant: 'ghost' }, 'Ghost')),
    fixture('ghost-selected', h(Button, { variant: 'ghost', selected: true }, 'Selected ghost')),
    fixture('icon', h(IconButton, { icon: Icon, tooltip: 'Icon' })),
    fixture(
      'icon-selected',
      h(IconButton, { icon: Icon, tooltip: 'Selected icon', selected: true }),
    ),
    fixture('toggle', h(ToggleButton, { layout: 'tile', label: 'Toggle', pressed: true })),
    fixture('checkbox', h(Checkbox, { checked: true, 'aria-label': 'Checked' })),
    fixture('select', h(Select, { items: options, value: 'a', 'aria-label': 'Select' })),
    fixture(
      'glass-select',
      h(Combobox, {
        items: options,
        value: 'a',
        size: 'sm',
        layout: 'content',
        appearance: 'glass',
        'aria-label': 'Branch',
      }),
    ),
    fixture(
      'glass-split',
      h(
        SplitControl,
        { density: 'toolbar', appearance: 'glass' },
        h(Combobox, {
          items: options,
          value: 'a',
          size: 'sm',
          layout: 'content',
          appearance: 'glass',
        }),
        h(SplitControlAction, null, 'Sync'),
      ),
    ),
    fixture(
      'select-open',
      h(Select, { items: options, value: 'a', open: true, 'aria-label': 'Open select' }),
    ),
    fixture('segmented', h(SegmentedControl, { options, value: 'a', 'aria-label': 'Modes' })),
    fixture(
      'split',
      h(
        SplitControl,
        null,
        h(Select, { items: options, value: 'a' }),
        h(SplitControlAction, null, '+'),
      ),
    ),
    fixture('row', h(SelectionRow, { selected: true, variant: 'option' }, 'Selected row')),
  ),
);

const documentHtml = [
  '<!doctype html><html><head><meta charset="utf-8">',
  ...styles.map((p) => '<link rel="stylesheet" href="' + pathToFileURL(p).href + '">'),
  '</head><body class="ui-solid" style="background:#16181a;color:white">',
  markup,
  '<pre id="results"></pre><script>',
  String.raw`
  const selectors={
    hud:'#hud .bb-overlay-hud', badge:'#badge button', 'badge-flat':'#badge-flat button', button:'#button button',
    primary:'#primary button', danger:'#danger button', selected:'#selected button',
    raised:'#raised button','solid-accent':'#solid-accent button','outline-accent':'#outline-accent button','ghost-error':'#ghost-error button',warning:'#warning button',
    ghost:'#ghost button', 'ghost-selected':'#ghost-selected button', icon:'#icon button',
    'icon-selected':'#icon-selected button', toggle:'#toggle button', checkbox:'#checkbox [role=checkbox]',
    select:'#select button', 'select-open':'#select-open button', segmented:'#segmented [aria-checked=true]',
    row:'#row button', split:'#split .bb-split-control', splitChild:'#split .bb-dropdown-trigger', 'glass-select':'#glass-select .bb-dropdown-trigger', 'glass-split':'#glass-split .bb-split-control', 'glass-split-child':'#glass-split .bb-dropdown-trigger'
  };
  const results={};
  for(const mode of ['default','soft','glass','flat']){
    if(mode==='default')delete document.documentElement.dataset.componentStyle;
    else document.documentElement.dataset.componentStyle=mode;
    results[mode]={};
    for(const [id,selector] of Object.entries(selectors)){
      const element=document.querySelector(selector);
      if(!element){results[mode][id]=null;continue;}
      const style=getComputedStyle(element);
      results[mode][id]={shadow:style.boxShadow,border:style.borderTopWidth,background:style.backgroundColor,fg:style.color};
    }
  }
  document.getElementById('results').textContent=JSON.stringify(results);
  `,
  '</script></body></html>',
].join('\n');

const tmp = mkdtempSync(join(tmpdir(), 'bb-control-elevation-'));
try {
  const page = join(tmp, 'index.html');
  writeFileSync(page, documentHtml);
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
  for (const mode of ['default', 'soft', 'glass', 'flat']) {
    const values = results[mode];
    assert.equal(values['glass-select'].border, '1px', mode + ' scoped glass rim');
    assert.equal(values['glass-split'].border, '1px', mode + ' joined glass rim');
    assert.equal(values['glass-split-child'].border, '0px', mode + ' no second rim');
    assert.equal(values['glass-split-child'].shadow, 'none', mode + ' no second shadow');
    assert.equal(
      values['glass-select'].shadow,
      results.soft['glass-select'].shadow,
      mode + ' scoped material is independent of global finish',
    );
  }
  const elevated = [
    'button',
    'primary',
    'danger',
    'selected',
    'ghost-selected',
    'icon-selected',
    'toggle',
    'select',
    'select-open',
    'segmented',
    'row',
    'split',
  ];
  for (const mode of ['default', 'soft', 'glass']) {
    const values = results[mode];
    const reference = values.badge.shadow;
    assert.notEqual(reference, 'none', mode);
    for (const name of elevated) {
      assert.ok(values[name], name);
      assert.equal(
        values[name].shadow,
        reference,
        mode + ' ' + name + ' must use BadgeButton depth',
      );
      assert.equal(values[name].border, '0px', mode + ' ' + name + ' must be borderless');
    }
    assert.notEqual(values.hud.background, 'rgba(0, 0, 0, 0)', mode + ' HUD background');
    assert.equal(values.ghost.shadow, 'none', mode);
    assert.notEqual(values.raised.background, values.button.background, mode + ' raised fill');
    assert.equal(values.raised.shadow, values.button.shadow, mode + ' restrained elevation');
    assert.equal(
      values['outline-accent'].background,
      'rgba(0, 0, 0, 0)',
      mode + ' outlined surface',
    );
    assert.notEqual(values['outline-accent'].shadow, 'none', mode + ' outline');
    assert.equal(values['ghost-error'].background, 'rgba(0, 0, 0, 0)', mode + ' ghost error');
    assert.equal(values['ghost-error'].fg, values.danger.fg, mode + ' independent error color');
    assert.notEqual(
      values['solid-accent'].background,
      values.primary.background,
      mode + ' solid fill',
    );
    assert.notEqual(values.warning.fg, values.button.fg, mode + ' independent warning color');
    assert.equal(values.splitChild.shadow, 'none', mode + ' split child elevation');
    assert.equal(values.icon.shadow, 'none', mode);
    assert.equal(values['badge-flat'].shadow, 'none', mode);
    assert.notEqual(values.selected.background, values.button.background, mode);
    assert.equal(values.checkbox.shadow, reference, mode + ' checked box elevation');
  }
  assert.equal(results.flat.button.shadow, 'none');
  assert.equal(results.flat.selected.shadow, 'none');
  assert.equal(results.flat.selected.border, '0px');
  console.log(
    'Default / Soft / Glass computed elevation and borderless selection PASS; Flat remains opt-in.',
  );
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
