/** Measure the public single-line size contract and natural multiline growth in Chromium. */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { SegmentedControl, TextInput, NumberInput } from '../dist/index.js';

const h = React.createElement;
const icon = h('svg', { className: 'h-4 w-4', viewBox: '0 0 24 24' }, h('path', { d: 'M4 12h16' }));
const cases = [];
for (const size of ['xs', 'sm', 'md']) {
  for (const kind of ['text', 'icon', 'icon-only', 'description']) {
    for (const layout of ['content', 'fill']) {
      const options = ['First', 'Second', 'Third'].map((label, index) => ({
        value: label,
        label,
        disabled: index === 2,
        ...(kind !== 'text' ? { icon } : {}),
        ...(kind === 'description' ? { description: 'Supporting description' } : {}),
      }));
      cases.push({
        size,
        kind,
        layout,
        element: h(SegmentedControl, {
          ...(size === 'md' ? {} : { size }),
          options,
          value: 'Second',
          iconOnly: kind === 'icon-only',
          layout,
          'aria-label': 'Options',
        }),
      });
    }
  }
}
const widthCases = ['block', 'grid', 'flex'].flatMap((parent) =>
  [360, 160].flatMap((width) =>
    ['content', 'fill', 'override'].map((mode) => ({ parent, width, mode })),
  ),
);
const fixtureMarkup = renderToStaticMarkup(
  h(
    'main',
    null,
    ...cases.map(({ element }, index) => h('div', { key: index, className: 'fixture' }, element)),
    ...widthCases.map(({ parent, width, mode }, index) =>
      h(
        'div',
        {
          key: 'width-' + index,
          className: 'width-fixture',
          style: { display: parent, flexDirection: 'column', width },
        },
        h(SegmentedControl, {
          options: ['List', 'Grid', 'Detail'].map((label) => ({ value: label, label })),
          value: 'Grid',
          layout: mode === 'fill' ? 'fill' : 'content',
          ...(mode === 'override' ? { className: 'w-full' } : {}),
          'aria-label': 'View mode',
        }),
      ),
    ),
    ...['sm', 'md'].flatMap((size) => [
      h(TextInput, { key: 'text-' + size, size, 'data-measure-input': size }),
      h(NumberInput, { key: 'number-' + size, size, 'data-measure-input': size }),
    ]),
  ),
);
const script = `
const results=[];
for(const material of ['default','soft','glass','flat']){
  if(material==='default') delete document.documentElement.dataset.componentStyle;
  else document.documentElement.dataset.componentStyle=material;
  for(const fixture of document.querySelectorAll('.fixture')){
    const root=fixture.querySelector('[role=radiogroup]'), style=getComputedStyle(root);
    const rect=root.getBoundingClientRect();
    const radios=[...root.querySelectorAll('[role=radio]')].map(radio=>{
      const r=radio.getBoundingClientRect(),s=getComputedStyle(radio);
      return {height:r.height,width:r.width,top:r.top-rect.top,bottom:rect.bottom-r.bottom,overflow:radio.scrollHeight>radio.clientHeight+1,selected:radio.getAttribute('aria-checked'),disabled:radio.getAttribute('aria-disabled'),radius:s.borderRadius};
    });
    results.push({height:rect.height,width:rect.width,padding:style.paddingTop,gap:style.gap,radios,material});
  }
}
const widths=[...document.querySelectorAll('.width-fixture')].map(host=>{
  const group=host.querySelector('[role=radiogroup]'), r=group.getBoundingClientRect();
  const segments=[...group.querySelectorAll('[role=radio]')].map(x=>x.getBoundingClientRect());
  return {track:r.width,parent:host.getBoundingClientRect().width,left:segments[0].left-r.left,right:r.right-segments.at(-1).right,segments:segments.map(x=>x.width)};
});
document.getElementById('results').textContent=JSON.stringify({results,widths,inputs:[...document.querySelectorAll('[data-measure-input]')].map(x=>x.getBoundingClientRect().height)});
`;
const tmp = mkdtempSync(join(tmpdir(), 'bb-segmented-geometry-'));
try {
  const page = join(tmp, 'index.html');
  writeFileSync(
    page,
    '<!doctype html><html><head><link rel="stylesheet" href="' +
      new URL('../dist/styles.css', import.meta.url).href +
      '"><style>html{font-size:16px}.fixture{width:320px;margin:2px}</style></head><body>' +
      fixtureMarkup +
      '<pre id="results"></pre><script>' +
      script +
      '</script></body></html>',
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
  const { results, inputs, widths } = JSON.parse(
    chrome.stdout.match(/<pre id="results">([^<]*)<\/pre>/)[1],
  );
  assert.deepEqual(inputs, [28, 28, 32, 32]);
  assert.equal(results.length, cases.length * 4);
  for (let index = 0; index < results.length; index++) {
    const r = results[index],
      { size, kind, layout } = cases[index % cases.length];
    const height = { xs: 24, sm: 28, md: 32 }[size],
      label = [size, kind, layout, r.material].join(' ');
    assert.equal(r.padding, '2px', label);
    assert.equal(r.gap, '2px', label);
    assert.equal(r.radios[1].selected, 'true', label);
    assert.equal(r.radios[2].disabled, 'true', label);
    for (const radio of r.radios) {
      assert.ok(radio.top >= 2 && radio.bottom >= 2, label);
      assert.ok(!radio.overflow, label);
      if (kind === 'description') assert.ok(radio.height > height - 4, label);
      else assert.equal(radio.height, height - 4, label);
    }
    if (kind === 'description') assert.ok(r.height > height, label);
    else assert.equal(r.height, height, label);
    if (layout === 'fill') {
      assert.equal(r.width, 320, label);
      assert.ok(
        Math.max(...r.radios.map((x) => x.width)) - Math.min(...r.radios.map((x) => x.width)) < 1,
        label,
      );
    }
  }
  assert.equal(widths.length, widthCases.length);
  for (let index = 0; index < widths.length; index++) {
    const { parent, width, mode } = widthCases[index],
      r = widths[index];
    const label = [parent, width, mode].join(' ');
    assert.equal(r.parent, width, label);
    assert.equal(r.left, 2, label);
    if (mode === 'content') {
      assert.equal(r.right, 2, label);
      assert.ok(r.track < width, label);
      assert.ok(Math.abs(r.track - r.segments.reduce((a, b) => a + b, 0) - 8) < 1 / 32, label);
    } else {
      assert.equal(r.track, width, label);
      if (mode === 'fill') {
        assert.equal(r.right, 2, label);
        assert.ok(Math.max(...r.segments) - Math.min(...r.segments) < 1, label);
      }
    }
  }
  process.stdout.write(
    results.length +
      ' segmented control browser geometry checks and ' +
      widths.length +
      ' width cases passed.\n',
  );
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
