/**
 * Run the repository-pinned native TypeScript compiler from any workspace.
 *
 * pnpm can retain package-local tsc shims supplied by TypeScript-aware
 * tooling; relying on PATH would silently run the JavaScript compatibility
 * compiler instead of the native checker.
 *
 * The compiler API stays available separately as `typescript` (JS toolchain).
 */
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const compiler = fileURLToPath(
  new URL('../node_modules/@typescript/native/bin/tsc', import.meta.url),
);
const result = spawnSync(process.execPath, [compiler, ...process.argv.slice(2)], {
  cwd: process.cwd(),
  stdio: 'inherit',
});

if (result.error) throw result.error;
if (result.signal) {
  process.kill(process.pid, result.signal);
} else {
  process.exitCode = result.status ?? 1;
}
