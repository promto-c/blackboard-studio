// @vitest-environment node
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const packageRoot = process.cwd();
let fixtureRoot: string;
let normalCss: string;
let minifiedCss: string;

beforeAll(() => {
  fixtureRoot = mkdtempSync(join(tmpdir(), 'bb-ui-compiled-test-'));
  // Run the actual package compiler from a disposable package root. Its source
  // and dependencies are shared read-only; output never touches the live dist.
  mkdirSync(join(fixtureRoot, 'scripts'));
  mkdirSync(join(fixtureRoot, 'dist'));
  for (const directory of ['src', 'stories', '.ladle', 'node_modules']) {
    symlinkSync(join(packageRoot, directory), join(fixtureRoot, directory), 'junction');
  }
  for (const file of [
    'package.json',
    'tailwind.config.js',
    'postcss.config.js',
    'scripts/compile-styles.mjs',
  ]) {
    copyFileSync(join(packageRoot, file), join(fixtureRoot, file));
  }
  const compile = (args: string[]) => {
    const result = spawnSync(process.execPath, ['scripts/compile-styles.mjs', ...args], {
      cwd: fixtureRoot,
      encoding: 'utf8',
    });
    expect(result.status, result.stderr).toBe(0);
    return readFileSync(join(fixtureRoot, 'dist/styles.css'), 'utf8');
  };

  normalCss = compile([]);
  minifiedCss = compile(['--minify']);
}, 20_000);

afterAll(() => {
  if (fixtureRoot) rmSync(fixtureRoot, { recursive: true, force: true });
});

describe('compile-styles.mjs', () => {
  it('compiles both distributable stylesheets and copies theme and Tailwind license', () => {
    for (const css of [normalCss, minifiedCss]) {
      expect(css).not.toContain('@tailwind');
      expect(css).toContain('.bb-control-input');
      expect(css).toContain('.bb-action-surface');
      expect(css).toContain('.h-4');
    }
    expect(minifiedCss.length).toBeLessThan(normalCss.length);
    expect(readFileSync(join(fixtureRoot, 'dist/theme.css'), 'utf8')).toBe(
      readFileSync(join(packageRoot, 'src/styles/theme.css'), 'utf8'),
    );
    expect(
      readFileSync(join(fixtureRoot, 'dist/licenses/tailwindcss-LICENSE.txt'), 'utf8'),
    ).toContain('MIT License');
  });

  it('ships the theme-aware borderless Badge accent surface', () => {
    const css = normalCss;
    expect(css).toContain('--bb-color-accent-500');
    expect(css).toContain('#301f23');
    expect(css).toContain('--bb-warning-bg: #30261e;');
    expect(css).toContain('--bb-glass-tone-lift: 20%;');
    expect(css).toContain('--bb-glass-surface-alpha: 40%;');
    expect(css).toContain('--bb-glass-hover-alpha: 40%;');
    expect(css).toContain('--bb-glass-recessed-alpha: 75%;');
    expect(css).toContain('--bb-recessed-warm-bg: #211f1d;');
    expect(css).toContain('--bb-warning-bg-hover: #3a2e24;');
    expect(css).toContain('--bb-warning-fg-hover: #f0dfc8;');
    expect(css).toContain('.bb-warning-emphasis');
    expect(css).toContain('.bb-warning-text');
    expect(css).toContain('.bb-warning-copy');
    expect(css).toContain('.bb-warning-fill');
    expect(css).toContain('.bb-warning-outline');
    expect(css).toContain(".bb-feedback[data-tone='warning']");
    expect(css).toContain('--feedback-bg: var(--bb-warning-bg)');
  });

  it('includes the borderless HUD and readable caption overlays in the built stylesheet', () => {
    const css = minifiedCss;
    expect(css).toContain('.bb-overlay-hud{background-color:var(--bb-overlay-hud-bg)');
    expect(css).toContain('--bb-overlay-hud-bg:rgb(var(--bb-color-surface-2)/0.78)');
    expect(css).toContain('background-color:rgba(13,14,17,.88)');
    expect(css).toContain('--bb-error-bg:#301f23');
    expect(css).toContain('.bb-overlay-feedback');
    expect(css).toContain('var(--feedback-bg) 94%');
  });

  it('ships CSS-owned tones and canonical material/depth styling', () => {
    const css = normalCss;
    expect(css).toContain('.bb-badge-button[data-surface=');
    expect(css).toContain(".bb-badge-button[data-variant='raised']");
    expect(css).toContain(".bb-badge-button[data-variant='flat']");
    expect(css).toContain(".bb-badge-button[data-variant='recessed']");
    expect(css).toContain(".bb-badge-button[data-variant='ghost']");
    expect(css).toContain(".bb-badge-button[data-variant='dashed']");
    expect(css).not.toContain('data-depth');
    expect(css).not.toContain("data-surface='adaptive'");
    expect(css).not.toContain("data-surface='raised'");
    expect(css).not.toContain('--bb-badge-action-opacity');
    expect(css).not.toContain('--bb-badge-action-tone');
    expect(css).toContain('.bb-feedback[data-tone=');
    expect(css).toContain('var(--bb-warning-bg-hover)');
    expect(css).toContain('var(--feedback-bg-hover)');
    expect(css).toContain('var(--feedback-surface-hover-bg, var(--feedback-bg-hover))');
    expect(css).toContain("body.ui-glass .bb-feedback[data-surface='auto']");
    expect(css).toContain('prefers-reduced-transparency: reduce');
    expect(css).not.toContain('--bb-feedback-warning-rgb');
  });

  it('does not ship the legacy adaptive hover/color overrides', () => {
    const source = readFileSync(`${packageRoot}/src/styles/feedback.css`, 'utf8');
    expect(source).not.toContain('--feedback-adaptive-tint');
    expect(source).not.toContain('filter: brightness(1.1)');
    expect(source).toContain("body.ui-glass .bb-badge-button[data-surface='auto']");
    expect(source).toContain('background-color: var(--feedback-surface-hover-bg)');
    expect(source).toContain('.bb-badge-button[data-variant]');
    expect(source).toContain(".bb-badge-button[data-variant='dashed'][data-surface]");
    expect(source).toContain('outline: 1px dashed var(--bb-badge-dashed-outline)');
    expect(source).toContain('outline: 2px dashed var(--bb-badge-dashed-outline-focus)');
    expect(source).toContain('background-color: var(--bb-badge-ghost-hover-bg)');
  });

  it('shares elevated opacity tokens across solid, blurred, and responsive contexts', () => {
    const css = normalCss;
    expect(css).toContain('--bb-elevated-surface-default-opacity: 0.035;');
    expect(css).toContain('--bb-elevated-surface-blurred-opacity: 0.07;');
    expect(css).toContain('--bb-recessed-panel-blurred-opacity: 0.55;');
    expect(css).toContain('.bb-elevated-surface');
    expect(css).toContain('--bb-elevated-surface-opacity');
    expect(css).toContain('var(--bb-surface-elevation-soft)');
    expect(css).toContain('.bb-surface-context--blurred');
    expect(css).toContain('.bb-surface-context--desktop-blurred');
    expect(css).toContain('@supports (backdrop-filter: blur(1px))');
    expect(css).toContain('@media (min-width: 640px)');
    expect(css).toContain('.bb-elevated-surface--interactive:hover');
    expect(css).toContain('.bb-elevated-surface--opaque');
    expect(css).toContain('--bb-elevated-surface-opaque-color');
    const surfaceSource = readFileSync(`${packageRoot}/src/styles/surface-depth.css`, 'utf8');
    expect(surfaceSource).toMatch(/\.bb-elevated-surface--opaque\s*\{[^}]*background-color:/s);
    expect(surfaceSource).not.toMatch(/\.bb-elevated-surface--opaque\s*\{[^}]*background-image:/s);
    // The opacity is on the regular fill, not on the entire element and its content.
    expect(surfaceSource).not.toMatch(/\sopacity:\s*0\./);
    expect(surfaceSource).not.toMatch(/^\s*backdrop-filter:\s*blur\(/m);
  });

  it('keeps warm rows opaque and accessible fallbacks independent of parent blur', () => {
    const source = readFileSync(`${packageRoot}/src/styles/surface-depth.css`, 'utf8');
    const recessed = readFileSync(`${packageRoot}/src/styles/recessed-input.css`, 'utf8');
    expect(recessed).toContain(
      '--bb-recessed-panel-background: var(--bb-recessed-panel-warm-bg, var(--bb-recessed-warm-bg));',
    );
    expect(recessed).toContain('backdrop-filter: none;');
    expect(source).toContain('@media (prefers-reduced-transparency: reduce)');
    expect(source).toContain('.bb-recessed-panel-surface:not(.bb-recessed-panel-surface--warm)');
    expect(source).toContain('background-color: rgb(var(--bb-color-surface-3))');
    expect(source).toContain('@media (forced-colors: active)');
    expect(source).toContain('background-color: Canvas;');
  });

  it('shares one CSS elevation token across feedback and neutral surfaces', () => {
    const css = normalCss;
    expect(css).toContain('--bb-surface-elevation-soft:');
    expect(css).toContain('.bb-soft-surface-elevation');
    expect(css).not.toContain('--bb-feedback-elevation:');
  });

  it('ships a single recessed inline-property surface for compact selector and output chips', () => {
    const css = normalCss;
    expect(css).toContain('.bb-inline-property-surface');
    expect(css).toContain('.bb-inline-property--setting');
    expect(css).toContain('.bb-inline-property-label');
    expect(css).toContain('.bb-inline-property-value');
    expect(css).toMatch(
      /\.bb-inline-property-value\s*\{[^}]*color:\s*var\(--bb-inline-property-value-color\);[^}]*font-size:\s*11px;[^}]*font-weight:\s*500;[^}]*line-height:\s*1rem;/s,
    );
    expect(css).toContain('--bb-inline-property-label-color: #929f9a;');
    // A single 22px compact well: 16px line height + 3px per side.
    expect(css).toMatch(
      /\.bb-inline-property-surface\s*\{[^}]*min-height:\s*1\.375rem;[^}]*padding:\s*0\.1875rem 0\.5rem;[^}]*line-height:\s*1rem;/s,
    );
    // Mask Channel must not stack extra vertical padding inside that same well.
    expect(css).toMatch(
      /\.bb-inline-property--setting \.bb-inline-option-select__value\s*\{[^}]*padding:\s*0 0\.25rem;/s,
    );
  });

  it('shares the canonical recessed well with passive gallery containers', () => {
    const css = normalCss;
    expect(css).toMatch(
      /:is\(\.bb-recessed-number-surface,\s*\.bb-recessed-multiline-surface,\s*\.bb-recessed-panel-surface\)\s*\{[^}]*inset 0 2px 4px rgb\(0 0 0 \/ var\(--bb-recessed-depth-opacity, 0\.28\)\)/s,
    );
    expect(css).toMatch(
      /@media \(forced-colors: active\)\s*\{\s*\.bb-recessed-panel-surface\s*\{[^}]*border: 1px solid CanvasText;[^}]*box-shadow: none;/s,
    );
    expect(css).toMatch(
      /:is\(\.bb-recessed-number-surface,\s*\.bb-recessed-multiline-surface\)\s*\{\s*background:\s*#121212;/s,
    );
    expect(css).toContain('background: var(');
    expect(css).toContain(
      'rgb(var(--bb-color-neutral-950) / var(--bb-recessed-panel-opacity, 0.4))',
    );
    expect(css).toContain('--bb-recessed-panel-opacity: 0.35');
    // The warm model rows reuse the depth-2 well without changing the
    // existing gallery/input defaults or their high-contrast fallback.
    expect(css).toMatch(
      /\.bb-recessed-panel-surface--warm\s*\{[^}]*--bb-recessed-panel-background:\s*var\(--bb-recessed-panel-warm-bg, var\(--bb-recessed-warm-bg\)\);[^}]*--bb-recessed-depth-opacity:\s*0\.3;/s,
    );
    expect(css).toContain('--bb-recessed-panel-background,');
    expect(css).toContain('inset 0 -1px 0 rgb(255 255 255 / 0.035)');
  });

  it('sizes editing inputs from live text without native input width', () => {
    const css = normalCss;
    expect(css).toMatch(
      /\.bb-inline-property-edit-slot\s*\{[^}]*position:\s*relative;[^}]*min-width:\s*0;/s,
    );
    expect(css).toMatch(
      /\.bb-inline-property-edit-slot > span\s*\{[^}]*visibility:\s*hidden;[^}]*white-space:\s*pre;/s,
    );
    expect(css).toMatch(
      /\.bb-inline-property-edit-slot > input\s*\{[^}]*position:\s*absolute;[^}]*width:\s*100%;[^}]*min-width:\s*0;/s,
    );
  });

  it('gives inline properties inner focus feedback without a default outer ring', () => {
    const css = normalCss;
    expect(css).toMatch(
      /\.bb-inline-property-surface:focus-within\s*\{[^}]*outline: none;[^}]*inset 0 -1px 0 rgb\(var\(--bb-color-accent-300\) \/ 0\.12\)/s,
    );
    expect(css).toMatch(
      /\.bb-inline-property-surface:focus-visible,\s*\.bb-inline-property-surface:has\(:focus-visible\)\s*\{[^}]*outline: none;[^}]*inset 0 0 0 1px rgb\(var\(--bb-color-accent-300\) \/ 0\.12\)/s,
    );
    // High-contrast users must still receive a system-color outer outline.
    expect(css).toMatch(/@media \(forced-colors: active\)[\s\S]*outline: 2px solid Highlight;/);
    expect(css).not.toContain('outline-offset: 1px;\n}\n\n.bb-inline-property-surface:disabled');
  });

  it('ships opt-in neutral raised BadgeButton tokens without changing solid badges', () => {
    const css = normalCss;
    for (const value of [
      '--bb-neutral-action-raised-bg: #34383b;',
      '--bb-neutral-action-raised-bg-hover: #404549;',
      '--bb-neutral-action-raised-fg: #e0e3e5;',
      '--bb-neutral-action-raised-icon: #b4bec2;',
    ]) {
      expect(css).toContain(value);
    }
    expect(css).toContain(".bb-badge-button[data-variant='raised']");
    expect(css).toContain(".bb-badge-button[data-variant='raised'][data-tone='neutral']");
    expect(css).toContain(".bb-badge-button[data-variant='raised'][data-tone='neutral'] > svg");
    expect(css).toMatch(
      /inset 0 1px 0 rgba\(255, 255, 255, 0\.09\),\s*0 1px 2px rgba\(0, 0, 0, 0\.13\)/,
    );
  });

  it('keeps toast opacity in component CSS rather than Tailwind internals', () => {
    const css = normalCss;
    expect(css).toContain('.bb-toast-surface:hover');
    expect(css).toContain('.bb-toast-surface:focus-within');
    expect(css).toContain('var(--feedback-glass-tint) var(--bb-toast-surface-alpha)');
    expect(css).toContain('var(--feedback-glass-hover-tint) var(--bb-toast-surface-hover-alpha)');
    expect(css).not.toContain('aside.bb-toast-surface{--tw-bg-opacity');
  });

  it('lets component size and shape classes own geometry in Glass mode', () => {
    const source = readFileSync(`${packageRoot}/src/styles/glass-controls.css`, 'utf8');
    const surfaceRules = source.match(
      /\[data-component-style='glass'\] \.bb-control-input:not\(\.bb-text-input\),\s*\[data-component-style='glass'\] \.bb-control-button:not\(\.bb-action-surface\),\s*\[data-component-style='glass'\] \.bb-dropdown-surface:not\(\.bb-action-surface\)\s*\{([^}]*)\}/,
    );
    expect(surfaceRules).not.toBeNull();
    expect(surfaceRules?.[1]).not.toMatch(/(?:min-height|border-radius):/);
    expect(source).toMatch(
      /\[data-component-style='glass'\] \.bb-control-button:not\(\.bb-action-surface\)::after,\s*\[data-component-style='glass'\] \.bb-dropdown-surface:not\(\.bb-action-surface\)::after\s*\{[^}]*border-radius: inherit;/s,
    );
    expect(source).not.toContain('border-radius: calc(');
    expect(source).not.toContain('.bb-control-button.bb-control-toolbar');
    expect(source).not.toContain('.bb-toggle-button {');
    expect(source).not.toContain('.bb-split-control.bb-control-toolbar');
  });

  it('ships the input pointer feedback properties and excludes legacy input chrome', () => {
    const css = normalCss;
    expect(css).not.toContain('.bb-control-input.bb-text-input.bb-control-toolbar');
    expect(css).toContain('@property --bb-input-bloom-x');
    for (const value of ['x', 'top-strength', 'right-strength', 'left-strength']) {
      expect(css).toContain(`@property --bb-input-rim-${value}`);
    }
    for (const obsolete of ['y', 'bottom-strength']) {
      expect(css).not.toContain(`--bb-input-rim-${obsolete}`);
    }
    expect(css).toContain('--bb-input-focused-rim-intensity: 0.7');
    expect(css).toContain('prefers-reduced-motion: reduce');
    expect(css).not.toContain('--bb-rim-top-alpha: 0.065');
  });

  it('ships shared recessed input and panel surfaces without legacy glass chrome', () => {
    const css = normalCss;
    expect(css).toMatch(
      /:is\(\.bb-recessed-number-surface, \.bb-recessed-multiline-surface, \.bb-recessed-panel-surface\)\s*\{[^}]*border:\s*0;[^}]*border-radius:\s*8px;/s,
    );
    expect(css).toContain(
      ':is(.bb-recessed-number-surface, .bb-recessed-multiline-surface):focus-within',
    );
    expect(css).toContain(
      ":is(.bb-recessed-number-surface, .bb-recessed-multiline-surface)[aria-invalid='true']",
    );
    expect(css).toContain('@media (forced-colors: active)');
  });

  it('keeps typography system-font based', () => {
    const css = minifiedCss;
    expect(css).toContain('--bb-font-ui:');
    expect(css).toContain('--bb-font-mono:');
    expect(css).not.toContain('@font-face');
    expect(css).not.toContain('.woff');
  });
});
