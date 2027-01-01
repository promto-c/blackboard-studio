# @bb-studio/ui

[![npm version](https://img.shields.io/npm/v/@bb-studio/ui)](https://www.npmjs.com/package/@bb-studio/ui)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](https://github.com/promto-c/blackboard-studio/blob/main/packages/ui/LICENSE)

[Source on GitHub](https://github.com/promto-c/blackboard-studio/tree/main/packages/ui)

Accessible, domain-neutral React controls used by Blackboard Studio and other creative-tool
interfaces. Components ship with compiled CSS and do not require Blackboard Studio application state,
Tailwind configuration, or source scanning.

## Component previews

![Buttons, compact actions, input fields and selection controls](https://raw.githubusercontent.com/promto-c/blackboard-studio/main/docs/assets/ui-controls.png)

Canonical controls at their normal rendered sizes, including selected and disabled states.

![Composed settings panel with preset selection, output fields and feedback](https://raw.githubusercontent.com/promto-c/blackboard-studio/main/docs/assets/ui-settings.png)

A sample settings layout assembled from library controls.

## Setup

Once published, install the packages in your React 19 application:

```bash
npm install @bb-studio/ui @bb-studio/icons
```

React and React DOM 19 are peer dependencies. Use the named root exports and import compiled
CSS once in your app entry point:

```tsx
import '@bb-studio/ui/styles.css';
import { Button, Field, TextInput } from '@bb-studio/ui';
import { useState } from 'react';

export function RenameForm({ onSave }: { onSave: (name: string) => void }) {
  const [name, setName] = useState('');
  return (
    <form onSubmit={(event) => { event.preventDefault(); onSave(name.trim()); }}>
      <Field label="Name" description="A descriptive name">
        <TextInput name="name" value={name} onValueChange={setName} required />
      </Field>
      <Button type="submit" tone="accent" disabled={!name.trim()}>Save</Button>
    </form>
  );
}
```

Import `@bb-studio/ui/theme.css` separately only when theme tokens are needed without the
component stylesheet. No host Tailwind build or source scan is required. Do not import
implementation files from `src/` or `dist/`.

## Choose components by task

Prefer a component that already expresses the interaction. Use named props for control
appearance, size and state; reserve custom classes for host layout, not equivalent defaults.
This task index highlights the recommended root exports, rather than promising that every
export is a general-purpose component.

| Task | Choose | Contract |
| --- | --- | --- |
| General action, compact action, icon action | `Button`, `BadgeButton`, `IconButton` | Text actions, small contextual actions, square icon-only actions |
| Persistent on/off or exclusive choice | `ToggleButton`, `Checkbox`, `Switch`, `SegmentedControl` | Use toggle or choice semantics, not a simulated selected button |
| Joined independent commands | `ActionGroup` with ghost `BadgeButton` children | One surface, independently focusable actions |
| Text, search, numeric entry | `TextInput`, `SearchField`, `NumberInput`, `NumberField` | Native text/number versus formatted grouped numeric editing |
| Multiline editing | `TextArea`, `ResizableTextArea`, `AutoTextArea` | Native resize, explicit viewport resize, or content growth |
| Choose one option | `Select`, `Combobox`, `SelectionList` | Popup selection, searchable popup, or visible list |
| Compact menu choice | `InlineOptionMenu`, `MenuSelectionItem`, `ContextMenuSelectionItem` | Use checked choice semantics rather than ordinary commands |
| Command menus and contextual actions | `Menu`, `ContextMenu`, `Popover`, `Tooltip` | Separate commands, anchored content, descriptive hints |
| Forms and confirmation | `Field`, `FieldValidationMessage`, `Dialog`, `ConfirmDialog`, `TextInputDialog` | Label, description, validation and modal interaction |
| Continuous/range values | `Slider`, `RangeSlider`, `ColorInput`, `ColorPicker`, `RatingField` | Host owns value and domain meaning |
| Media and time navigation | `FrameSlider`, `FrameTransport`, `AudioTransport`, `AudioWaveform`, `AudioRecorder` | Shared presentation; host owns media processing and playback |
| Status and progress | `Badge`, `InlineNotice`, `ActionNotice`, `StatusSurface`, `ToastSurface`, `JobStatusCard` | Semantic feedback tone and appropriate surface |
| Panels and scrolling | `PanelBody`, `ScrollArea`, `DocumentScrollbar`, `CollapsibleSection`, `Splitter` | Keep one owner for scrolling and resize |
| Persistent navigation and floating actions | `FloatingNavigation`, `FloatingPanel`, `CollapsingHeader` | Host placement; shared decorative blur and interaction |
| Application status and diagnostics | `AppStatusPopover`, `AppStatusSummary`, `DiagnosticPanel` | Supply host facts and actions rather than duplicate status UI |

### Interaction conventions

- Custom component props are available as named types from the package root, for example
  `AudioRecorderProps`, `AccentColorPickerProps`, and `PanelBodyProps`.

- Use visible text, a native associated label or an explicit `aria-label` for every input
  and button. `IconButton` requires a `tooltip` which supplies its accessible name unless
  overridden. Keep icons decorative when the surrounding control already has a name.
- For native controls that support both `value` and `defaultValue`, choose controlled or
  uncontrolled state once. Use typed semantic callbacks such as `onValueChange` for value-oriented
  controls, and native event props when the component exposes them. Inspect the exported prop
  type for the exact contract; not every control implements the same callback.
- Use actual `disabled`, `readOnly`, or pressed/expanded semantics where applicable; visual tone
  alone is not semantic state. A `BadgeButton` disclosure uses `aria-expanded` and
  `aria-controls`; a real toggle uses `ToggleButton`.
- Never use a tooltip as the only way to discover a required mobile action. Compact control
  sizes are useful in dense desktop editors; leave enough touch space or choose a larger
  suitable control on mobile. Preserve keyboard focus and reduced-motion preferences.

## Floating panels over scrolling content

Use `FloatingPanel` for persistent top/bottom controls, players, toolbars, or action panels that
overlap scrolling content. It owns the opaque shared panel surface, subtle elevation, a 64px
progressive backdrop blur, one continuous strongest blur layer through the edge clearance, and feathered side edges.
Do not recreate the effect using application CSS, viewport-height blur, or JavaScript scroll handlers.

```tsx
import { FloatingPanel, Button } from '@bb-studio/ui';

<FloatingPanel offset="calc(var(--bb-floating-navigation-clearance) + 0.5rem)">
  <Button>Play</Button>
</FloatingPanel>;
<FloatingPanel edge="top" offset={12}>
  <Button>Filter</Button>
</FloatingPanel>;
```

- Defaults: `edge="bottom"`, `position="sticky"`, offset 0, `blurWidth="full"`. Use `position="fixed"`
  for a viewport overlay, and set its width through host layout (e.g. `className="max-w-lg"`).
- Prefer `blurWidth="full"` (the default) for scroll-edge chrome spanning a content region. Set
  `--bb-floating-backdrop-max-width` on the host/content shell to cap the effect to a centered,
  narrower content column, not the whole desktop. Use `blurWidth="panel"` only for an isolated
  panel halo with feathered sides. Navigation uses the same width contract when `scrollEdge` is enabled.
- Opt into `fadeAtScrollEnd` on bottom panels or floating navigation over the root document scroller.
  Blur smoothly reaches zero across the final 64px of scroll, without changing layout. Off by
  default because nested scrollers and persistent glass chrome may need a constant effect.
- The host owns placement, responsive clearance, scrollable content, and accessible labels.
  Set `--bb-floating-panel-offset` on the outer class for responsive offsets; the `offset` prop
  takes precedence. Use `surfaceClassName` only for inner content layout.
- The backdrop is decorative, non-interactive, and independent of the opaque controls. It falls
  back to a gentle tint when blur is unsupported and is disabled for reduced transparency or
  forced colors. The effect is bounded to the panel and its edge clearance.
- Use an unclipped outer panel, let the enclosing scrollport own clipping, and reserve enough
  space for controls so the last content remains reachable. The workbench's **Layout / Floating
  panel** example shows both directions. For ordinary non-overlapping panels use
  `PANEL_ISLAND_CLASS`; for app navigation use `FloatingNavigation`. Set `scrollEdge` on a floating navigation only when no adjacent floating panel already owns the backdrop; inline desktop navigation never renders the effect.

## Collapsing sticky identity headers

Use `CollapsingHeader` when an app identity should shrink smoothly as its document scrolls.
It shares the top-edge progressive backdrop and continuously scales the blur radii and tint
from zero to their normal values. The title/logo scale to 78% by default over 64 CSS pixels;
actions keep their original size. The stable layout slot prevents scroll/size feedback.
Supply one `FloatingNavigation desktop="inline"` through the optional `navigation` slot to
morph the desktop navigation from a full-width row into the compact trailing header area.
The mobile navigation remains at the bottom, with no duplicated controls.

```tsx
<CollapsingHeader actions={<IconButton icon={Cog} tooltip="Settings" />}>
  <Logo />
  <h1>My app</h1>
</CollapsingHeader>
```

Use the root document scroller. Native scroll-driven animation is preferred; older browsers
use one passive, frame-coalesced scalar update. Respect reduced motion and reduced transparency.
Do not copy the backdrop or create a separate scroll listener in the consumer.

## Rich selectable lists

Use `SelectionList` for an explicit list where one item is active. Options share the same rich content
contract as `Select` and `Combobox`: label, secondary label, badges, trailing metadata, and an optional
independent trailing action.

```tsx
<SelectionList
  label="Projects"
  value={projectId}
  density="compact"
  items={[
    {
      value: 'project-a',
      label: 'Demo 4K',
      secondaryLabel: '3840×2160 · 25 fps',
      trailingAction: {
        label: local ? 'Remove browser-local media copy' : 'Save a browser-local media copy',
        restingIcon: <span aria-hidden>●</span>,
        restingContent: local ? 'Local copy' : 'Server',
        icon: <span aria-hidden>↕</span>,
        content: local ? 'Remove local' : 'Save local',
        tone: local ? 'error' : 'neutral',
        onSelect: toggleLocal,
      },
    },
  ]}
  onValueChange={setProjectId}
/>
```

`trailingLabel` is non-interactive metadata when state and action should remain visibly separate.
For a compact state/action control, give `trailingAction` a `restingContent`/`restingIcon`; the resting
state morphs to verb-first `content`/`icon` on hover or keyboard focus, while touch/no-hover devices
show the action directly. The control reserves space for both presentations so rows do not jitter.
Use `pressed` only when the action itself is genuinely a toggle that should expose `aria-pressed`.
`disabled` keeps busy or unavailable actions inert.
`SelectionList.actions` remains the slot for actions that belong to the whole list rather than one row.

Use `Combobox` for searchable choices, not a search input embedded in a command menu. Its input
keeps DOM focus while the highlighted option changes through pointer or keyboard navigation.
For compact inline property controls, use `layout="inline"`. Optional `triggerContent` replaces
only the trigger presentation; the primitive still owns focus, opening, selection, and keyboard
interaction. Provide an explicit accessible name when supplying custom trigger content.

Selected options in `Select`, `Combobox`, and `SelectionList` share the same subtle accent highlight
and small emerald checkmark. For menu-backed choices, use `MenuSelectionItem` or
`ContextMenuSelectionItem` with `selected`: the row receives the same selected state and trailing
checkmark; ordinary `MenuItem` and `ContextMenuItem` commands remain unchanged. For compact button lists outside a menu, use `SelectionRow` with
`variant="option"`; its default surface variant remains suited to larger cards.

`SearchField` is a complete compact search input. It reuses `TextInput` internally and owns its
leading search icon, contextual clear action, and focus restoration. Callers provide one value
binding and no child input:

```tsx
<SearchField
  value={query}
  onValueChange={setQuery}
  placeholder="Search effects"
  aria-label="Search effects"
/>
```

It also supports `defaultValue` for uncontrolled use, native input events and refs, and optional
`size`, `compact`, `className` (outer layout), `inputClassName`, and `clearLabel`.
For headless primitives whose input must retain keyboard, ARIA, and filtering semantics, supply
`input={<ComboboxPrimitive.Input ... />}` and `onValueChange` for clearing; the supplied input
continues to own its native behavior. The public `ref` points to the underlying input in either
mode.

## Cursor ownership

Import the package stylesheet once. Its semantic control defaults supply pointer cursors for
buttons, link actions, choices and native sliders; text remains selectable in editable fields
and opt-in `data-text-selection-scope` regions. Disabled controls use not-allowed,
read-only choices use the default arrow, and popup options use the desktop-style default arrow.
Components own special drag, resize, scrubbing and viewport cursors; consumers should not
recreate the host-wide cursor reset or force a pointer onto descendants.

Run `pnpm --filter @bb-studio/ui test:cursors` after building the packages to verify
computed cursors against the exported package CSS in Chromium without a host stylesheet.

## Sliders and navigators

`Slider` is a native range input with controlled/uncontrolled state, live-change/final-commit semantics,
a forwarded input ref, native input attributes/events, and optional non-interactive track content.
Application-specific frame, item, cache, or status semantics stay above the generic control.

```tsx
const sliderRef = useRef<HTMLInputElement>(null);

<Slider
  ref={sliderRef}
  label="Frame navigator"
  value={frame}
  min={0}
  max={frameCount - 1}
  step={1}
  name="frame"
  onValueChange={setFrame}
  onValueCommit={commitFrame}
  trackOverlay={<FrameStatusStrip />}
/>;
```

`className` targets the native range input; `rootClassName` targets the outer layout element. Native
handlers are composed with the semantic slider behavior and may call `preventDefault()` to suppress the
corresponding internal interaction step. `trackOverlay` is pointer-inert and renders beneath the range
input, so applications can add cache/status marks without reimplementing slider behavior.

For temporal media, prefer `FrameSlider` over assembling frame semantics around `Slider` again. It adds
integer frame bounds, optional markers, Shift-to-marker snapping, a hover guide, delayed hover content,
and structured multi-track status rendering. Use `statusTracks` for cache/decode/inference stages instead
of rebuilding SVG or absolute-position geometry in each application:

```tsx
const statusTracks = [
  {
    id: 'decode',
    label: 'Decode',
    color: '#58aee8',
    segments: frameNumbersToRanges(decodedFrames, startFrame, endFrame).map((range) => ({
      ...range,
      state: 'cached',
    })),
  },
  {
    id: 'inference',
    label: 'Inference',
    color: '#43d2b3',
    segments: frameNumbersToRanges(inferenceFrames, startFrame, endFrame).map((range) => ({
      ...range,
      state: 'cached',
    })),
  },
];

<FrameSlider
  label="Timeline frame"
  value={frame}
  minFrame={startFrame}
  maxFrame={endFrame}
  markers={keyframes}
  statusTracks={statusTracks}
  onFrameChange={seek}
  renderHoverContent={(hoverFrame, activeTracks) => (
    <FrameStatus frame={hoverFrame} activeTracks={activeTracks} />
  )}
/>;
```

Each `FrameStatusTrack` owns a label/color plus ordered `segments`. A segment carries inclusive
`startFrame`/`endFrame`, optional `state`, color override, and opacity. Multiple tracks render as stacked
rows; multiple segments in one track layer on the same row, which covers consolidated cache state such
as availability + caching + cached. `frameNumbersToRanges` and `frameFlagsToRanges` convert common sparse
or boolean frame data into contiguous ranges. `getFrameStatusHits` is the shared lookup used for hover
readouts. `trackOverlay` remains available only for visuals that do not fit the structured track model.

Use `renderMarker={(frame) => <MarkerDecoration frame={frame} />}` to replace the default marker
visuals. The slider bounds, sorts, and deduplicates `markers` before rendering them and still uses those
frames for Shift snapping. Each decoration sits in a centered, pointer-inert
`.bb-frame-slider__marker-slot` wrapper with no default fill or shape. Return decorative content only;
seeking and keyboard interaction remain on the native slider.

Use `FrameTransport` for the reusable player shell: first, previous, play/pause, next, last, slider, and
optional readout. Its default slider is `FrameSlider`; pass `slider` only when an application genuinely
needs a richer composition of the same shared frame slider.

```tsx
<FrameTransport
  frame={frame}
  minFrame={startFrame}
  maxFrame={endFrame}
  isPlaying={isPlaying}
  onFrameChange={seek}
  onPlayPause={togglePlayback}
  slider={<CacheAwareFrameSlider />}
  readout={<FrameReadout />}
/>
```

Do not create app-specific transport buttons or raw range inputs when these contracts fit. Keep playback
scheduling and domain-specific cache/tracking state in the application; the shared package owns the
transport interaction, temporal slider behavior, accessibility, and visual foundation.

For audio, use `AudioTransport` with seconds and a host-owned playback clock. The optional loop,
volume and mute controls remain controlled. The default recessed surface belongs to AudioTransport; use
`surface="plain"` only for an already-styled host. It has no dependency on media elements or audio
processing, so the same component works for HTML audio, Web Audio and custom engines.

```tsx
<AudioTransport
  currentTime={seconds}
  duration={duration}
  isPlaying={playing}
  onPlayPause={togglePlayback}
  onSeek={seek}
  loop={loop}
  onLoopChange={setLoop}
  volume={volume}
  onVolumeChange={setVolume}
  muted={muted}
  onMutedChange={setMuted}
/>
```

## Segmented choices

`SegmentedControl` is the canonical single-choice group with an inset (recessed)
track. Use `onValueChange` for semantic selection changes, not an event callback.
Values may be typed string unions or numbers; each option can include an
accessible label, decorative icon, description, or trailing metadata.

```tsx
<SegmentedControl
  aria-label="Preview mode"
  layout="fill"
  options={[
    { value: 'image', label: 'Image' },
    { value: 'sequence', label: 'Sequence', description: 'Image sequence' },
  ]}
  value={mode}
  onValueChange={setMode}
/>
```

Single-line outer heights are 24px (xs), 28px (sm), and 32px (md, default).
The inner segments sit within a 2px inset; descriptions grow naturally. Reserve xs
for compact toolbar controls. By default segments take only their content width. `layout="fill"` distributes
options equally across the available width, useful in property inspectors.
For independent toolbar actions or animated editor tab strips, compose a
separate action group rather than mixing unrelated commands into radio choices.

## Compact controls

`IconButton` uses a square target of 16px (`xs`, 12px icon), 20px (`sm`, default), 24px (`md`), or 28px (`lg`). The other sizes use a 16px icon. Keyboard focus uses a 1px muted accent outline with a 1px offset; mouse hover does not add an outline. Reserve `xs` for space-constrained secondary HUD actions. Use `tone` for semantic feedback (neutral by default). `variant="plain"` keeps its
background transparent on hover, while the default `ghost` variant adds a hover background. Both
variants retain tooltip, native button, and keyboard focus behavior.

`ToggleButton` is an inline pressed/unpressed button by default (`size="md"`, 32px), with
`size="sm"` for the compact 28px inline control. Use `layout="tile"` for a vertical tool
button with an icon above its uppercase label, and omit `size` for tiles. Both layouts retain
native toggle semantics, including controlled `pressed`, uncontrolled `defaultPressed`, and
`onPressedChange`.

`TextInput`, `NumberInput`, and `SearchField` share `size="md"` (32px, default)
and `size="sm"` (28px). For the medium control, `compact` enables tighter typography
and padding without changing its height. TextInput and NumberInput default to regular;
SearchField defaults to compact, so use `compact={false}` for regular medium SearchField.
NumberInput preserves native numeric semantics; TextInput and SearchField support native change events.
Uncontrolled SearchField follows a successful native form reset without emitting a change; controlled values remain caller-owned.

`NumberField` uses a 36px (`lg`, default), 32px (`md`), or 28px (`sm`) grouped control.
Its formatted value, native input, commit/change events, optional suffix, and steppers remain distinct
from the native `NumberInput`. Specialized consumers can retain custom input typography or padding
using `className`, without overriding group height.

`InlineDimensionPair` groups width and height fields with the default accessible name
“Dimensions”; pass `aria-label` for a more specific name such as “Output resolution”.

## Button and BadgeButton

```tsx
import { Button, BadgeButton } from '@bb-studio/ui';

<Button>Cancel</Button>
<Button tone="accent">Apply</Button>
<Button tone="error">Delete</Button>
<Button variant="ghost" tone="error">Remove</Button>
<Button variant="outline" tone="accent">Preview</Button>
<BadgeButton tone="warning">Review</BadgeButton>
```

Button defaults to `variant="soft"`, `tone="neutral"`, `size="md"` (32px).
Use `size="sm"` for compact 28px actions: 11px text, 4px icon gap and 10px
horizontal padding, aligned with BadgeButton lg. IconButton and other controls retain their independent size APIs.
Its appearances are soft, raised, solid, outline and ghost; tone uses the same
semantic values as BadgeButton: neutral, accent, info, success, warning and error.
BadgeButton remains the compact contextual action with its own existing appearances
and sizing. Omit default props; specify only intentionally different appearance or tone.

## Document scrollbar

Use `DocumentScrollbar` once at the app root when the **document itself** scrolls.
It shares the overlay-thumb geometry and style with `ScrollArea` without replacing
the native document scroll source. It therefore composes with `CollapsingHeader`,
`FloatingPanel` and `FloatingNavigation` root scroll-edge effects using the same
scroll offset. Touch and forced-color devices retain their native scrollbar.

```tsx
import { DocumentScrollbar } from '@bb-studio/ui';

<>
  <App />
  <DocumentScrollbar />
</>
```

Use `ScrollArea` for independently scrolling panels, not to wrap the entire
document just to restyle its scrollbar.


## Multiline inputs

Choose the control by interaction, not by appearance:

- `TextArea`: ordinary native multiline field with `rows`, vertical browser resizing, native form attributes and `onChange` / `onValueChange`.
- `ResizableTextArea`: shared scrolling viewport with keyboard/pointer resize handle; defaults to min 36, initial 176, max 280 pixels. Use `minHeight`, `defaultHeight` and `maxHeight` for explicit sizing.
- `AutoTextArea`: transparent, content-growing input for chat-style host surfaces, capped by `maxHeight`; preserves caret-aware scrolling without a manual resize handle.

Uncontrolled growing textareas remeasure after a successful native form reset. AutoTextArea
also grows on native input without requiring React state.

`AutoTextArea` defaults to minimum 24px and maximum 208px; it uses native `onChange`, not
`onValueChange`. `ResizableTextArea` supports an optional `onHeightChange` and
`onHeightCommit` for live resize and completion. All forward refs to the native textarea. For the scrolling controls, `className` targets the textarea, while `rootClassName` and `viewportClassName` target their respective containers.


## Select and Combobox presentation

```tsx
<Select aria-label="Output format" size="md" items={[{ value: "png", label: "PNG" }]} defaultValue="png" />
<Combobox aria-label="Model" layout="inline" items={[{ value: "small", label: "Small" }, { value: "large", label: "Large" }]} defaultValue="small" />
```

Geometry and typography are independent. `size="lg"` (default) sets a 36px minimum height; `md` is 32px, `sm` is 28px, and `xs` is 24px. Rich content can grow naturally. `compact` chooses compact text and option rows (default for xs and sm).

`layout="full"` fills its container. `layout="content"` fits the trigger to its contents and uses the usual start-aligned popup; `layout="inline"` is the compact property control with end-aligned popup. The default `appearance="field"` follows the component material; `recessed` and `glass` opt in explicitly. Badge appearance is full-width compact sm. Inline is a compact property control, with size omitted or xs (minimum 24px) and field appearance. Incompatible combinations are rejected, rather than overridden silently.

Menu and selection secondary actions use `tone="neutral"` (default) or `tone="error"`. SelectionList's density controls list-row spacing independently of dropdown trigger presentation.

## License

The package owner licenses their original code under [MIT](LICENSE).
Third-party materials retain their respective licenses. The distributed stylesheet includes
Tailwind CSS under MIT; its license is included at `dist/licenses/tailwindcss-LICENSE.txt`.
