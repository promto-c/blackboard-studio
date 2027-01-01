/** Browser contracts for the joined action, warning, dialog and input surfaces. */
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ActionGroup, BadgeButton, CollapsibleNotice, Popover, TextInput } from '../dist/index.js';

const h = React.createElement;
const markup = renderToStaticMarkup(
  h(
    'main',
    null,
    ...['sm', 'md', 'lg'].map((size) =>
      h(
        ActionGroup,
        { key: size, id: size, size, variant: 'soft' },
        h(BadgeButton, { variant: 'ghost' }, 'First'),
        h(Popover, { trigger: h(BadgeButton, { variant: 'ghost' }, 'Middle') }, 'Content'),
        h(BadgeButton, { variant: 'ghost' }, 'Last'),
      ),
    ),
    h(
      CollapsibleNotice,
      { id: 'notice', tone: 'warning', surface: 'glass', title: 'Warning', defaultOpen: true },
      h('p', { id: 'notice-body' }, 'Body'),
    ),
    // Dialog portal is not emitted during SSR; its real surface class is
    // verified by dialogs.test.tsx. Test the shipped CSS against that surface.
    h('div', { id: 'dialog', className: 'bb-dialog-popup--default' }, 'Dialog'),
    h(TextInput, { id: 'input', 'aria-label': 'Input', defaultValue: 'Value' }),
    h(TextInput, { id: 'disabled', disabled: true, 'aria-label': 'Disabled' }),
    h(TextInput, { id: 'invalid', 'aria-invalid': true, 'aria-label': 'Invalid' }),
    h(
      'section',
      {
        id: 'neutral-palette',
        style: { display: 'flex', gap: 8, background: '#53302b', padding: 8 },
      },
      h(BadgeButton, { id: 'neutral-soft', tone: 'neutral' }, 'Neutral'),
      h(BadgeButton, { id: 'neutral-raised', tone: 'neutral', variant: 'raised' }, 'Raised'),
      h(BadgeButton, { id: 'neutral-ghost', tone: 'neutral', variant: 'ghost' }, 'Ghost'),
      h(BadgeButton, { id: 'neutral-error', tone: 'error' }, 'Error'),
    ),
  ),
);
const tmp = mkdtempSync(join(tmpdir(), 'bb-control-interactions-'));
const profile = join(tmp, 'profile');
const page = join(tmp, 'index.html');
writeFileSync(
  page,
  '<!doctype html><html><head><link rel="stylesheet" href="' +
    new URL('../dist/styles.css', import.meta.url).href +
    '"><style>*{transition:none!important;animation:none!important}main{display:grid;justify-items:start;gap:12px;padding:20px}</style></head><body>' +
    markup +
    '</body></html>',
);
const chrome = spawn(
  process.env.CHROME_BIN || '/usr/bin/google-chrome',
  [
    '--headless=new',
    '--blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4',
    '--disable-gpu',
    '--no-sandbox',
    '--disable-dev-shm-usage',
    '--allow-file-access-from-files',
    '--remote-debugging-port=0',
    '--user-data-dir=' + profile,
    pathToFileURL(page).href,
  ],
  { stdio: 'ignore' },
);
let socket;
try {
  const portFile = join(profile, 'DevToolsActivePort');
  for (let i = 0; i < 100 && !existsSync(portFile); i++) await delay(50);
  const [port] = readFileSync(portFile, 'utf8').split('\n');
  const targets = await (await fetch('http://127.0.0.1:' + port + '/json/list')).json();
  const target = targets.find((entry) => entry.type === 'page');
  assert.ok(target, 'Chromium page target');
  socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });
  let sequence = 0;
  const pending = new Map();
  socket.addEventListener('message', ({ data }) => {
    const message = JSON.parse(data);
    pending.get(message.id)?.(message);
    pending.delete(message.id);
  });
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = ++sequence;
      const timer = setTimeout(() => {
        pending.delete(id);
        reject(new Error(method + ' timed out'));
      }, 5000);
      pending.set(id, (message) => {
        clearTimeout(timer);
        if (message.error) reject(new Error(method + ': ' + message.error.message));
        else resolve(message.result);
      });
      socket.send(JSON.stringify({ id, method, params }));
    });
  const evaluate = async (expression) => {
    const result = await send('Runtime.evaluate', { expression, returnByValue: true });
    assert.ok(!result.exceptionDetails, JSON.stringify(result.exceptionDetails));
    return result.result.value;
  };
  for (let i = 0; i < 100 && (await evaluate('document.readyState')) !== 'complete'; i++)
    await delay(50);
  const measure = (selector) =>
    evaluate(`(() => {
    const e = document.querySelector(${JSON.stringify(selector)}), s = getComputedStyle(e), r = e.getBoundingClientRect();
    return { x:r.x, y:r.y, width:r.width, height:r.height, radius:s.borderRadius, bg:s.backgroundColor,
      image:s.backgroundImage, shadow:s.boxShadow, border:s.borderTopWidth, borderColor:s.borderTopColor, outline:s.outlineStyle, align:s.textAlign, backdrop:s.backdropFilter,
      outlineWidth:s.outlineWidth, offset:s.outlineOffset, hover:e.matches(':hover'), focus:e.matches(':focus-visible') };
  })()`);
  const hover = async (selector) => {
    const r = await measure(selector);
    await send('Input.dispatchMouseEvent', {
      type: 'mouseMoved',
      x: r.x + r.width / 2,
      y: r.y + r.height / 2,
    });
    assert.ok((await measure(selector)).hover, selector + ' hovered');
  };
  for (const [size, height] of [
    ['sm', 20],
    ['md', 24],
    ['lg', 28],
  ]) {
    const buttons = await Promise.all(
      [1, 2, 3].map((i) =>
        measure('#' + size + ' > :nth-child(' + i + ')' + (i === 2 ? ' button' : '')),
      ),
    );
    for (const button of buttons) {
      assert.equal(button.height, height);
      assert.equal(button.radius, '0px');
      assert.equal(button.border, '0px');
    }
    assert.equal(buttons[0].x + buttons[0].width, buttons[1].x);
    assert.equal(buttons[1].x + buttons[1].width, buttons[2].x);
    for (const i of [2, 3]) {
      const separator = await evaluate(
        `(() => {const s=getComputedStyle(document.querySelector('#${size} > :nth-child(${i})'),'::before');return [s.width,s.height,s.backgroundColor,s.pointerEvents]})()`,
      );
      assert.deepEqual(separator, ['1px', height / 2 + 'px', 'rgba(255, 255, 255, 0.1)', 'none']);
    }
  }
  const middle = '#md > :nth-child(2) button';
  const idle = await measure(middle);
  await hover(middle);
  assert.notEqual((await measure(middle)).bg, idle.bg);
  await evaluate(`document.querySelector(${JSON.stringify(middle)}).focus()`);
  const focused = await measure(middle);
  assert.equal(focused.focus, true);
  assert.equal(focused.outline, 'solid');
  assert.equal(focused.outlineWidth, '2px');
  assert.equal(focused.offset, '-2px');

  assert.ok(await evaluate("matchMedia('(hover: hover) and (pointer: fine)').matches"));
  const noticeIdle = await measure('#notice');
  await hover('#notice-body');
  assert.equal((await measure('#notice')).bg, noticeIdle.bg);
  await hover('#notice button');
  assert.notEqual((await measure('#notice')).bg, noticeIdle.bg);

  const dialog = await measure('#dialog');
  assert.equal(dialog.border, '0px');
  assert.notEqual(dialog.shadow, 'none');
  for (const appearance of ['soft', 'glass']) {
    await evaluate(`document.body.dataset.componentStyle = '${appearance}'`);
    const themed = await measure('#dialog');
    assert.deepEqual(
      [themed.bg, themed.shadow, themed.border],
      [dialog.bg, dialog.shadow, dialog.border],
    );
  }
  for (const selector of ['#disabled', '#invalid']) {
    const resting = await measure(selector);
    await hover(selector);
    const hovered = await measure(selector);
    assert.equal(hovered.image, resting.image, selector + ' must not gain the normal hover rim');
  }
  const input = await measure('#input');
  assert.equal(input.bg, 'rgb(18, 18, 18)');
  await hover('#input');
  const inputHover = await measure('#input');
  assert.equal(inputHover.bg, 'rgb(22, 22, 22)');
  assert.notEqual(inputHover.image, input.image);
  await evaluate("document.querySelector('#input').focus()");
  const inputFocus = await measure('#input');
  assert.equal(inputFocus.bg, input.bg);
  assert.notEqual(inputFocus.image, inputHover.image);
  assert.notEqual(inputFocus.shadow, inputHover.shadow);
  assert.equal(inputFocus.outline, 'none');
  // A filled neutral action must be achromatic even over a warm panel, and
  // its hover must remain distinguishable. A real semantic tone stays tinted.
  const rgba = (selector, property) =>
    evaluate(`(() => {
      const target = document.querySelector(${JSON.stringify(selector)});
      const context = document.createElement('canvas').getContext('2d');
      context.fillStyle = getComputedStyle(target)[${JSON.stringify(property)}];
      context.fillRect(0,0,1,1);
      return [...context.getImageData(0,0,1,1).data];
    })()`);
  const neutral = (color) => Math.max(...color.slice(0, 3)) - Math.min(...color.slice(0, 3)) <= 1;
  const originalMaterial = await evaluate('document.body.className');
  await evaluate("document.querySelector('#neutral-palette').scrollIntoView({block:'center'})");
  for (const mode of ['dark', 'light']) {
    if (mode === 'light') {
      await evaluate(`(() => {
        const root = document.documentElement;
        for (const [key, value] of Object.entries({50:5,100:10,200:26,300:43,400:92,500:140,600:173,700:191,750:207,800:217,900:232,950:245})) {
          root.style.setProperty('--bb-color-neutral-'+key, [value,value,value].join(' '));
        }
        root.style.setProperty('--bb-color-surface-1','245 245 245');
        root.style.setProperty('--bb-color-surface-2','232 232 232');
        root.style.setProperty('--bb-color-contrast-high','0 0 0');
      })()`);
    }
    for (const material of ['solid', 'glass']) {
      await evaluate(`document.body.className='ui-${material}'`);
      for (const selector of ['#neutral-soft', '#neutral-raised']) {
        for (const prop of ['backgroundColor', 'color']) {
          const color = await rgba(selector, prop);
          assert.ok(
            neutral(color) && color[3] === 255,
            `${mode}/${material} ${selector} ${prop}: ${color}`,
          );
        }
        await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 1, y: 1 });
        const rest = await rgba(selector, 'backgroundColor');
        await hover(selector);
        const hovered = await rgba(selector, 'backgroundColor');
        assert.ok(neutral(hovered) && hovered[3] === 255);
        assert.notDeepEqual(hovered, rest, `${mode}/${material} hover feedback`);
      }
      await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 1, y: 1 });
      assert.equal((await rgba('#neutral-ghost', 'backgroundColor'))[3], 0);
      assert.ok(!neutral(await rgba('#neutral-error', 'backgroundColor')));
    }
  }
  await evaluate(
    `document.body.className=${JSON.stringify(originalMaterial)}; document.documentElement.removeAttribute('style')`,
  );
  await evaluate("document.querySelector('#input').scrollIntoView({block:'center'})");
  await send('Emulation.setEmulatedMedia', {
    features: [{ name: 'prefers-reduced-transparency', value: 'reduce' }],
  });
  const opaque = await measure('#dialog');
  assert.notEqual(opaque.bg, dialog.bg);
  assert.match(opaque.bg, /^rgb\(/);
  const opaqueNotice = await measure('#notice');
  assert.match(opaqueNotice.bg, /^rgb\(/);
  assert.notEqual(opaqueNotice.bg, noticeIdle.bg);
  await send('Emulation.setEmulatedMedia', {
    features: [{ name: 'forced-colors', value: 'active' }],
  });
  const highContrast = await measure('#dialog');
  assert.equal(highContrast.border, '1px');
  assert.equal(highContrast.shadow, 'none');
  await evaluate("document.querySelector('#input').focus()");
  const contrastInput = await measure('#input');
  assert.equal(contrastInput.outline, 'solid');
  assert.equal(contrastInput.outlineWidth, '2px');
  process.stdout.write(
    'Joined action geometry/hover/focus, neutral palette in dark/light and Solid/Glass, notice header hover, input states and dialog accessibility surfaces passed.\n',
  );
} finally {
  socket?.close();
  if (chrome.exitCode === null && chrome.signalCode === null) {
    const exited = new Promise((resolve) => chrome.once('exit', resolve));
    chrome.kill();
    await exited;
  }
  rmSync(tmp, { recursive: true, force: true });
}
