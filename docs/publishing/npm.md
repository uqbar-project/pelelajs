# Publishing Process for PelelaJS

This document describes how to publish a new version of PelelaJS to the NPM registry.

## Prerequisites

- Node.js matching the [project requirements](../../README.md#requirements).
  Use the root `.nvmrc` for releases.

- NPM/pnpm permissions for the `pelelajs` package.

- A clean workspace and all tests passing.

---

## Automated Publishing (Recommended)

This method uses GitHub Actions and is the preferred way to publish. It runs non-interactively (`release-it --ci`) and authenticates with npm **OIDC Trusted Publishing**, so no long-lived npm token is needed and publish does not prompt for OTP/2FA.

### Prerequisites

Configure a **Trusted Publisher** in npmjs.com for **each** package: `pelelajs` and `vite-plugin-pelelajs`.

1. In npmjs.com, open the package settings and go to **Trusted Publishing**.
2. Add a **GitHub Actions** trusted publisher with:
   - **Repository owner**: `uqbar-project`
   - **Repository name**: `pelelajs`
   - **Workflow filename**: `deploy-npm.yml`
   - **Environment**: leave empty unless the workflow uses a GitHub environment.
3. Repeat for the other package.

The workflow already has the required CI setup: `id-token: write`, `registry-url: https://registry.npmjs.org`, an up-to-date npm CLI, and `--provenance` on CI publishes.

### Run the Workflow

1. Go to the **Actions** tab in the GitHub repository.

2. Select the **"Deploy to NPM"** workflow.

3. Click **"Run workflow"**.

4. Choose the version increment type: `patch`, `minor`, or `major`.

5. (Optional) Provide custom notes for the CHANGELOG in the `changelog_notes` input. If left empty, a summary will be automatically generated from the commits.

6. Click **"Run workflow"**.

The workflow will:

- Run quality checks (Lint, Typecheck, Tests).

- Handle versioning automatically based on input.

- Update CHANGELOG with auto-generated summary (or custom notes if provided).

- Build the unified bundle.

- Publish to NPM with **Provenance** via OIDC.

- Push the new version tag back to GitHub.

---

## Local Publishing

Use this method when you need to publish from your machine. The release script works locally, but npm authentication is your responsibility: OIDC Trusted Publishing only works inside the configured GitHub Actions workflow.

### Prerequisites for Local Publishing

Before running the release script, ensure:

1. **You are authenticated in npm** with an account that can publish `pelelajs` and `vite-plugin-pelelajs`.

   ```bash
   pnpm login
   ```

   `scripts/check-npm-auth.ts` runs before release and prompts you to login if `pnpm whoami` fails.

2. **Avoid interactive OTP during publish**. If your npm account requires 2FA/OTP for publish, `npm publish` can fail in non-interactive hooks with `EOTP`. For a local unattended publish, configure an npm token that your account/policy allows for publishing in `~/.npmrc`, for example:

   ```ini
   //registry.npmjs.org/:_authToken=${NPM_TOKEN}
   ```

   Then export `NPM_TOKEN` in your shell before running the release. If npm policy does not allow a non-interactive token for your account, use the GitHub Actions workflow instead.

3. **Clean working directory**. By default `release-it` requires a clean working directory and will abort if there are uncommitted changes. Commit or stash your changes before running the release.

### 1. Run the Release Script

Execute from the root directory:

```bash
pnpm run release:npm
```

The command runs `tsx scripts/check-npm-auth.ts && release-it`. Locally, `release-it` stays interactive so you can confirm the version bump and review the changelog.

### 2. What the Script Does

The release script will:

1. **Authenticate**: Verifies you are logged in to npm (prompts to login if needed).

2. **Bump version**: Prompts for the version increment via `release-it`.

3. **Update CHANGELOG**: Generates a summary from recent commits and opens an editor for manual refinement.

4. **Sync versions**: Updates `package.json` in `packages/core` and `packages/vite-plugin-pelelajs`.

5. **Build**: Compiles all packages.

6. **Publish**: Deploys `pelelajs` and `vite-plugin-pelelajs` to the NPM registry.

7. **Git operations**: Creates a release commit, a git tag (e.g., `npm-v0.5.4`), and pushes to `main` with tags.

> **Do not publish `vite-plugin-pelelajs` with `npm publish` directly.**
> Its `pelelajs` dependency uses the pnpm `workspace:*` protocol. Only
> `pnpm publish` rewrites that protocol to the real version; npm publishes it
> verbatim and the resulting package cannot be installed. The release script
> `scripts/publish-vite-plugin.ts` runs `pnpm publish` for this reason.

---

### Troubleshooting: the publish fails with `EOTP`

`release-it` runs the publish hooks non-interactively. If your npm account uses
web-based 2FA and the hook cannot complete the authentication, the release
fails **after** the commit and tag were created, but **before** anything is
published.

1. Do not run `pnpm run release:npm` again: it bumps the version again.
2. Publish the packages that are still missing:

   ```bash
   npm publish ./packages/core --access public
   pnpm exec tsx scripts/publish-vite-plugin.ts
   ```

3. Verify the published manifests:

   ```bash
   npm view pelelajs@<version> bin.pelela
   npm view vite-plugin-pelelajs@<version> dependencies.pelelajs
   ```

   The first command must print `dist/cli.cjs`; the second, a concrete version
   (never `workspace:*`).

To avoid this in the future, prefer the GitHub Actions workflow (OIDC Trusted
Publishing, non-interactive). For local publishing, use an npm auth method that
does not require interactive OTP prompts.

## Installation for Users

Once published, users can install it globally:

```bash
pnpm add -g pelelajs
```
