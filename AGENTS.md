# Repository guidance

Read the [shared design-system contract](docs/design-system.md) before changing Icons or UI.
Use the package READMEs and exported TypeScript types for their current API.

- Keep changes scoped and preserve existing approved visuals and behavior.
- Add tests only for a concrete regression not already covered; do not weaken meaningful checks.
- Update the relevant specification or package docs for contract changes. Run pnpm validate.
- Follow the [maintainer release process](docs/releasing.md). Do not publish packages
  or change versions without explicit authorization.
