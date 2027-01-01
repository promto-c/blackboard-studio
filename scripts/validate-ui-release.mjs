import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const repoRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const artifactRoot = mkdtempSync(join(tmpdir(), 'bb-ui-release-'));
const pnpmCommand = process.platform === 'win32' ? 'pnpm.cmd' : 'pnpm';
const releasePackages = [
  { directory: 'icons', name: '@bb-studio/icons' },
  { directory: 'ui', name: '@bb-studio/ui' },
];

function runPnpm(args, cwd = repoRoot) {
  process.stdout.write(`\n> pnpm ${args.join(' ')}\n`);

  const result = spawnSync(pnpmCommand, args, {
    cwd,
    env: { ...process.env, CI: '1' },
    stdio: 'inherit',
  });

  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error(`pnpm ${args.join(' ')} exited with status ${String(result.status)}`);
  }
}

function getTarballPath({ directory, name }) {
  const packageRoot = join(repoRoot, 'packages', directory);
  const manifest = JSON.parse(readFileSync(join(packageRoot, 'package.json'), 'utf8'));
  const archiveName = `${name.slice(1).replace('/', '-')}-${manifest.version}.tgz`;
  return { archivePath: join(artifactRoot, archiveName), packageRoot };
}

try {
  for (const packageInfo of releasePackages) {
    runPnpm(['--filter', packageInfo.name, 'build']);
    const { packageRoot } = getTarballPath(packageInfo);
    runPnpm(['pack', '--pack-destination', artifactRoot], packageRoot);
  }

  for (const packageInfo of releasePackages) {
    const { archivePath } = getTarballPath(packageInfo);
    runPnpm(['exec', 'publint', archivePath, '--strict']);
    // CSS subpaths have no JavaScript declarations. Their presence and imports are covered by the
    // isolated consumer; ATTW validates the package's JavaScript/type entrypoint here.
    runPnpm([
      'exec',
      'attw',
      archivePath,
      '--profile',
      'strict',
      '--entrypoints',
      '.',
      '--no-emoji',
      '--no-color',
    ]);
  }

  runPnpm(['validate:ui-consumer']);
  process.stdout.write('\nUI package release validation passed.\n');
} finally {
  rmSync(artifactRoot, { force: true, recursive: true });
}
