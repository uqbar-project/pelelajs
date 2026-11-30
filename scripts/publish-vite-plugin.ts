import { execSync } from 'node:child_process'

const PUBLISH_COMMAND = 'pnpm --filter vite-plugin-pelelajs publish --access public --no-git-checks'

/**
 * Publishes the Vite plugin with pnpm.
 *
 * pnpm rewrites the `workspace:*` dependency on `pelelajs` to the version being
 * released. npm does not understand the workspace protocol and would publish
 * `"pelelajs": "workspace:*"`, which makes the package impossible to install.
 */
export function publishVitePlugin(): void {
  execSync(PUBLISH_COMMAND, {
    stdio: 'inherit',
    encoding: 'utf-8',
  })
}

if (
  import.meta.url === `file://${process.argv[1]}` ||
  process.argv[1]?.endsWith('publish-vite-plugin.ts')
) {
  publishVitePlugin()
}
