import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { diagramCommand } from '../../src/commands/diagram'
import { initializeI18n, t } from '../../src/utils/i18n'
import {
  BASE_COMPONENT,
  BASE_TEMPLATE,
  BASE_TS,
  CART_COMPONENT,
  CART_TEMPLATE,
  CART_TS,
  CUSTOM_OUTPUT_PATH,
  EXPECTED_BASE_MARKDOWN,
  EXPECTED_BASE_MARKDOWN_WITH_TYPES,
  EXPECTED_CART_MARKDOWN_WITH_TYPES,
} from '../diagram/fixtures'

const ORPHAN_COMPONENT = 'orphan'
const ORPHAN_TEMPLATE = '<pelela view-model="Orphan"></pelela>'
const INVALID_COMPONENT = 'invalid'
const INVALID_TEMPLATE = '<div></div>'
const MISSING_COMPONENT = 'missing'
const BASE_OUTPUT_PATH = 'src/base.md'
const CART_OUTPUT_PATH = 'src/cart.md'
const ORPHAN_VIEW_MODEL_PATH = 'src/orphan.ts'
const INVALID_TEMPLATE_PATH = 'src/invalid.pelela'

beforeAll(async () => {
  await initializeI18n('en')
})

describe('diagramCommand', () => {
  let tempDir: string
  let originalCwd: string

  beforeEach(() => {
    originalCwd = process.cwd()
    tempDir = mkdtempSync(join(tmpdir(), 'diagram-test-'))
    process.chdir(tempDir)
    mkdirSync('src')
    writeFileSync('src/base.pelela', BASE_TEMPLATE)
    writeFileSync('src/base.ts', BASE_TS)
    writeFileSync('src/cart.pelela', CART_TEMPLATE)
    writeFileSync('src/cart.ts', CART_TS)
    vi.spyOn(console, 'log').mockImplementation(() => {})
  })

  afterEach(() => {
    process.chdir(originalCwd)
    rmSync(tempDir, { recursive: true, force: true })
    vi.restoreAllMocks()
  })

  it('writes the base diagram next to the template with types', async () => {
    await diagramCommand({ componentName: BASE_COMPONENT, types: true })

    expect(readFileSync(BASE_OUTPUT_PATH, 'utf-8')).toBe(EXPECTED_BASE_MARKDOWN_WITH_TYPES)
  })

  it('writes the base diagram without types by default', async () => {
    await diagramCommand({ componentName: BASE_COMPONENT })

    expect(readFileSync(BASE_OUTPUT_PATH, 'utf-8')).toBe(EXPECTED_BASE_MARKDOWN)
  })

  it('writes the diagram to the path given by --output', async () => {
    await diagramCommand({
      componentName: CART_COMPONENT,
      output: CUSTOM_OUTPUT_PATH,
      types: true,
    })

    expect(readFileSync(CUSTOM_OUTPUT_PATH, 'utf-8')).toBe(EXPECTED_CART_MARKDOWN_WITH_TYPES)
    expect(existsSync(CART_OUTPUT_PATH)).toBe(false)
  })

  it('fails with an internationalized error when the component does not exist', async () => {
    await expect(diagramCommand({ componentName: MISSING_COMPONENT })).rejects.toThrow(
      t('commands.diagram.error.templateNotFound', { name: MISSING_COMPONENT }),
    )
  })

  it('fails with an internationalized error when the view model does not exist', async () => {
    writeFileSync('src/orphan.pelela', ORPHAN_TEMPLATE)

    await expect(diagramCommand({ componentName: ORPHAN_COMPONENT })).rejects.toThrow(
      t('commands.diagram.error.viewModelNotFound', { path: ORPHAN_VIEW_MODEL_PATH }),
    )
  })

  it('fails with an internationalized error when the template has no view model', async () => {
    writeFileSync(INVALID_TEMPLATE_PATH, INVALID_TEMPLATE)
    writeFileSync('src/invalid.ts', 'export class Invalid {}')

    await expect(diagramCommand({ componentName: INVALID_COMPONENT })).rejects.toThrow(
      t('commands.diagram.error.invalidTemplate', { path: INVALID_TEMPLATE_PATH }),
    )
  })
})
