# Blackboard Studio

Blackboard Studio is a creative-tool project in active development. Its shared libraries
are being made available independently of the application, whose source is not
included in this repository and is not currently open source.

**Latest preview:** [в.studio](https://xn--b1a.studio/) ([blkb.studio](https://blkb.studio/))

**Alpha (v0.0.25):** [Demo](https://promto-c.github.io/blackboard-studio-alpha/) · [Repository](https://github.com/promto-c/blackboard-studio-alpha)

## Architecture and package status

The application is composed from reusable libraries. UI builds on Icons, while
the computational and file-format libraries remain independently usable.

| Package                                                                                          | Purpose                                      | Status                                                                                   |
| ------------------------------------------------------------------------------------------------ | -------------------------------------------- | ---------------------------------------------------------------------------------------- |
| [@bb-studio/icons](packages/icons/README.md)                                                     | Tree-shakeable React icons                   | In this repository, MIT; [npm](https://www.npmjs.com/package/@bb-studio/icons) published |
| [@bb-studio/ui](packages/ui/README.md)                                                           | Accessible controls, themes and compiled CSS | In this repository, MIT; [npm](https://www.npmjs.com/package/@bb-studio/ui) published    |
| [@bb-studio/gpu-inference](https://github.com/promto-c/gpu-inference)                            | GPU inference                                | Separate open-source project, Apache-2.0; published on npm                               |
| [@bb-studio/exr](https://github.com/promto-c/exr-lab)                                            | EXR image handling                           | Separate open-source project, MIT; published on npm                                      |
| [@bb-studio/ocio](https://github.com/promto-c/ocio-js)                                           | Color management                             | Separate open-source project, BSD-3-Clause; published on npm                             |
| Renderer, media, color, types, editor controls, tracking, data, interchange and engine libraries | Application foundations                      | Internal; not included                                                                   |
| Blackboard Studio application                                                                    | Creative-tool interface                      | Application source not included                                                          |

Applications can consume Icons directly or use UI. Published computational and
file-format packages have their own repositories and are not vendored here.

## Design system

Read the [shared design-system contract](docs/design-system.md) for package boundaries,
control geometry, styling, interaction and contributor validation.

## Develop

Use Node.js 22.18 or newer and pnpm 12.6.0.

    pnpm install --frozen-lockfile
    pnpm build
    pnpm workbench

Run the library checks with pnpm validate. Browser checks require Chrome/Chromium
(set CHROME_BIN if needed). The isolated consumer fixture installs packed tarballs,
rather than importing workspace source. See its README for details.

## Release packages

See the [maintainer release process](docs/releasing.md) for versioning, package
validation, and authorized publication.

## License

Each package is governed by its own license. [Icons](packages/icons/LICENSE) and
[UI](packages/ui/LICENSE) are MIT licensed; third-party icon artwork retains the
licenses documented in [Third-party notices](packages/icons/THIRD_PARTY_NOTICES.md).
Shared repository tooling and documentation are MIT licensed under the same
[terms and copyright](packages/ui/LICENSE). Other packages or applications may
use different licenses.
