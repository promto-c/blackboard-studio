/** Verify the published warning family in real Chromium, with no consumer CSS. */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  Badge,
  BadgeButton,
  CollapsibleNotice,
  InlineNotice,
  OverlaySurface,
} from '../dist/index.js';

const ui = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const h = React.createElement;
const markup = renderToStaticMarkup(
  h(
    'main',
    null,
    h(
      InlineNotice,
      { id: 'notice', tone: 'warning' },
      h('span', { id: 'icon', className: 'bb-warning-emphasis' }, '!'),
      h('span', { id: 'body' }, 'Source missing'),
    ),
    h(
      BadgeButton,
      { id: 'chat', tone: 'warning' },
      h('span', { id: 'message', className: 'bb-warning-copy' }, 'Source missing'),
      h('span', { id: 'action', className: 'bb-warning-emphasis' }, 'Open integrations'),
    ),
    h(Badge, { id: 'badge', tone: 'warning' }, 'Stale'),
    h(Badge, { id: 'neutral', tone: 'neutral' }, 'Idle'),
    h(
      CollapsibleNotice,
      {
        id: 'collapsible',
        tone: 'warning',
        title: 'Missing models',
        icon: h('span', { id: 'disclosure-icon' }, '!'),
      },
      'Details',
    ),
    h('p', { id: 'quiet', className: 'bb-warning-text' }, 'Reference changed'),
    h(
      'div',
      {
        id: 'footer',
        className: 'bb-feedback border-t',
        'data-tone': 'warning',
        'data-surface': 'auto',
      },
      h('span', { id: 'progress', className: 'bb-warning-fill' }, 'Progress'),
      h('span', { id: 'dot', className: 'bb-warning-emphasis bg-current' }, '•'),
      h('span', { id: 'label', className: 'bb-warning-emphasis' }, 'Log'),
      h('span', { id: 'log', className: 'bb-warning-copy' }, 'Source missing'),
    ),
    h(
      OverlaySurface,
      { id: 'overlay', variant: 'feedback', tone: 'warning' },
      'Overlay remains readable',
    ),
    // Previous Chat blend: exact visual baseline approved by the owner.
    h(
      'span',
      { id: 'reference', style: { color: 'color-mix(in srgb, #f0dfc8 65%, #fcd34d 35%)' } },
      'Reference',
    ),
  ),
);
const html = [
  '<!doctype html><html><head><meta charset="utf-8">',
  '<link rel="stylesheet" href="' + pathToFileURL(resolve(ui, 'dist/styles.css')).href + '">',
  '<style>*{transition:none!important;animation:none!important}</style></head><body style="background:#171717">',
  markup,
  '<pre id="results"></pre><script>',
  String.raw`
  const results = {};
  for (const material of ['solid','glass']) for (const finish of ['glass','soft']) {
    document.body.className='ui-'+material;
    document.documentElement.dataset.componentStyle=finish;
    const row={};
    for (const id of ['notice','icon','body','chat','message','action','badge','neutral','collapsible','disclosure-icon','quiet','footer','progress','dot','label','log','overlay','reference']) {
      const style=getComputedStyle(document.getElementById(id));
      row[id]={fg:style.color,bg:style.backgroundColor,shadow:style.boxShadow,opacity:style.opacity};
    }
    results[material+'-'+finish]=row;
  }
  document.getElementById('results').textContent=JSON.stringify(results);
  `,
  '</script></body></html>',
].join('\n');

const tmp = mkdtempSync(join(tmpdir(), 'bb-warning-feedback-'));
try {
  const page = join(tmp, 'index.html');
  writeFileSync(page, html);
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
  const data = chrome.stdout.match(/<pre id="results">([^<]*)<\/pre>/);
  assert.ok(data, 'Missing computed warning styles');
  for (const [mode, values] of Object.entries(JSON.parse(data[1]))) {
    for (const key of ['icon', 'action', 'badge', 'disclosure-icon', 'dot', 'label'])
      assert.equal(
        values[key].fg,
        values.reference.fg,
        mode + ' ' + key + ' must match approved amber',
      );
    for (const key of ['notice', 'body', 'chat', 'message', 'quiet', 'footer', 'log', 'overlay'])
      assert.equal(
        values[key].fg,
        'rgb(224, 209, 188)',
        mode + ' ' + key + ' must retain muted warning copy',
      );
    for (const key of ['chat', 'badge', 'collapsible', 'footer']) {
      assert.equal(values[key].bg, values.notice.bg, mode + ' ' + key + ' shared warning surface');
      assert.equal(values[key].shadow, values.notice.shadow, mode + ' ' + key + ' shared depth');
    }
    assert.equal(values.neutral.fg, 'rgb(212, 212, 212)', mode + ' neutral text is achromatic');
    assert.notEqual(values.progress.bg, 'rgba(0, 0, 0, 0)', mode + ' visible progress');
    assert.equal(values.message.opacity, '0.9');
    console.log(mode, values.notice.bg, values.action.fg, 'PASS');
  }
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
