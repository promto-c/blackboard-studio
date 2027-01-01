/**
 * Styles compilation for the ui package — the single place that knows how
 * Tailwind is invoked here. Used by:
 *   - `build`    → one-shot minified compile (`node scripts/compile-styles.mjs --minify`)
 *   - `dev`      → one-shot compile on every tsup rebuild (via `--onSuccess`)
 *   - `dev:css`  → long-running watch (`node scripts/compile-styles.mjs --watch`)
 *
 * Tailwind runs through Node so the commands work on every platform (no shell
 * `cp` or `.cmd` resolution), and stdio is inherited so Tailwind output shows
 * up in the terminal. `theme.css` is synced into dist so the `./theme.css`
 * export stays valid in every mode.
 */
import { spawn, spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const packageDir = path.resolve(scriptDir, '..');

const require = createRequire(import.meta.url);
const tailwindCli = require.resolve('tailwindcss/lib/cli.js');
const tailwindLicense = path.join(
  path.dirname(require.resolve('tailwindcss/package.json')),
  'LICENSE',
);
const licenseOutputDir = path.join(packageDir, 'dist/licenses');

const stylesInput = path.join(packageDir, 'src/styles/styles.css');
const stylesOutput = path.join(packageDir, 'dist/styles.css');
const themeInput = path.join(packageDir, 'src/styles/theme.css');
const themeOutput = path.join(packageDir, 'dist/theme.css');
const isWatch = process.argv.includes('--watch');
const isMinify = process.argv.includes('--minify');

// Note: `tailwindCli` must be argv[1] (right after process.execPath) — a bare
// `node -c <config>` would be parsed as Node's own `--check` flag.
const tailwindArgs = [
  tailwindCli,
  '-c',
  path.join(packageDir, 'tailwind.config.js'),
  '-i',
  stylesInput,
  '-o',
  stylesOutput,
];
if (isMinify) {
  tailwindArgs.push('--minify');
}

const syncCompanionFiles = () => {
  copyFileSync(themeInput, themeOutput);
  // The distributed stylesheet contains Tailwind CSS generated from MIT-licensed sources.
  mkdirSync(licenseOutputDir, { recursive: true });
  copyFileSync(tailwindLicense, path.join(licenseOutputDir, 'tailwindcss-LICENSE.txt'));
};

if (isWatch) {
  syncCompanionFiles();

  // Keep Tailwind alive when stdin closes, and wait for the child to exit
  // after forwarding termination signals so the watcher cannot be orphaned.
  const child = spawn(process.execPath, [...tailwindArgs, '--watch=always'], {
    cwd: packageDir,
    stdio: 'inherit',
  });

  const signalExitCodes = {
    SIGINT: 130,
    SIGTERM: 143,
  };
  const forwardSignal = (signal) => {
    child.kill(signal);
  };

  process.on('SIGINT', () => forwardSignal('SIGINT'));
  process.on('SIGTERM', () => forwardSignal('SIGTERM'));

  child.on('error', (error) => {
    console.error('[ui:css] failed to start Tailwind:', error.message);
    process.exit(1);
  });
  child.on('exit', (code, signal) => {
    if (signal) {
      process.exit(signalExitCodes[signal] ?? 1);
    }
    process.exit(code ?? 0);
  });
} else {
  const result = spawnSync(process.execPath, tailwindArgs, {
    cwd: packageDir,
    stdio: 'inherit',
  });
  if (result.error) {
    console.error('[ui:css] failed to start Tailwind:', result.error.message);
    process.exit(1);
  }
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
  syncCompanionFiles();
}
