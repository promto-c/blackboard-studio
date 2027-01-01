# Shared design-system contract

This is the contributor-facing specification for Icons and UI. For consumer examples and
exact component props, use the [Icons README](../packages/icons/README.md),
[UI README](../packages/ui/README.md), exported TypeScript types, and UI workbench.
Keep this specification about durable shared contracts, not migration history.

## Boundaries and public API

- Icons owns reusable SVG artwork; UI owns domain-neutral styled controls. UI may depend on
  Icons, but Icons must not depend on UI. Keep application data, workflow policy, editor
  transactions, and domain-specific state outside both libraries.
- Optimize the common call site first. Expose semantic props, omit redundant default values,
  and add slots, compound parts or render overrides only for demonstrated composition needs.
  Reuse a maintained accessible primitive (Base UI) for focus, popup, modality, positioning
  and keyboard behavior when it fits. Do not expose internal primitives preemptively.
- Keep controlled and uncontrolled modes coherent where both are supported. Use semantic
  pairs such as value/onValueChange, checked/onCheckedChange and open/onOpenChange.
  Native onChange remains a native event. For continuous controls that expose commits or
  cancellation, distinguish live preview from final accepted values; application history is
  not part of the generic control contract.
- Preserve the primary native element, applicable ref, id, aria-_, data-_, ordinary events,
  disabled/read-only and form behavior. Compose event handlers and refs rather than
  swallowing them. Avoid global browser assumptions at module import and keep SSR safe.
- Use named root exports and strict public prop types. Internal helpers are not public
  exports. Stable documented state attributes may enable styling without exposing
  implementation state machines.

## Shared control design

Geometry, semantic tone, surface treatment and interaction state are independent dimensions.
Use canonical component props instead of custom classes that recreate their defaults.

| Control family                      | Canonical size geometry (px)                  | Default                                   |
| ----------------------------------- | --------------------------------------------- | ----------------------------------------- |
| Button                              | sm 28, md 32 minimum height                   | md                                        |
| BadgeButton                         | sm 20, md 24, lg 28 height                    | sm                                        |
| IconButton                          | xs 16, sm 20, md 24, lg 28 square             | sm                                        |
| ToggleButton, inline                | sm 28, md 32 minimum height                   | md                                        |
| SegmentedControl                    | xs 24, sm 28, md 32 minimum height, 2px inset | md                                        |
| TextInput, NumberInput, SearchField | sm 28, md 32 minimum height                   | md                                        |
| NumberField                         | sm 28, md 32, lg 36 minimum height            | lg                                        |
| Select, Combobox                    | xs 24, sm 28, md 32, lg 36 minimum height     | lg for field, xs for inline, sm for badge |

IconButton uses a 12px glyph in xs and 16px otherwise. Glyph and hit area are distinct;
do not shrink a required touch target merely to match desktop density. ToggleButton's
tile layout is a separate layout, not another size. Field compactness can alter text and
padding without changing its height. Select and Combobox have independent layout and
appearance constraints; consult their public types rather than forcing incompatible props.

Button defaults to soft/neutral; its variants are soft, raised, solid, outline, ghost.
FeedbackTone provides neutral, accent, info, success, warning and error independently
of surface. BadgeButton is a compact contextual action, defaults to soft/neutral/auto,
and supports filled soft/flat/raised/recessed and transparent ghost/dashed variants.
Only filled BadgeButton variants accept surface. IconButton is an icon-only action,
defaults to ghost/neutral and also supports plain. Use a true toggle or choice for
persistent selection; selected visual props do not replace native accessible state.

Use Button for general actions, BadgeButton for compact contextual text actions, and
IconButton for icon-only actions. Joined independent commands use ActionGroup rather
than manually removing border radii. Use ChoiceSurface for immediate actions; a
recommendation is not selected state. SelectionSurface is visual-only for composite
content, while SelectionRow provides actual selection interaction. Do not nest buttons.

## Material, elevation and layout

CSS owns the palette, depth, focus and material through shared tokens; components own
semantics and composition. Consumers import compiled styles once, with no host Tailwind
configuration or source scanning. Keep custom styling for intentional host layout or
optical exceptions. Prefer token-driven styles over duplicated color or shadow constants.

- Filled action surfaces use restrained shared micro-elevation and no outer rim; ghost
  actions are transparent at rest. Selection uses accent treatment rather than a
  colored perimeter. Focus is distinct from hover and selection. IconButton keyboard
  focus is a 1px solid outline, 1px offset, accent-300 at 78% opacity. It does not add
  a hover border; verify contrast separately over bright or image-backed surfaces.
- Background opacity and elevation are independent. The parent that actually applies
  blur owns the blurred context; children must not each add backdrop filters or infer
  blur from a global setting. Change background alpha, never the opacity of a whole
  surface containing text and controls. Preserve reduced-transparency and forced-colors
  fallbacks.
- InlineNotice, ActionNotice and CollapsibleNotice share auto/solid/glass material.
  Auto follows panel presentation, not semantic tone. Keep text and actions independent
  of material. Use role="alert" for urgent actionable feedback, role="status" for
  nonurgent live updates, and no live region for persistent ordinary guidance.
  Job status, toast and media overlays have their own semantic presentation.
- Use FloatingPanel for controls over scrolling content; the consumer owns placement
  and clearance. Prefer native document scrolling for whole pages and ScrollArea for
  independent nested regions. Avoid redundant backdrop and scroll containers.
- Field headings reserve space for trailing actions and primary labels; optional
  descriptions yield first. A display-only heading is not an unassociated HTML label.
  Generic sliders measure from minimum by default; a supplied semantic accent origin
  shows the interval relative to that origin, separately from initial value.
- Use the shared system-font theme tokens for UI and monospaced readouts. Do not require
  a bundled font or external font download.

## Icon artwork

Follow the named file/export and typed OutlineIconProps conventions in the
[Icons README](../packages/icons/README.md#outline-stroke-contract). Ordinary outline
glyphs inherit a 1.5 SVG-unit root stroke. Use the strokeWidth prop for deliberate
use-site optical exceptions, not descendant stroke CSS or copied SVG paths.

Current reviewed 1.7 default exceptions are BracketGroup, CompareCanvasReference,
CompareSplit, CompareViewportReference, CompareWipe, LensRedistort and LensUndistort.
Alpha, EllipsisVertical, Gamma, GripVertical and Pause have fixed geometry without a
uniform root stroke. Channels and MergeOperationIcon have composite contracts.
Preserve authored fill and multi-weight details instead of normalizing every SVG shape.
Keep names, geometry, sizing and public API unchanged in unrelated refactors.

Before an intentional artwork or weight change, compare actual rendered size,
surrounding control and interaction states. For nonvisual changes, verify render parity.
Retain accurate third-party attribution; do not assume source provenance merely from
lack of a match.

## Accessibility and validation

Test real interactions, not merely ARIA markup: accessible names, native roles and
states, keyboard navigation and visible focus, Escape and focus restoration, disabled
and read-only behavior, form submission/reset, multiple instances and identifiers,
portal behavior, touch and reduced motion. Use generated IDs. Ensure the selected item
is not substituted for the control's name. A tooltip does not replace discoverable
essential mobile actions.

Inspect existing components and representative consumers before changing API or
appearance. Prefer minimal behavioral tests that catch a distinct regression, not
tautologies or implementation-class assertions. Shared tests own component geometry,
semantic color and CSS behavior; consumer tests own their own layout and actual
actions. Use Chromium for computed layout and hover/focus states, and the workbench
for visual comparison.

From the repository root:

    pnpm install --frozen-lockfile
    pnpm build
    pnpm validate

The validation command includes formatting, lint, type checks, component tests,
workbench build, browser contracts and the packed external consumer. For focused
package packaging checks use pnpm validate:ui-release (strict Publint, Are the Types
Wrong, isolated consumer install, types, ESM/CJS/SSR, CSS and tree shaking).
The [fixture README](../fixtures/ui-consumer/README.md) explains why it uses tarballs.
Review package files, license and notices, valid external dependency ranges and CSS
side effects. For versioning and registry publication, follow the
[maintainer release process](releasing.md).
