import { buildComponentDiagram } from 'pelelajs/analysis'
import { describe, expect, it } from 'vitest'
import { getDiagramRenderer } from '../../src/diagram'
import {
  BASE_TEMPLATE,
  BASE_TS,
  CART_TEMPLATE,
  CART_TS,
  EXPECTED_BASE_MARKDOWN,
  EXPECTED_BASE_MARKDOWN_WITH_TYPES,
  EXPECTED_CART_MARKDOWN_WITH_TYPES,
  EXPECTED_EMPTY_MARKDOWN,
} from './fixtures'

const renderer = getDiagramRenderer('mermaid')
const REORDERED_BASE_TEMPLATE = `<pelela view-model="Base">
  <div if="hasKilometers"></div>
  <button click="convert">Convertir</button>
  <input bind-value="miles" />
  <span bind-content="kilometers"></span>
</pelela>`

describe('mermaid renderer', () => {
  it('renders the base template with types', () => {
    const diagram = buildComponentDiagram(BASE_TEMPLATE, BASE_TS)

    expect(renderer.render(diagram, { includeTypes: true })).toBe(EXPECTED_BASE_MARKDOWN_WITH_TYPES)
  })

  it('omits only the types when includeTypes is false', () => {
    const diagram = buildComponentDiagram(BASE_TEMPLATE, BASE_TS)

    expect(renderer.render(diagram, { includeTypes: false })).toBe(EXPECTED_BASE_MARKDOWN)
  })

  it('renders domain classes and their arrow directions', () => {
    const diagram = buildComponentDiagram(CART_TEMPLATE, CART_TS)

    expect(renderer.render(diagram, { includeTypes: true })).toBe(EXPECTED_CART_MARKDOWN_WITH_TYPES)
  })

  it('renders the same markdown when bindings are reordered', () => {
    const original = buildComponentDiagram(BASE_TEMPLATE, BASE_TS)
    const reordered = buildComponentDiagram(REORDERED_BASE_TEMPLATE, BASE_TS)

    expect(renderer.render(original, { includeTypes: true })).toBe(
      renderer.render(reordered, { includeTypes: true }),
    )
  })

  it('escapes braces in captions', () => {
    const template = `<pelela view-model="Base">
  <button click="convert">{value}</button>
</pelela>`
    const tsSource = 'export class Base { convert(): void {} }'
    const diagram = buildComponentDiagram(template, tsSource)

    expect(renderer.render(diagram, { includeTypes: true })).toContain(
      'button \\{value\\} click convert',
    )
  })

  it('serializes structural member types', () => {
    const template = `<pelela view-model="Base">
  <span bind-content="items"></span>
</pelela>`
    const tsSource = `export class Item { name: string = '' }

export class Base { items: Item[] = [] }`
    const diagram = buildComponentDiagram(template, tsSource)

    expect(renderer.render(diagram, { includeTypes: true })).toContain('+items : "Item[]"')
  })

  it('does not render CSS bindings', () => {
    const template = `<pelela view-model="Base">
  <div bind-class="kilometersClass" bind-style="style"></div>
</pelela>`
    const tsSource = 'export class Base { kilometersClass: string = ""; style: string = "" }'
    const diagram = buildComponentDiagram(template, tsSource)

    expect(renderer.render(diagram, { includeTypes: true })).toBe(EXPECTED_EMPTY_MARKDOWN)
  })
})
