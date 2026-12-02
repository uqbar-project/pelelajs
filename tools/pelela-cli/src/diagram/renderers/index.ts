import type { DiagramFormat, DiagramRenderer } from '../renderer'
import { mermaidRenderer } from './mermaid'

const renderers: Record<DiagramFormat, DiagramRenderer> = {
  mermaid: mermaidRenderer,
}

export function getDiagramRenderer(format: DiagramFormat): DiagramRenderer {
  return renderers[format]
}
