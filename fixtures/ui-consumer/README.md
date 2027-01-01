# UI package consumer fixture

This standalone Vite application validates the packed `@bb-studio/ui` consumer contract without
using Studio source, Tailwind configuration, aliases, or application CSS.

Run it from the repository root:

```bash
pnpm validate:ui-consumer
```

The validator builds and packs `@bb-studio/icons` and `@bb-studio/ui`, copies
this fixture into a temporary directory, installs only the tarballs and declared registry dependencies,
and runs TypeScript, Vite, ESM/CSS, and server-rendering smoke checks. The `artifacts` paths in this
fixture's manifest are populated only inside that temporary copy. Until the package family is
published, pnpm overrides intentionally resolve sibling package dependencies to their companion
tarballs instead of the public registry.
