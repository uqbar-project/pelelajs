import type { ComponentDiagram } from 'pelelajs/analysis'

export interface DiagramRenderOptions {
  includeTypes: boolean
}

export interface DiagramRenderer {
  render(diagram: ComponentDiagram, options: DiagramRenderOptions): string
}

export type DiagramFormat = 'mermaid'
