# @bb-studio/icons

[![npm version](https://img.shields.io/npm/v/@bb-studio/icons)](https://www.npmjs.com/package/@bb-studio/icons)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](https://github.com/promto-c/blackboard-studio/blob/main/packages/icons/LICENSE)

[Source on GitHub](https://github.com/promto-c/blackboard-studio/tree/main/packages/icons)

React icon components used by Blackboard Studio and other creative-tool interfaces.

## Installation

Once published, install the package in your React 19 application:

```bash
npm install @bb-studio/icons
```

```tsx
import { Plus } from '@bb-studio/icons';

<Plus className="add-icon" />;
```

React is the package's only peer dependency.

## Usage conventions

Use named root exports so bundlers can retain only imported icons. Icons expose a `className`; size, color and layout are controlled by the host. Ordinary outline icons
share the exported `OutlineIconProps` contract. The icons that already accept native SVG props retain
that API. Check the exported type before supplying other native SVG attributes.
When an icon is contained in a named button or text label, make it decorative:

```tsx
import { Plus } from '@bb-studio/icons';

<button type="button" aria-label="Add item">
  <span aria-hidden="true">
    <Plus className="add-icon" />
  </span>
</button>
```

Style `.add-icon` in the host CSS (for example, `width: 16px; height: 16px`).

When composing with `@bb-studio/ui`, pass the icon component itself instead of a rendered node
to `IconButton` (`icon={Plus}`). The control owns its accessible name and default icon size.

## Source organization

Each public icon component has an identically named source file in `src/icons/` (for example,
`InspectCamera.tsx` contains `InspectCamera`). Shared implementation-only SVG geometry belongs
in `src/internal/` and is not exported from the package root. A dynamic component such as
`MergeOperationIcon` keeps its modes and related factory in the same file; do not create
public component aliases merely to match its internal shapes.

## Outline stroke contract

The design-system default for ordinary outline glyphs is **1.5 SVG user units**. New ordinary
outline icons inherit that weight from the root SVG. Existing glyphs with other weights retain
their reviewed appearance until a contextual visual migration is approved; do not bulk-normalize
previously authored artwork based solely on a literal number.

Omit the override for normal usage. If a particular position needs a different optical weight,
use the typed `strokeWidth` prop at that use site:

```tsx
import { Plus } from '@bb-studio/icons';

<Plus className="add-icon" />;
<Plus className="add-icon" strokeWidth={2} />;
```

This changes inherited outline stroke weight, not icon geometry, dimensions, fill, or opacity.
Do not use global SVG selectors, descendant stroke rules, or a second icon solely to change weight.
For a control that takes an icon component, use a named local component only when a documented
optical exception is needed; otherwise pass the shared icon directly.

Solid/fill-only icons and internally multi-weight glyphs (such as `MergeOperationIcon`) are
intentional exceptions: their authored shapes, fill, and independent line weights express meaning.
They do not expose a uniform stroke override. A contrasting filled accent inside an otherwise
uniform outline is preserved by the outline override.

## License

The package owner licenses their original code under [MIT](LICENSE).
Third-party materials retain their respective licenses. See [Third-party notices](THIRD_PARTY_NOTICES.md)
for the identified MIT-licensed icon artwork and its original license texts.
