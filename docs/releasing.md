# Releasing packages

Icons and UI have independent semantic versions and package-specific Git tags
(for example, `icons-v0.1.0` and `ui-v0.1.0`). Publishing a package or pushing a
release tag is an intentional, manually authorized action, not part of ordinary
development or validation.

## Prepare

1. Choose an unused npm version for each package being released. Check the
   registry, update the affected package manifest and compatible dependencies,
   and update the tarball filenames and overrides in the isolated consumer
   fixture when their versions change. Keep other package versions unchanged.
2. Verify the package license, third-party notices, public export map and npm
   metadata. Set the repository URL and package directory to the actual public
   repository before publication. Review the diff, commit the release candidate,
   and confirm a clean checkout. Record its exact commit SHA.
3. From the root, run:

   ```bash
   pnpm install --frozen-lockfile
   pnpm validate
   ```

   This includes `pnpm validate:ui-release`: builds, normalized pnpm archives,
   strict Publint and Are the Types Wrong, and an isolated packed consumer.
   The validation script removes its temporary archives; create release artifacts
   from the same verified clean commit:

   ```bash
   mkdir -p /tmp/bb-studio-release
   pnpm --filter @bb-studio/icons pack --pack-destination /tmp/bb-studio-release
   pnpm --filter @bb-studio/ui pack --pack-destination /tmp/bb-studio-release
   ```

   Inspect the versioned tarballs and packed manifests. Verify that UI's sibling
   dependency resolves to a valid external version range, not a workspace
   reference, and that only intended distribution files and notices ship.
   Record the artifact hashes. Publish the exact reviewed archives, not an
   unreviewed rebuild.

## Publish and verify

Only after explicit approval, authenticate with npm, confirm permission to
publish under the `@bb-studio` scope, and complete any required two-factor
authentication interactively. Never store authentication tokens or one-time
codes in the repository.

Publish Icons before UI when both are being released; for a UI-only release,
verify that its Icons dependency is already published and compatible.
The following commands are examples for version 0.1.0; substitute the actual
approved archive names:

```bash
npm publish /tmp/bb-studio-release/bb-studio-icons-0.1.0.tgz --access public
npm view @bb-studio/icons@0.1.0 version dist.integrity --json

npm publish /tmp/bb-studio-release/bb-studio-ui-0.1.0.tgz --access public
npm view @bb-studio/ui@0.1.0 version dist.integrity --json
```

Verify each package's exact registry version and compare its integrity value
with the SHA-512 integrity of the archive before proceeding. Confirm the
published manifests, dependencies and a fresh external install. Do not proceed
with UI if Icons publication or verification fails.

## Tag the verified release

After npm verification, create an annotated tag for each released package
pointing to the exact validated source commit. For example, on that clean commit:

```bash
git tag -a icons-v0.1.0 -m "Icons 0.1.0"
git tag -a ui-v0.1.0 -m "UI 0.1.0"
```

Push only the intended tags to the verified public remote after authorization.
Do not retag or overwrite a released version. A Git tag identifies the reviewed
source; npm registry metadata and archive integrity identify the published
artifact. A tag does not itself publish a package or guarantee npm gitHead or
provenance metadata. Update the README package status after the release is verified.
