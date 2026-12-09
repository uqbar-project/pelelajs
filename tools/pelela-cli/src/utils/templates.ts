import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  writeFileSync,
} from 'node:fs'
import { join } from 'node:path'
import { t } from './i18n'
import { getCurrentModuleDir } from './modulePath'
import { createDirectory } from './shell'

export const BASE_TEMPLATE_FOR_CLI = 'base-template-for-cli'

/**
 * Template files stored under another name and renamed after copying.
 * - _biome.json avoids conflicts with the monorepo's own Biome config.
 * - _gitignore and _npmrc survive `npm publish`, which leaves .gitignore and .npmrc out of the
 *   package; without them a generated project commits dist/ and Biome lints it.
 */
export const RENAMED_TEMPLATE_FILES: Record<string, string> = {
  '_biome.json': 'biome.json',
  _gitignore: '.gitignore',
  _npmrc: '.npmrc',
}

/**
 * Recursively copy a directory.
 * Uses copyFileSync explicitly to ensure hidden files like .gitignore and .vscode contents are copied reliably.
 */
function copyRecursive(
  sourceDirectory: string,
  destinationDirectory: string,
  errors: string[],
): void {
  if (!existsSync(destinationDirectory)) {
    mkdirSync(destinationDirectory, { recursive: true })
  }

  readdirSync(sourceDirectory, { withFileTypes: true })
    .filter((directoryEntry) => directoryEntry.name !== 'node_modules')
    .forEach((directoryEntry) => {
      const sourcePath = join(sourceDirectory, directoryEntry.name)
      const destinationPath = join(destinationDirectory, directoryEntry.name)

      if (directoryEntry.isDirectory()) {
        copyRecursive(sourcePath, destinationPath, errors)
      } else {
        try {
          copyFileSync(sourcePath, destinationPath)
        } catch (error) {
          const message = error instanceof Error ? error.message : String(error)
          errors.push(
            t('commands.init.error.copyFileFailed', {
              fileName: directoryEntry.name,
              error: message,
            }),
          )
        }
      }
    })
}

export function computeTemplatePath(currentDir: string): string {
  // In development (currentDir is src/utils), template is in ../../templates
  // In production (currentDir is dist), template is at the same level (via tsup's publicDir)
  return currentDir.includes('dist')
    ? join(currentDir, BASE_TEMPLATE_FOR_CLI)
    : join(currentDir, '..', '..', 'templates', BASE_TEMPLATE_FOR_CLI)
}

const currentModuleDir = getCurrentModuleDir(import.meta.url)

const TEMPLATE_SOURCE = computeTemplatePath(currentModuleDir)

export function copyTemplate(projectPath: string): void {
  if (!existsSync(TEMPLATE_SOURCE)) {
    throw new Error(t('commands.init.error.templateNotFound', { source: TEMPLATE_SOURCE }))
  }

  createDirectory(projectPath)

  const errors: string[] = []

  try {
    // Manual recursive copy to ensure reliability across all environments
    copyRecursive(TEMPLATE_SOURCE, projectPath, errors)
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    throw new Error(
      t('commands.init.error.copyFailed', {
        source: TEMPLATE_SOURCE,
        dest: projectPath,
        error: message,
      }),
    )
  }

  if (errors.length > 0) {
    throw new Error(errors.join('; '))
  }

  // Verify that at least package.json was copied
  if (!existsSync(join(projectPath, 'package.json'))) {
    throw new Error(
      t('commands.init.error.verificationFailed', {
        path: projectPath,
        files: readdirSync(projectPath).join(', '),
      }),
    )
  }

  for (const [storedName, finalName] of Object.entries(RENAMED_TEMPLATE_FILES)) {
    const storedPath = join(projectPath, storedName)
    if (existsSync(storedPath)) {
      renameSync(storedPath, join(projectPath, finalName))
    }
  }
}

export function updateProjectPackageJson(projectPath: string, projectName: string): void {
  const packageJsonPath = join(projectPath, 'package.json')

  try {
    const packageJsonContent = readFileSync(packageJsonPath, 'utf-8')
    const packageJson = JSON.parse(packageJsonContent) as { name?: string }

    packageJson.name = projectName

    writeFileSync(packageJsonPath, JSON.stringify(packageJson, null, 2))
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    throw new Error(
      t('commands.init.error.packageJsonUpdateFailed', { path: projectPath, error: message }),
    )
  }
}

export function getTemplatePath(): string {
  return TEMPLATE_SOURCE
}

export function validateTemplatePath(): boolean {
  try {
    const packageJsonPath = join(TEMPLATE_SOURCE, 'package.json')
    readFileSync(packageJsonPath, 'utf-8')
    return true
  } catch {
    return false
  }
}
