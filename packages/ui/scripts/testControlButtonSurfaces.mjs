/** Standalone published-CSS verification; no host reset or Tailwind preflight. */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import * as UI from '../dist/index.js';
import { XMark } from '@bb-studio/icons';

const ui = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const h = React.createElement;
const fixture = (id, content) => h('section', { id, style: { padding: 10, width: 300 } }, content);
const options = [
  {
    value: 'a',
    label: 'One',
    trailingAction: { label: 'Option action', icon: h(XMark), onSelect() {} },
  },
];
const markup = renderToStaticMarkup(
  h(
    'main',
    null,
    fixture('reference', h(UI.IconButton, { icon: XMark, tooltip: 'Reference close', size: 'lg' })),
    fixture(
      'toast',
      h(UI.ToastSurface, {
        title: 'Update ready',
        description: 'A new version is available.',
        tone: 'warning',
        onDismiss() {},
        dismissLabel: 'Dismiss update',
        actions: h(UI.ToastAction, null, 'Later'),
      }),
    ),
    fixture('search', h(UI.SearchField, { defaultValue: 'test' })),
    fixture(
      'rating',
      h(UI.RatingField, { label: 'Rating', value: 3, clearable: true, onValueChange() {} }),
    ),
    fixture('selection', h(UI.SelectionList, { items: options, value: 'a', onValueChange() {} })),
    fixture('help', h(UI.InspectorInfoPopover, { label: 'Value' }, 'Help')),
    fixture('range', h(UI.RangeSlider, { label: 'Range', defaultValue: [0.2, 0.8] })),
    fixture('switch', h(UI.Switch, { 'aria-label': 'Toggle' })),
    fixture('button', h(UI.Button, { variant: 'ghost' }, 'Button')),
    fixture('button-sm', h(UI.Button, { size: 'sm' }, 'Compact action')),
    fixture('badge-lg', h(UI.BadgeButton, { size: 'lg' }, 'Compact action')),
    fixture('text-input', h(UI.TextInput, { defaultValue: 'Text' })),
    fixture('number-input', h(UI.NumberInput, { defaultValue: 3 })),
    fixture('textarea', h(UI.TextArea, { defaultValue: 'Text' })),
    fixture('color-input', h(UI.ColorInput, { defaultValue: '#123456' })),

    fixture('menu-default', h(UI.Menu, null, h(UI.MenuTrigger, null, 'Menu default'))),
    fixture(
      'menu-custom',
      h(UI.Menu, null, h(UI.MenuTrigger, { className: 'rounded-md px-2 text-xs' }, 'Menu custom')),
    ),
    fixture(
      'menu-render',
      h(
        UI.Menu,
        null,
        h(UI.MenuTrigger, {
          render: h(UI.IconButton, { icon: XMark, tooltip: 'Menu custom render' }),
        }),
      ),
    ),
    fixture('toggle', h(UI.ToggleButton, { layout: 'tile', label: 'Toggle' })),
    fixture('badge', h(UI.BadgeButton, null, 'Badge')),
    fixture('choice', h(UI.ChoiceSurface, null, 'Choice')),
    fixture('selection-row', h(UI.SelectionRow, { selected: false }, 'Selection row')),
    fixture('split', h(UI.SplitControlAction, null, 'Split action')),
    fixture('number', h(UI.NumberField, { defaultValue: 3 })),
    fixture(
      'segmented',
      h(UI.SegmentedControl, {
        options: [
          { value: 'a', label: 'A' },
          { value: 'b', label: 'B' },
        ],
        value: 'a',
      }),
    ),
    fixture('select', h(UI.Select, { items: options, value: 'a', 'aria-label': 'Select' })),
    fixture('combobox', h(UI.Combobox, { items: options, value: 'a', 'aria-label': 'Combobox' })),
    fixture(
      'inline',
      h(UI.InlineOptionMenu, { options, value: 'a', label: 'Inline menu', onChange() {} }),
    ),
    fixture('disclosure', h(UI.CollapsibleSection, { title: 'Details' }, 'Text')),
    fixture('notice', h(UI.CollapsibleNotice, { title: 'Notice' }, 'Text')),
    fixture('diagnostic', h(UI.DiagnosticCommand, { value: 'test' })),
    fixture(
      'audio',
      h(UI.AudioTransport, {
        currentTime: 0,
        duration: 2,
        isPlaying: false,
        onPlayPause() {},
        onSeek() {},
        loop: false,
        onLoopChange() {},
        volume: 0.5,
        onVolumeChange() {},
        muted: false,
        onMutedChange() {},
      }),
    ),
    fixture(
      'floating-nav',
      h(UI.FloatingNavigation, {
        items: [
          { value: 'a', label: 'A', icon: h(XMark) },
          { value: 'b', label: 'B', icon: h(XMark) },
        ],
        value: 'a',
        onValueChange() {},
        desktop: 'inline',
      }),
    ),
  ),
);
const tmp = mkdtempSync(join(tmpdir(), 'bb-control-surfaces-'));
try {
  const page = join(tmp, 'index.html');
  writeFileSync(
    page,
    '<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="' +
      pathToFileURL(resolve(ui, 'dist/styles.css')).href +
      '"><style>*{transition:none!important;animation:none!important}</style></head><body>' +
      markup +
      '<pre id="results"></pre><script>document.getElementById("results").textContent=JSON.stringify([...document.querySelectorAll("main button,main input:not([type=hidden]):not([type=range]):not([type=radio]):not([type=checkbox]),main textarea")].map(e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return {scope:e.closest("section").id,tag:e.tagName,label:e.getAttribute("aria-label")||e.textContent.trim(),bg:s.backgroundColor,border:s.borderTopWidth+" "+s.borderTopStyle,borderLeft:s.borderLeftWidth+" "+s.borderLeftStyle,padding:s.padding,paddingLeft:s.paddingLeft,fontSize:s.fontSize,gap:s.gap,appearance:s.appearance,tapHighlight:s.webkitTapHighlightColor,radius:s.borderRadius,shadow:s.boxShadow,width:r.width,height:r.height}}));const focus=[...document.querySelectorAll("#reference button,#toast button[aria-label]")].map(e=>{e.focus();const s=getComputedStyle(e);return {label:e.getAttribute("aria-label"),visible:e.matches(":focus-visible"),outline:s.outlineStyle,width:s.outlineWidth,offset:s.outlineOffset,color:s.outlineColor}});document.body.insertAdjacentHTML("beforeend","<pre id=focus></pre>");document.getElementById("focus").textContent=JSON.stringify(focus);</script></body></html>',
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
  assert.ok(match, 'Missing computed results');
  const results = JSON.parse(match[1]);
  if (process.argv.includes('--audit')) {
    console.log(JSON.stringify(results, null, 2));
  } else {
    const reference = results.find((x) => x.scope === 'reference'),
      dismiss = results.find((x) => x.label === 'Dismiss update');
    assert.ok(reference && dismiss);
    for (const prop of [
      'bg',
      'border',
      'borderLeft',
      'padding',
      'radius',
      'shadow',
      'width',
      'height',
    ])
      assert.equal(
        dismiss[prop],
        reference[prop],
        'Toast dismiss differs from IconButton: ' + prop,
      );
    const focusMatch = chrome.stdout.match(/<pre id="focus">([^<]*)<\/pre>/);
    assert.ok(focusMatch);
    const focused = JSON.parse(focusMatch[1]);
    assert.equal(focused.length, 2);
    assert.ok(
      focused.every(
        (x) =>
          x.visible &&
          x.outline === 'solid' &&
          x.width === '1px' &&
          x.offset === '1px' &&
          x.color === 'rgba(107, 231, 214, 0.78)',
      ),
      JSON.stringify(focused),
    );
    assert.equal(focused[0].color, focused[1].color);
    assert.equal(focused[0].outline, focused[1].outline);
    const ghost = results.filter(
      (x) =>
        x.tag === 'BUTTON' &&
        ['search', 'rating', 'help', 'range', 'switch', 'button'].includes(x.scope),
    );
    assert.ok(ghost.length >= 10);
    assert.deepEqual(
      ghost.filter((x) => !x.border.startsWith('0px ') || x.bg !== 'rgba(0, 0, 0, 0)'),
      [],
      'Native button surface leaked into a ghost control',
    );
    const small = results.find((x) => x.scope === 'button-sm'),
      badgeLg = results.find((x) => x.scope === 'badge-lg'),
      defaultButton = results.find((x) => x.scope === 'button'),
      menuDefault = results.find((x) => x.scope === 'menu-default');
    assert.ok(small && badgeLg && defaultButton && menuDefault);
    for (const x of [small, badgeLg, menuDefault]) {
      assert.equal(x.height, 28, x.scope);
      assert.equal(x.fontSize, '11px', x.scope);
      assert.equal(x.gap, '4px', x.scope);
      assert.equal(x.paddingLeft, '10px', x.scope);
    }
    assert.equal(small.width, badgeLg.width);
    assert.equal(defaultButton.height, 32);
    const nativeLeaks = results.filter(
      (x) => x.bg === 'rgb(239, 239, 239)' || x.border.startsWith('2px outset'),
    );
    assert.deepEqual(nativeLeaks, [], 'Native UA chrome leaked into package controls');
    for (const x of results.filter((x) => x.scope.startsWith('menu-')))
      assert.equal(x.appearance, 'none');
    for (const x of results.filter((x) => ['text-input', 'textarea'].includes(x.scope)))
      assert.ok(x.width <= 300, 'Native content-box exceeds control container: ' + x.scope);
    assert.ok(
      results
        .filter((x) => x.scope === 'floating-nav')
        .every((x) => x.tapHighlight === 'rgba(0, 0, 0, 0)'),
    );
    const selection = results.find((x) => x.label === 'Option action');
    assert.equal(selection?.border, '1px solid');
    console.log(
      results.length + ' published control surfaces checked; Toast dismiss matches IconButton.',
    );
  }
} finally {
  rmSync(tmp, { recursive: true, force: true });
}

if (!process.argv.includes('--audit')) await import('./testControlInteractionStates.mjs');

if (!process.argv.includes('--audit')) await import('./testSegmentedControlGeometry.mjs');
