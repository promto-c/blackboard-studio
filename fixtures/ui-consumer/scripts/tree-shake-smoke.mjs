import assert from 'node:assert/strict';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const fixtureRoot = dirname(dirname(fileURLToPath(import.meta.url)));

async function buildExport({ entry, label, maxBytes, excludedSymbols, external = [] }) {
  const result = await build({
    configFile: false,
    logLevel: 'error',
    build: {
      write: false,
      minify: true,
      lib: { entry: join(fixtureRoot, entry), formats: ['es'] },
      rollupOptions: {
        // This smoke measures whether the package retains unrelated exports.
        // Runtime dependencies are validated separately by the packed consumer build.
        external: (id) =>
          id === 'react' ||
          id === 'react/jsx-runtime' ||
          external.some((dependency) => id === dependency || id.startsWith(`${dependency}/`)),
      },
    },
  });

  const outputs = Array.isArray(result)
    ? result.flatMap((entryResult) => entryResult.output)
    : result.output;
  const code = outputs
    .filter((output) => output.type === 'chunk')
    .map((output) => output.code)
    .join('\n');

  assert.ok(
    Buffer.byteLength(code) <= maxBytes,
    `${label} output unexpectedly grew to ${Buffer.byteLength(code)} bytes`,
  );
  for (const symbol of excludedSymbols) {
    assert.doesNotMatch(code, new RegExp(symbol), `${label} retained unrelated ${symbol} code`);
  }

  process.stdout.write(`${label}: ${Buffer.byteLength(code)} byte ESM output\n`);
}

await buildExport({
  entry: 'src/tree-shake-ui-entry.ts',
  label: 'UI Badge tree-shake smoke',
  maxBytes: 4_000,
  excludedSymbols: ['NumberField', 'Combobox', 'Popover'],
  external: ['@base-ui/react', '@bb-studio/icons', 'tailwind-merge'],
});

await buildExport({
  entry: 'src/tree-shake-selection-list-entry.ts',
  label: 'UI SelectionList tree-shake smoke',
  maxBytes: 15_000,
  // SelectionList intentionally supports both menu and context-menu actions.
  excludedSymbols: ['@base-ui/react/(combobox|popover|select)', 'Combobox', 'Popover'],
  external: ['@base-ui/react', '@bb-studio/icons', 'tailwind-merge'],
});

await buildExport({
  entry: 'src/tree-shake-icons-entry.ts',
  label: 'Plus icon tree-shake smoke',
  maxBytes: 2_000,
  excludedSymbols: ['Channels', 'ArrowDown', 'XMark'],
});

process.stdout.write('Representative tree-shaking smoke passed.\n');
