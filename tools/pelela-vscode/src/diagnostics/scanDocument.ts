import {
  getViewModelName as getViewModelNameFromTemplate,
  scanTemplate,
  type TemplateAttributeInfo,
} from 'pelelajs/analysis'
import * as vscode from 'vscode'
import { readFileContent } from '../utils/fileUtils'
import type { AttrInfo, TagInfo } from './types'

function offsetToPosition(offset: number, lineStarts: number[]): vscode.Position {
  const line = lineStarts.findIndex((_start, i) => offset < (lineStarts[i + 1] ?? Infinity))
  return new vscode.Position(line, offset - lineStarts[line])
}

function buildLineStartOffsets(fullText: string): number[] {
  const lines = fullText.split('\n')
  return lines.slice(0, -1).reduce(
    (acc, line) => {
      acc.push(acc[acc.length - 1] + line.length + 1)
      return acc
    },
    [0]
  )
}

function toAttrInfo(attribute: TemplateAttributeInfo, lineStarts: number[]): AttrInfo {
  return {
    name: attribute.name,
    value: attribute.value,
    nameRange: new vscode.Range(
      offsetToPosition(attribute.nameStart, lineStarts),
      offsetToPosition(attribute.nameEnd, lineStarts)
    ),
    valueRange:
      attribute.valueStart === null || attribute.valueEnd === null
        ? null
        : new vscode.Range(
            offsetToPosition(attribute.valueStart, lineStarts),
            offsetToPosition(attribute.valueEnd, lineStarts)
          ),
  }
}

export function scanDocument(document: vscode.TextDocument): TagInfo[] {
  const fullText = Array.from(
    { length: document.lineCount },
    (_, i) => document.lineAt(i).text
  ).join('\n')

  const lineStarts = buildLineStartOffsets(fullText)

  return scanTemplate(fullText).map((tag) => ({
    tagName: tag.tagName,
    lineIndex: tag.lineIndex,
    attributes: tag.attributes.map((attribute) => toAttrInfo(attribute, lineStarts)),
  }))
}

export function getViewModelName(tags: TagInfo[]): string | undefined {
  return getViewModelNameFromTemplate(tags)
}

export function scanFile(filePath: string): TagInfo[] {
  const lines = readFileContent(filePath).split('\n')
  const document = {
    lineCount: lines.length,
    lineAt: (lineIndex: number) => ({ text: lines[lineIndex] }),
    uri: vscode.Uri.file(filePath),
  } as unknown as vscode.TextDocument
  return scanDocument(document)
}
