import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import chalk from 'chalk'
import { buildComponentDiagram, type ComponentDiagram } from 'pelelajs/analysis'
import { getDiagramRenderer } from '../diagram'
import { findComponentFile, getComponentBasePath } from '../utils/componentFiles'
import { t } from '../utils/i18n'

export interface DiagramCommandOptions {
  componentName: string
  output?: string
  types?: boolean
}

function buildDiagram(
  templateSource: string,
  tsSource: string,
  templatePath: string,
  viewModelPath: string,
): ComponentDiagram {
  try {
    return buildComponentDiagram(templateSource, tsSource, viewModelPath)
  } catch {
    throw new Error(t('commands.diagram.error.invalidTemplate', { path: templatePath }))
  }
}

export async function diagramCommand(options: DiagramCommandOptions): Promise<void> {
  const templatePath = findComponentFile(options.componentName, '.pelela')
  if (templatePath === null) {
    throw new Error(t('commands.diagram.error.templateNotFound', { name: options.componentName }))
  }

  const componentBasePath = getComponentBasePath(templatePath)
  const viewModelPath = `${componentBasePath}.ts`
  if (!existsSync(viewModelPath)) {
    throw new Error(t('commands.diagram.error.viewModelNotFound', { path: viewModelPath }))
  }

  const diagram = buildDiagram(
    readFileSync(templatePath, 'utf-8'),
    readFileSync(viewModelPath, 'utf-8'),
    templatePath,
    viewModelPath,
  )
  const markdown = getDiagramRenderer('mermaid').render(diagram, {
    includeTypes: options.types ?? false,
  })
  const outputPath = options.output ?? `${componentBasePath}.md`

  try {
    writeFileSync(outputPath, markdown, 'utf-8')
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    throw new Error(t('commands.diagram.error.writeFailed', { path: outputPath, error: message }))
  }

  console.log(chalk.green(t('commands.diagram.messages.success', { path: outputPath })))
}
