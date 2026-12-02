import type { ComponentDiagram, DiagramBinding, DiagramMember } from 'pelelajs/analysis'
import type { DiagramRenderer, DiagramRenderOptions } from '../renderer'

function escapeMermaidCaption(caption: string): string {
  return caption.replace(/\{/g, '\\{').replace(/\}/g, '\\}')
}

function renderBinding(binding: DiagramBinding): string {
  const caption = binding.caption === '' ? [] : [escapeMermaidCaption(binding.caption)]
  return `    ${[binding.tag, ...caption, binding.attribute, binding.path].join(' ')}`
}

function serializeMermaidType(typeName: string): string {
  return /[[\]{}<>|]/.test(typeName) ? `"${typeName}"` : typeName
}

function renderMember(member: DiagramMember, includeTypes: boolean): string {
  const declaration = member.kind === 'method' ? `+${member.name}()` : `+${member.name}`
  if (!includeTypes) return `    ${declaration}`
  const separator = member.kind === 'method' ? ' ' : ' : '
  return `    ${declaration}${separator}${serializeMermaidType(member.typeName)}`
}

function renderClassBlock(name: string, stereotype: string, members: string[]): string {
  return [`  class ${name} {`, `    <<${stereotype}>>`, ...members, '  }'].join('\n')
}

function renderArrow(binding: DiagramBinding): string {
  return `  View ${binding.arrow} ${binding.target} : ${binding.attribute} ${binding.path}`
}

export function renderMermaid(
  diagram: ComponentDiagram,
  { includeTypes }: DiagramRenderOptions,
): string {
  const classBlocks = [
    renderClassBlock('View', 'View', diagram.bindings.map(renderBinding)),
    renderClassBlock(
      diagram.viewModelName,
      'ViewModel',
      diagram.viewModelMembers.map((member) => renderMember(member, includeTypes)),
    ),
    ...diagram.domainClasses.map((domainClass) =>
      renderClassBlock(
        domainClass.name,
        'Domain',
        domainClass.members.map((member) => renderMember(member, includeTypes)),
      ),
    ),
  ]
  const arrowLines = diagram.bindings.map(renderArrow)
  const lines = ['```mermaid', 'classDiagram', '  direction LR', '', classBlocks.join('\n\n')]

  if (arrowLines.length > 0) lines.push('', ...arrowLines)
  lines.push('```', '')

  return lines.join('\n')
}

export const mermaidRenderer: DiagramRenderer = { render: renderMermaid }
