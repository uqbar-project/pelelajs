import { isPelelaRootTag } from '../commons/dom'

const TAG_PATTERN = /<(\w[\w-]*)((?:\s+(?:[^>"']|"[^"]*"|'[^']*')*?)?)\s*\/?>/g
const ATTR_PATTERN = /([\w-]+)(?:\s*=\s*"([^"]*)"|\s*=\s*'([^']*)')?/g
const COMMENT_PATTERN = /<!--[\s\S]*?-->/g

export interface TemplateAttributeInfo {
  name: string
  value: string
  nameStart: number
  nameEnd: number
  valueStart: number | null
  valueEnd: number | null
}

export interface TemplateTagInfo {
  tagName: string
  lineIndex: number
  attributes: TemplateAttributeInfo[]
}

export interface TemplateTagReference {
  tagName: string
  attributes: ReadonlyArray<Pick<TemplateAttributeInfo, 'name' | 'value'>>
}

function buildLineStartOffsets(source: string): number[] {
  return source
    .split('\n')
    .slice(0, -1)
    .reduce(
      (offsets, line) => {
        offsets.push(offsets[offsets.length - 1] + line.length + 1)
        return offsets
      },
      [0],
    )
}

function offsetToLine(offset: number, lineStarts: number[]): number {
  return lineStarts.findIndex((_start, index) => offset < (lineStarts[index + 1] ?? Infinity))
}

function collectAttributes(
  attributeString: string,
  attributeStringStart: number,
): TemplateAttributeInfo[] {
  return Array.from(attributeString.matchAll(ATTR_PATTERN)).map((match) => {
    const [fullMatch, name, doubleQuotedValue, singleQuotedValue] = match
    const value = doubleQuotedValue ?? singleQuotedValue ?? ''
    const hasValue = doubleQuotedValue !== undefined || singleQuotedValue !== undefined

    const nameStart = attributeStringStart + (match.index ?? 0)
    const matchEnd = nameStart + fullMatch.length - 1
    const nameEnd = nameStart + name.length

    return {
      name,
      value,
      nameStart,
      nameEnd,
      valueStart: hasValue ? matchEnd - value.length : null,
      valueEnd: hasValue ? matchEnd : null,
    }
  })
}

function isInsideComment(
  offset: number,
  commentRanges: Array<{ start: number; end: number }>,
): boolean {
  return commentRanges.some((range) => offset >= range.start && offset < range.end)
}

/**
 * Scans a `.pelela` template into tags and attribute offsets without depending
 * on an editor API, so the CLI, the extension and the validators share one parser.
 */
export function scanTemplate(source: string): TemplateTagInfo[] {
  const lineStarts = buildLineStartOffsets(source)
  const commentRanges = Array.from(source.matchAll(COMMENT_PATTERN)).map((match) => {
    const matchStart = match.index ?? 0
    return { start: matchStart, end: matchStart + match[0].length }
  })

  return Array.from(source.matchAll(TAG_PATTERN)).flatMap((match) => {
    const tagStart = match.index ?? 0
    if (isInsideComment(tagStart, commentRanges)) return []

    const tagName = match[1]
    return [
      {
        tagName,
        lineIndex: offsetToLine(tagStart, lineStarts),
        attributes: collectAttributes(match[2] ?? '', tagStart + 1 + tagName.length),
      },
    ]
  })
}

export function getViewModelName(tags: ReadonlyArray<TemplateTagReference>): string | undefined {
  const rootTag = tags.find((tag) => isPelelaRootTag(tag.tagName))
  if (rootTag === undefined) return undefined
  const viewModelAttribute = rootTag.attributes.find((attribute) => attribute.name === 'view-model')
  return viewModelAttribute?.value
}
