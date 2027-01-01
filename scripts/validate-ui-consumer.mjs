import { cpSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const repoRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const fixtureSource = join(repoRoot, 'fixtures', 'ui-consumer');
const temporaryRoot = mkdtempSync(join(tmpdir(), 'bb-ui-consumer-'));
const fixtureRoot = join(temporaryRoot, 'fixture');
const artifactRoot = join(fixtureRoot, 'artifacts');
const pnpmCommand = process.platform === 'win32' ? 'pnpm.cmd' : 'pnpm';

function runPnpm(args, cwd) {
  process.stdout.write(`\n> pnpm ${args.join(' ')}\n`);

  const result = spawnSync(pnpmCommand, args, {
    cwd,
    env: { ...process.env, CI: '1' },
    stdio: 'inherit',
  });

  if (result.error) {
    throw result.error;
  }

  if (result.status !== 0) {
    throw new Error(`pnpm ${args.join(' ')} exited with status ${String(result.status)}`);
  }
}

try {
  cpSync(fixtureSource, fixtureRoot, { recursive: true });
  mkdirSync(artifactRoot);

  for (const packageName of ['@bb-studio/icons', '@bb-studio/ui']) {
    runPnpm(['--filter', packageName, 'build'], repoRoot);
  }

  for (const packageDirectory of ['icons', 'ui']) {
    runPnpm(
      ['pack', '--pack-destination', artifactRoot],
      join(repoRoot, 'packages', packageDirectory),
    );
  }

  runPnpm(['install'], fixtureRoot);
  runPnpm(['typecheck'], fixtureRoot);
  runPnpm(['build'], fixtureRoot);
  runPnpm(['tree-shake:smoke'], fixtureRoot);
  runPnpm(['ssr:smoke'], fixtureRoot);

  process.stdout.write('\nExternal @bb-studio/ui consumer validation passed.\n');
} finally {
  rmSync(temporaryRoot, { force: true, recursive: true });
}
