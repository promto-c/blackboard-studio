import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { build } from 'tsup';

const external = ['react', 'react-dom', '@base-ui/react'];

// Keep the CommonJS entry bundled for require() consumers and generate the rolled-up public
// declarations from the root entry.
await build({
  clean: true,
  dts: true,
  entry: ['src/index.ts'],
  external,
  format: ['esm', 'cjs'],
  outDir: 'dist',
});

// Publish the ESM graph as separate modules. A single bundled ESM file retains top-level component
// setup such as displayName assignments, preventing consumer bundlers from dropping unused controls.
await build({
  bundle: false,
  clean: false,
  entry: ['src/**/*.{ts,tsx}'],
  external,
  format: ['esm'],
  outDir: 'dist',
});

// Source-relative imports intentionally omit extensions for the bundler-based development setup.
// Node ESM requires explicit extensions in the published output, so normalize generated specifiers.
for (const fileName of readdirSync('dist')) {
  if (!fileName.endsWith('.js')) continue;

  const filePath = join('dist', fileName);
  const source = readFileSync(filePath, 'utf8');
  const normalizedSource = source.replace(
    /(from\s+["'])(\.\/[^"']+)(["'])/g,
    (match, prefix, specifier, suffix) =>
      specifier.endsWith('.js') ? match : `${prefix}${specifier}.js${suffix}`,
  );

  if (normalizedSource !== source) writeFileSync(filePath, normalizedSource);
}
