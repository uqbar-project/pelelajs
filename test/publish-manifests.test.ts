import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import corePackage from '../packages/core/package.json'
import cliPackage from '../tools/pelela-cli/package.json'

const releaseConfig = readFileSync(new URL('../.release-it.js', import.meta.url), 'utf-8')

describe('published package manifests', () => {
  // npm 11 removes bin entries whose target starts with "./", publishing the
  // package without its CLI. Keep the paths npm expects.
  it('declares bin paths without a leading ./', () => {
    const binPaths = [corePackage.bin.pelela, cliPackage.bin.pelela]

    expect(binPaths.every((binPath) => !binPath.startsWith('./'))).toBe(true)
  })

  it('publishes the Vite plugin through the pnpm script', () => {
    expect(releaseConfig).toContain('scripts/publish-vite-plugin.ts')
    expect(releaseConfig).not.toContain('npm publish ./packages/vite-plugin-pelelajs')
  })
})
