/**
 * Browser-measured regression cases for shared control layouts.
 *
 * Usage after the shared packages are built:
 *   pnpm --filter @bb-studio/ui test:layout
 *
 * Uses existing React SSR and local Chrome/Chromium; no screenshot service,
 * web server or Studio application context is necessary.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  AccentColorPicker,
  BadgeButton,
  CollapsingHeader,
  CollapsibleSection,
  Field,
  FieldHeader,
  IconButton,
  Switch,
} from '../dist/index.js';

const uiDirectory = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const uiStyles = resolve(uiDirectory, 'dist/styles.css');

if (!existsSync(uiStyles)) {
  throw new Error('Build @bb-studio/ui before test:layout.');
}

const create = React.createElement;
const longHelp =
  'Use advanced precision with additional image-based transform evaluation and temporal correction';

const cases = [
  {
    id: 'header-primary',
    width: 270,
    label: 'Gamma',
    description: longHelp,
    labelFull: true,
    descriptionClipped: true,
    element: create(FieldHeader, {
      label: 'Gamma',
      description: longHelp,
      actions: create('button', { type: 'button' }, 'Reset'),
    }),
  },
  {
    id: 'field-primary',
    width: 270,
    label: 'Gamma',
    description: longHelp,
    labelFull: true,
    descriptionClipped: true,
    element: create(
      Field,
      {
        label: 'Gamma',
        description: longHelp,
        actions: create('button', { type: 'button' }, 'Reset'),
      },
      create('input', { 'aria-label': 'Gamma' }),
    ),
  },
  {
    id: 'switch-primary',
    width: 270,
    label: 'Gamma',
    description: longHelp,
    labelFull: true,
    descriptionClipped: true,
    element: create(Switch, { label: 'Gamma', description: longHelp, defaultChecked: true }),
  },
  {
    id: 'header-without-description',
    width: 370,
    label: 'Processing Color Space',
    labelFull: true,
    element: create(FieldHeader, {
      label: 'Processing Color Space',
      actions: create('button', { type: 'button' }, 'Reset'),
    }),
  },
  {
    id: 'header-short-description',
    width: 370,
    label: 'Processing Color Space',
    description: 'Hint',
    labelFull: true,
    descriptionFull: true,
    element: create(FieldHeader, {
      label: 'Processing Color Space',
      description: 'Hint',
      actions: create('button', { type: 'button' }, 'Reset'),
    }),
  },
  {
    id: 'header-narrow',
    width: 130,
    label: 'Processing Color Space and Working Precision',
    description: 'Hint',
    labelClipped: true,
    element: create(FieldHeader, {
      label: 'Processing Color Space and Working Precision',
      description: 'Hint',
      actions: create('button', { type: 'button' }, 'Reset'),
    }),
  },
];

function findChrome() {
  const candidates = [
    process.env.CHROME_BIN,
    process.env.CHROMIUM_PATH,
    'google-chrome',
    'chromium',
    'chromium-browser',
  ].filter(Boolean);
  for (const binary of candidates) {
    const result = spawnSync(binary, ['--version'], { encoding: 'utf8', timeout: 4000 });
    if (result.status === 0) return binary;
  }
  throw new Error('Chrome or Chromium is required. Supply CHROME_BIN when not on PATH.');
}

const fixtures = cases
  .map(({ id, width, label, description, element }) =>
    renderToStaticMarkup(
      create(
        'div',
        {
          id,
          className: 'layout-fixture',
          style: { width, boxSizing: 'border-box' },
          'data-label': label,
          'data-description': description ?? '',
        },
        element,
      ),
    ),
  )
  .join('\n');

const disclosureFixtures = [180, 320, 480]
  .map((width) =>
    renderToStaticMarkup(
      create(
        'div',
        { className: 'disclosure-fixture', style: { width } },
        create(
          CollapsibleSection,
          {
            title: 'HDR encoding',
            defaultOpen: false,
            headerMeta: 'Signed asinh',
            titleAccessory: create('button', { type: 'button', 'aria-label': 'Info' }, 'i'),
          },
          'Bounds',
        ),
      ),
    ),
  )
  .join('\n');

// The same browser viewport contains both narrow and wide palette containers.
const accentWidths = [
  [144, 1],
  [295, 1],
  [296, 2],
  [448, 3],
  [600, 4],
  [752, 5],
  [904, 6],
];
const accentFixtures = accentWidths
  .map(([width]) =>
    renderToStaticMarkup(
      create(
        'div',
        { className: 'accent-fixture', style: { width } },
        create(AccentColorPicker, { value: 'indigo', onValueChange: () => {} }),
      ),
    ),
  )
  .join('\n');

// Badge and icon controls must have the same centerline and spacing in both header modes.
const headerFixtures = ['responsive', 'compact']
  .map((navigationLayout) =>
    renderToStaticMarkup(
      create(
        CollapsingHeader,
        {
          className: 'header-fixture',
          navigationLayout,
          style: { width: 340 },
          actions: [
            create(BadgeButton, { key: 'install', size: 'lg' }, 'Install app'),
            create(IconButton, {
              key: 'settings',
              icon: () => create('svg', { viewBox: '0 0 16 16' }),
              size: 'lg',
              'aria-label': 'Preferences',
            }),
          ],
        },
        'App',
      ),
    ),
  )
  .join('\n');

const measure = String.raw`
(function () {
  const results = [...document.querySelectorAll('.layout-fixture')].map((fixture) => {
    const label = [...fixture.querySelectorAll('[title]')]
      .find((element) => element.getAttribute('title') === fixture.dataset.label);
    const description = [...fixture.querySelectorAll('[title]')]
      .find((element) => fixture.dataset.description &&
        element.getAttribute('title') === fixture.dataset.description);
    const action = fixture.querySelector('button');
    const read = (element) => element
      ? {
          width: element.clientWidth,
          content: element.scrollWidth,
          full: element.clientWidth + 1 >= element.scrollWidth,
        }
      : null;
    return {
      id: fixture.id,
      label: read(label),
      description: read(description),
      actionFits: !action ||
        action.getBoundingClientRect().right <= fixture.getBoundingClientRect().right + 1,
      noOverflow: fixture.scrollWidth <= fixture.clientWidth + 1,
    };
  });
  const disclosure = [...document.querySelectorAll('.disclosure-fixture')].map((fixture) => {
    const trigger = fixture.querySelector('.bb-collapsible-trigger');
    const info = fixture.querySelector('[aria-label="Info"]');
    const summary = trigger.lastElementChild;
    const title = trigger.children[1];
    const t = trigger.getBoundingClientRect();
    const i = info.getBoundingClientRect();
    const m = summary.getBoundingClientRect();
    const l = title.getBoundingClientRect();
    const y = (t.top + t.bottom) / 2;
    const hits = (target, x, atY = y) => target.contains(document.elementFromPoint(x, atY));
    return {
      width: fixture.clientWidth,
      triggerFullWidth: Math.abs(t.width - trigger.parentElement.clientWidth) <= 1,
      infoBesideTitle: i.left >= l.right - 1 && i.left - l.right <= 8,
      infoIndependent: hits(info, (i.left + i.right) / 2, (i.top + i.bottom) / 2),
      summaryClickable: m.width < 1 || hits(trigger, (m.left + m.right) / 2),
      blankClickable: m.left - i.right < 2 || hits(trigger, (m.left + i.right) / 2),
      noOverflow: fixture.scrollWidth <= fixture.clientWidth + 1,
    };
  });
  const accent = [...document.querySelectorAll('.accent-fixture')].map((fixture) => {
    const tiles = [...fixture.querySelectorAll('button')];
    return {
      width: fixture.clientWidth,
      columns: new Set(tiles.map((tile) => Math.round(tile.getBoundingClientRect().left))).size,
      noTruncation: tiles.every((tile) =>
        [...tile.querySelectorAll('.truncate')].every((text) => text.scrollWidth <= text.clientWidth + 1)),
      noOverflow: fixture.scrollWidth <= fixture.clientWidth + 1,
    };
  });
  const headers = [...document.querySelectorAll('.header-fixture')].map((fixture) => {
    const [install, settings] = [...fixture.querySelectorAll('button')]
      .map((button) => button.getBoundingClientRect());
    return {
      mode: fixture.dataset.navigationLayout,
      centerDelta: Math.abs((install.top + install.bottom - settings.top - settings.bottom) / 2),
      gap: settings.left - install.right,
    };
  });
  document.getElementById('layout-results').textContent = JSON.stringify({ results, disclosure, accent, headers });
})();
`;

const html = [
  '<!doctype html><html><head><meta charset="utf-8">',
  '<link rel="stylesheet" href="' + pathToFileURL(uiStyles).href + '">',
  '<style>body{margin:20px;font-family:Arial,sans-serif}.layout-fixture{border:1px solid #888;margin-bottom:12px;padding:1px}</style>',
  '</head><body>',
  fixtures,
  disclosureFixtures,
  accentFixtures,
  headerFixtures,
  '<pre id="layout-results"></pre><script>' + measure + '</script>',
  '</body></html>',
].join('\n');

const directory = mkdtempSync(join(tmpdir(), 'bb-heading-layout-'));
try {
  const htmlFile = join(directory, 'cases.html');
  writeFileSync(htmlFile, html, 'utf8');
  const chrome = spawnSync(
    findChrome(),
    [
      '--headless=new',
      '--window-size=1000,1500',
      '--no-sandbox',
      '--disable-gpu',
      '--disable-dev-shm-usage',
      '--allow-file-access-from-files',
      '--user-data-dir=' + join(directory, 'chrome-profile'),
      '--dump-dom',
      pathToFileURL(htmlFile).href,
    ],
    { encoding: 'utf8', timeout: 20000, maxBuffer: 4 * 1024 * 1024 },
  );
  if (chrome.status !== 0) {
    throw new Error('Chromium layout run failed: ' + (chrome.stderr || chrome.error?.message));
  }

  const match = chrome.stdout.match(/<pre id="layout-results">([^<]*)<\/pre>/);
  if (!match) throw new Error('Chromium did not return field-heading layout measurements.');

  const { results: measurements, disclosure, accent, headers } = JSON.parse(match[1]);
  const failures = [];
  for (const testCase of cases) {
    const item = measurements.find((entry) => entry.id === testCase.id);
    if (!item || !item.label) {
      failures.push(testCase.id + ': primary label not rendered');
      continue;
    }
    if (testCase.labelFull && !item.label.full) {
      failures.push(testCase.id + ': primary label truncated unexpectedly');
    }
    if (testCase.labelClipped && item.label.full) {
      failures.push(testCase.id + ': required constrained truncation did not occur');
    }
    if (testCase.descriptionFull && !item.description?.full) {
      failures.push(testCase.id + ': description truncated despite available room');
    }
    if (testCase.descriptionClipped && item.description?.full) {
      failures.push(testCase.id + ': long description should yield to primary label');
    }
    if (!item.noOverflow) failures.push(testCase.id + ': row overflow');
    if (!item.actionFits) failures.push(testCase.id + ': trailing action overflow');
  }

  for (const item of disclosure) {
    for (const [check, passed] of Object.entries(item)) {
      if (check !== 'width' && !passed)
        failures.push('Disclosure at ' + item.width + 'px: ' + check);
    }
  }

  for (const [width, columns] of accentWidths) {
    const item = accent.find((result) => result.width === width);
    if (item?.columns !== columns || !item.noTruncation || !item.noOverflow) {
      failures.push('Accent palette ' + width + 'px: ' + JSON.stringify(item));
    }
  }

  for (const header of headers) {
    if (header.centerDelta > 0.5 || Math.abs(header.gap - 8) > 0.5) {
      failures.push('Header action geometry: ' + JSON.stringify(header));
    }
  }

  if (failures.length) {
    throw new Error(
      'Shared control layout failed:\n' +
        failures.join('\n') +
        '\n' +
        JSON.stringify({ measurements, disclosure, accent, headers }, null, 2),
    );
  }
  process.stdout.write('Chromium header action geometry: ' + headers.length + ' modes passed.\n');
  process.stdout.write('Chromium accent palette: ' + accent.length + ' container widths passed.\n');
  process.stdout.write('Chromium field-heading layout: ' + cases.length + ' cases passed.\n');
  process.stdout.write(
    'Chromium disclosure hit-testing: ' + disclosure.length + ' widths passed.\n',
  );
} finally {
  rmSync(directory, { recursive: true, force: true });
}
