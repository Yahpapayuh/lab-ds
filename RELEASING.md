# Releasing

`@yuhpapayuh/lab-ds` is versioned with [Changesets](https://github.com/changesets/changesets). Stable releases go to the `latest` dist-tag and betas go to `beta`, so `npm install @yuhpapayuh/lab-ds` always gets the stable version.

## Stable releases (`main`)

1. Each PR with a user-facing change adds a changeset (`pnpm changeset`).
2. To release, run `pnpm changeset version`, review the version bump and `CHANGELOG.md`, and merge that to `main`.
3. From an up-to-date `main`, run `pnpm release` (it builds, then runs `changeset publish`, which publishes to `latest` and creates the git tag). Push the tag with `git push --follow-tags`.

## Beta snapshots (`develop`)

CI builds a beta package on every push to `develop`, but never publishes it.

This lives in `.github/workflows/beta.yml`. It first runs the checks from `ci.yml` (lint, typecheck, test, build) as a reusable workflow, and its `Beta snapshot package` job runs only after they pass. That job:

1. Is skipped if there are no pending changesets in `.changeset/` (the `Check for pending changesets` job counts them).
2. In the CI checkout only, sets `snapshot.useCalculatedVersion: true` and `snapshot.prereleaseTemplate: "{tag}.<GITHUB_RUN_NUMBER>"` in `.changeset/config.json`.
3. Runs `npx changeset version --snapshot beta`, which bumps to the next calculated version, e.g. `1.0.1-beta.42`.
4. Checks the version matches `x.y.z-beta.<run number>`, builds, and packs it.
5. Uploads the `.tgz` as a workflow artifact named `lab-ds-<version>` (kept for 30 days).

Nothing is committed or pushed. The snapshot edits to `config.json`, `package.json` and the deleted changeset files exist only in the job's throwaway checkout, so `develop` still has its changesets for the real release.

### Publishing a beta by hand

1. Open the CI run for the `develop` push and download the `lab-ds-<version>` artifact (or use `gh run download <run-id> -n lab-ds-<version>`). Unzip it to get `yuhpapayuh-lab-ds-<version>.tgz`.
2. Check what's in it:

   ```bash
   tar -tzf yuhpapayuh-lab-ds-<version>.tgz
   ```

3. Publish it under the `beta` tag. **Always pass `--tag beta`.** Without it npm moves `latest` to the beta.

   ```bash
   npm publish yuhpapayuh-lab-ds-<version>.tgz --tag beta --access public
   ```

4. Check that `beta` points to the new version and `latest` still points to the stable one:

   ```bash
   npm view @yuhpapayuh/lab-ds dist-tags
   ```

   Expect something like `{ latest: '1.0.0', beta: '1.0.1-beta.42' }`. If `latest` moved by mistake, put it back with `npm dist-tag add @yuhpapayuh/lab-ds@<stable-version> latest`.

### Installing a beta

```bash
npm install @yuhpapayuh/lab-ds@beta
```

or pin an exact one: `npm install @yuhpapayuh/lab-ds@1.0.1-beta.42`. Beta versions are prereleases, so a normal `^1.0.0` range never picks them up.
