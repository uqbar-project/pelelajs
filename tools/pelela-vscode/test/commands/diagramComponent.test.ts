import * as assert from 'node:assert/strict'
import { dirname, join } from 'node:path'
import { describe, it } from 'mocha'
import * as vscode from 'vscode'
import { diagramComponent } from '../../src/commands/diagramComponent'
import { t } from '../../src/i18n'
import {
  getMessages,
  getShownDocuments,
  setActiveTextEditor,
  setWorkspaceFolders,
} from '../vscode-stub'
import {
  COMPONENTS_DIRECTORY,
  createPelelaProject,
  createRecordingRunner,
  createThrowingRunner,
  FAILURE_RESULT,
} from './helpers'

const DIAGRAM_ARGUMENT = 'diagram'
const DIAGRAM_FILE_NAME = 'nav-bar.md'
const THROWN_MESSAGE = 'spawn failed'

function createWorkspaceProject() {
  const project = createPelelaProject()
  setWorkspaceFolders([project.root])
  return project
}

function diagramPath(project: ReturnType<typeof createPelelaProject>): string {
  return join(dirname(project.pelelaPath), DIAGRAM_FILE_NAME)
}

describe('diagramComponent', () => {
  it('reports that no component is selected', async () => {
    const { runCli, calls } = createRecordingRunner()

    await diagramComponent(runCli)

    assert.deepEqual(calls, [])
    assert.deepEqual(getMessages(), [
      { kind: 'error', message: t('commands.error.noComponentSelected') },
    ])
  })

  it('uses the active editor when the command has no resource', async () => {
    const project = createWorkspaceProject()
    setActiveTextEditor({ document: { uri: vscode.Uri.file(project.pelelaPath) } })
    const { runCli, calls } = createRecordingRunner()

    await diagramComponent(runCli)

    assert.deepEqual(calls, [
      {
        args: [DIAGRAM_ARGUMENT, `${COMPONENTS_DIRECTORY}/${project.viewModelName}`],
        cwd: project.root,
      },
    ])
  })

  it('opens the generated markdown from a template', async () => {
    const project = createWorkspaceProject()
    const { runCli, calls } = createRecordingRunner()

    await diagramComponent(runCli, vscode.Uri.file(project.pelelaPath))

    assert.deepEqual(calls, [
      {
        args: [DIAGRAM_ARGUMENT, `${COMPONENTS_DIRECTORY}/${project.viewModelName}`],
        cwd: project.root,
      },
    ])
    assert.deepEqual(getShownDocuments(), [diagramPath(project)])
    assert.deepEqual(getMessages(), [
      {
        kind: 'information',
        message: t('commands.diagram.success', { path: diagramPath(project) }),
      },
    ])
  })

  it('opens the generated markdown from a view model', async () => {
    const project = createWorkspaceProject()
    const { runCli, calls } = createRecordingRunner()

    await diagramComponent(runCli, vscode.Uri.file(project.tsPath))

    assert.deepEqual(calls, [
      {
        args: [DIAGRAM_ARGUMENT, `${COMPONENTS_DIRECTORY}/${project.viewModelName}`],
        cwd: project.root,
      },
    ])
    assert.deepEqual(getShownDocuments(), [diagramPath(project)])
  })

  it('reports a failing CLI without opening a markdown file', async () => {
    const project = createWorkspaceProject()
    const { runCli } = createRecordingRunner(FAILURE_RESULT)

    await diagramComponent(runCli, vscode.Uri.file(project.pelelaPath))

    assert.deepEqual(getShownDocuments(), [])
    assert.deepEqual(getMessages(), [
      {
        kind: 'error',
        message: t('commands.error.cliFailed', {
          command: DIAGRAM_ARGUMENT,
          error: FAILURE_RESULT.stderr,
        }),
      },
    ])
  })

  it('reports a CLI that could not be spawned', async () => {
    const project = createWorkspaceProject()

    await diagramComponent(
      createThrowingRunner(THROWN_MESSAGE),
      vscode.Uri.file(project.pelelaPath)
    )

    assert.deepEqual(getMessages(), [{ kind: 'error', message: THROWN_MESSAGE }])
  })
})
