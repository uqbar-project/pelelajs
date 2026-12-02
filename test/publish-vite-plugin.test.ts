import { execSync } from 'node:child_process'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { publishVitePlugin } from '../scripts/publish-vite-plugin'

vi.mock('node:child_process', () => ({
  execSync: vi.fn(),
}))

describe('publishVitePlugin', () => {
  afterEach(() => {
    vi.resetAllMocks()
    vi.unstubAllEnvs()
  })

  it('should publish with pnpm so workspace dependencies are rewritten', () => {
    vi.stubEnv('CI', '')

    publishVitePlugin()

    expect(vi.mocked(execSync)).toHaveBeenCalledTimes(1)
    expect(vi.mocked(execSync)).toHaveBeenCalledWith(
      'pnpm --filter vite-plugin-pelelajs publish --access public --no-git-checks',
      { stdio: 'inherit', encoding: 'utf-8' },
    )
  })

  it('should include provenance in CI so publish stays unattended', () => {
    vi.stubEnv('CI', 'true')

    publishVitePlugin()

    expect(vi.mocked(execSync)).toHaveBeenCalledTimes(1)
    expect(vi.mocked(execSync)).toHaveBeenCalledWith(
      'pnpm --filter vite-plugin-pelelajs publish --access public --no-git-checks --provenance',
      { stdio: 'inherit', encoding: 'utf-8' },
    )
  })
})
