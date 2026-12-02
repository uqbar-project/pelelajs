import * as vscode from 'vscode'
import { t } from '../i18n'
import { removeComponentExtension } from '../utils/componentPaths'
import { type CliRunner, runCliWithFeedback } from './cliRunner'
import { resolveComponentOrReport } from './componentResolver'
import { activeTextEditorUri, openFile } from './ui'

const DIAGRAM_EXTENSION = '.md'

export async function diagramComponent(runCli: CliRunner, uri?: vscode.Uri): Promise<void> {
  const targetUri = uri ?? activeTextEditorUri()
  if (targetUri === undefined) {
    await vscode.window.showErrorMessage(t('commands.error.noComponentSelected'))
    return
  }

  const component = await resolveComponentOrReport(targetUri)
  if (component === undefined) {
    return
  }

  const wasSaved = await vscode.workspace.saveAll(false)
  if (!wasSaved) {
    await vscode.window.showErrorMessage(t('commands.error.saveFailed'))
    return
  }

  const result = await runCliWithFeedback({
    runCli,
    command: 'diagram',
    args: ['diagram', component.componentPath],
    cwd: component.projectRoot,
  })
  if (result === undefined) {
    return
  }

  const diagramPath = `${removeComponentExtension(component.pelelaPath)}${DIAGRAM_EXTENSION}`
  await openFile(diagramPath)
  await vscode.window.showInformationMessage(t('commands.diagram.success', { path: diagramPath }))
}
