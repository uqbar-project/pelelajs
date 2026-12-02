import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { buildComponentDiagram } from './index'

const tempDirectories: string[] = []

afterEach(() => {
  tempDirectories.splice(0).forEach((directory) => {
    rmSync(directory, { recursive: true, force: true })
  })
})

const BASE_TEMPLATE = `<pelela view-model="Base">
  <div class="card">
    <h1>Conversor Millas a Kilómetros</h1>

    <div class="input-group">
      <label for="miles-input">Millas</label>
      <input id="miles-input" type="number" bind-value="miles" placeholder="0" />
    </div>

    <button click="convert">Convertir</button>

    <div if="hasKilometers" class="result" bind-class="kilometersClass">
      Kilómetros: <span bind-content="kilometers"></span>
    </div>
  </div>
</pelela>`

const BASE_TS = `export class Base {
  miles: number = 0
  kilometers: number | undefined = undefined

  convert(): void {
    this.kilometers = this.miles * 1.609344
  }

  get hasKilometers(): boolean {
    return this.kilometers !== undefined
  }

  get kilometersClass(): string {
    return (this.kilometers ?? 0) > 100 ? 'big' : 'small'
  }
}`

describe('buildComponentDiagram', () => {
  it('builds the exact diagram of the base template', () => {
    const diagram = buildComponentDiagram(BASE_TEMPLATE, BASE_TS)

    expect(diagram).toEqual({
      viewModelName: 'Base',
      bindings: [
        {
          tag: 'span',
          caption: 'kilometers',
          attribute: 'bind-content',
          path: 'kilometers',
          target: 'Base',
          targetMember: 'kilometers',
          arrow: '-->',
        },
        {
          tag: 'input',
          caption: 'miles',
          attribute: 'bind-value',
          path: 'miles',
          target: 'Base',
          targetMember: 'miles',
          arrow: '<-->',
        },
        {
          tag: 'button',
          caption: 'Convertir',
          attribute: 'click',
          path: 'convert',
          target: 'Base',
          targetMember: 'convert',
          arrow: '-->',
        },
        {
          tag: 'div',
          caption: '',
          attribute: 'if',
          path: 'hasKilometers',
          target: 'Base',
          targetMember: 'hasKilometers',
          arrow: '-->',
        },
      ],
      viewModelMembers: [
        { name: 'hasKilometers', kind: 'property', typeName: 'boolean' },
        { name: 'kilometers', kind: 'property', typeName: 'number' },
        { name: 'miles', kind: 'property', typeName: 'number' },
        { name: 'convert', kind: 'method', typeName: 'void' },
      ],
      domainClasses: [],
    })
  })

  it('resolves one-level domain classes and keeps only reached members', () => {
    const template = `<pelela view-model="Cart">
  <span bind-content="selected.name"></span>
  <input bind-value="selected.name" />
  <button click="select">Elegir</button>
  <div for-each="products"></div>
</pelela>`
    const tsSource = `export class Product {
  name: string = ''
  price: number = 0
}

export class Cart {
  selected: Product | undefined = undefined
  products: Product[] = []

  select(): void {}
}`

    const diagram = buildComponentDiagram(template, tsSource)

    expect(diagram).toEqual({
      viewModelName: 'Cart',
      bindings: [
        {
          tag: 'span',
          caption: 'selected.name',
          attribute: 'bind-content',
          path: 'selected.name',
          target: 'Product',
          targetMember: 'name',
          arrow: '..>',
        },
        {
          tag: 'input',
          caption: 'selected.name',
          attribute: 'bind-value',
          path: 'selected.name',
          target: 'Product',
          targetMember: 'name',
          arrow: '<-->',
        },
        {
          tag: 'button',
          caption: 'Elegir',
          attribute: 'click',
          path: 'select',
          target: 'Cart',
          targetMember: 'select',
          arrow: '-->',
        },
        {
          tag: 'div',
          caption: 'products',
          attribute: 'for-each',
          path: 'products',
          target: 'Cart',
          targetMember: 'products',
          arrow: '-->',
        },
      ],
      viewModelMembers: [
        { name: 'products', kind: 'property', typeName: 'Product[]' },
        { name: 'selected', kind: 'property', typeName: 'Product' },
        { name: 'select', kind: 'method', typeName: 'void' },
      ],
      domainClasses: [
        {
          name: 'Product',
          members: [{ name: 'name', kind: 'property', typeName: 'string' }],
        },
      ],
    })
  })

  it('includes members inherited from a base class imported with a relative path', () => {
    const directory = mkdtempSync(join(tmpdir(), 'pelela-diagram-'))
    tempDirectories.push(directory)
    writeFileSync(
      join(directory, 'display-name.ts'),
      'export class DisplayNameBase {\n  label: string = ""\n}\n',
    )
    const tsPath = join(directory, 'cart.ts')
    const tsSource = `import { DisplayNameBase } from './display-name'

export class Cart extends DisplayNameBase {
  selected: string = ''
}`
    const template = '<pelela view-model="Cart"><span bind-content="label"></span></pelela>'

    expect(buildComponentDiagram(template, tsSource, tsPath)).toEqual({
      viewModelName: 'Cart',
      bindings: [
        {
          tag: 'span',
          caption: 'label',
          attribute: 'bind-content',
          path: 'label',
          target: 'Cart',
          targetMember: 'label',
          arrow: '-->',
        },
      ],
      viewModelMembers: [{ name: 'label', kind: 'property', typeName: 'string' }],
      domainClasses: [],
    })
  })

  it('associates constructor parameter properties with their class', () => {
    const template = `<pelela view-model="Cart">
  <span bind-content="product.bodyName"></span>
  <span bind-content="product.paramName"></span>
</pelela>`
    const tsSource = `export class Product {
  bodyName: string = ''

  constructor(public paramName: string) {}
}

export class Cart {
  product: Product = new Product('')
}`

    expect(buildComponentDiagram(template, tsSource)).toEqual({
      viewModelName: 'Cart',
      bindings: [
        {
          tag: 'span',
          caption: 'product.bodyName',
          attribute: 'bind-content',
          path: 'product.bodyName',
          target: 'Product',
          targetMember: 'bodyName',
          arrow: '..>',
        },
        {
          tag: 'span',
          caption: 'product.paramName',
          attribute: 'bind-content',
          path: 'product.paramName',
          target: 'Product',
          targetMember: 'paramName',
          arrow: '..>',
        },
      ],
      viewModelMembers: [{ name: 'product', kind: 'property', typeName: 'Product' }],
      domainClasses: [
        {
          name: 'Product',
          members: [
            { name: 'bodyName', kind: 'property', typeName: 'string' },
            { name: 'paramName', kind: 'property', typeName: 'string' },
          ],
        },
      ],
    })
  })

  it('keeps members inherited across multiple levels in the view model', () => {
    const template = '<pelela view-model="Cart"><span bind-content="label"></span></pelela>'
    const tsSource = `export class Root {
  label: string = ''
}

export class Base extends Root {}

export class Cart extends Base {}`

    expect(buildComponentDiagram(template, tsSource)).toEqual({
      viewModelName: 'Cart',
      bindings: [
        {
          tag: 'span',
          caption: 'label',
          attribute: 'bind-content',
          path: 'label',
          target: 'Cart',
          targetMember: 'label',
          arrow: '-->',
        },
      ],
      viewModelMembers: [{ name: 'label', kind: 'property', typeName: 'string' }],
      domainClasses: [],
    })
  })

  it('keeps a library member on the view model without creating a domain class', () => {
    const template = '<pelela view-model="Base"><span bind-content="items.length"></span></pelela>'
    const tsSource = 'export class Base { items: string[] = [] }'

    expect(buildComponentDiagram(template, tsSource)).toEqual({
      viewModelName: 'Base',
      bindings: [
        {
          tag: 'span',
          caption: 'items.length',
          attribute: 'bind-content',
          path: 'items.length',
          target: 'Base',
          targetMember: 'items',
          arrow: '-->',
        },
      ],
      viewModelMembers: [{ name: 'items', kind: 'property', typeName: 'string[]' }],
      domainClasses: [],
    })
  })

  it('ignores CSS bindings', () => {
    const template =
      '<pelela view-model="Base"><div bind-class="klass" bind-style="style"></div></pelela>'
    const tsSource = 'export class Base { klass: string = ""; style: string = "" }'

    expect(buildComponentDiagram(template, tsSource)).toEqual({
      viewModelName: 'Base',
      bindings: [],
      viewModelMembers: [],
      domainClasses: [],
    })
  })

  it('excludes private, static and unbound members', () => {
    const template = '<pelela view-model="Base"><span bind-content="bound"></span></pelela>'
    const tsSource = `export class Base {
  bound: string = ''
  unused: number = 0
  private secret: string = ''
  static shared: string = ''
  touch(): void {}
}`

    expect(buildComponentDiagram(template, tsSource)).toEqual({
      viewModelName: 'Base',
      bindings: [
        {
          tag: 'span',
          caption: 'bound',
          attribute: 'bind-content',
          path: 'bound',
          target: 'Base',
          targetMember: 'bound',
          arrow: '-->',
        },
      ],
      viewModelMembers: [{ name: 'bound', kind: 'property', typeName: 'string' }],
      domainClasses: [],
    })
  })

  it('does not derive the caption from label or placeholder attributes', () => {
    const template = `<pelela view-model="Base">
  <label for="miles-input">Millas</label>
  <input id="miles-input" bind-value="miles" placeholder="0" />
</pelela>`

    expect(buildComponentDiagram(template, BASE_TS).bindings).toEqual([
      {
        tag: 'input',
        caption: 'miles',
        attribute: 'bind-value',
        path: 'miles',
        target: 'Base',
        targetMember: 'miles',
        arrow: '<-->',
      },
    ])
  })

  it('uses the linked path as the caption of an img with alt', () => {
    const template = `<pelela view-model="Base">
  <img bind-src="photo.url" alt="Foto" bind-alt="photo.caption" />
</pelela>`
    const tsSource = `export class Photo {
  caption: string = ''
  url: string = ''
}

export class Base {
  photo: Photo = new Photo()
}`

    expect(buildComponentDiagram(template, tsSource).bindings).toEqual([
      {
        tag: 'img',
        caption: 'photo.caption',
        attribute: 'bind-alt',
        path: 'photo.caption',
        target: 'Photo',
        targetMember: 'caption',
        arrow: '..>',
      },
      {
        tag: 'img',
        caption: 'photo.caption',
        attribute: 'bind-src',
        path: 'photo.url',
        target: 'Photo',
        targetMember: 'url',
        arrow: '..>',
      },
    ])
  })

  it('keeps a view model method, getter or setter as a direct binding target', () => {
    const template = '<pelela view-model="Base"><span bind-content="selected.name"></span></pelela>'
    const tsSource = `export class Item {
  name: string = ''
}

export class Base {
  get selected(): Item {
    return new Item()
  }
}`

    expect(buildComponentDiagram(template, tsSource)).toEqual({
      viewModelName: 'Base',
      bindings: [
        {
          tag: 'span',
          caption: 'selected.name',
          attribute: 'bind-content',
          path: 'selected.name',
          target: 'Base',
          targetMember: 'selected',
          arrow: '-->',
        },
      ],
      viewModelMembers: [{ name: 'selected', kind: 'property', typeName: 'Item' }],
      domainClasses: [],
    })
  })

  it('uses the matching closing tag for nested elements of the same type', () => {
    const template = `<pelela view-model="Base">
  <button click="action">A<button>B</button>C</button>
</pelela>`
    const tsSource = 'export class Base { action(): void {} }'

    expect(buildComponentDiagram(template, tsSource).bindings).toEqual([
      {
        tag: 'button',
        caption: 'ABC',
        attribute: 'click',
        path: 'action',
        target: 'Base',
        targetMember: 'action',
        arrow: '-->',
      },
    ])
  })

  it('uses tsSource even when tsPath is relative', () => {
    const template = '<pelela view-model="Base"><span bind-content="value"></span></pelela>'
    const tsSource = 'export class Base { value: string = "from source" }'

    expect(buildComponentDiagram(template, tsSource, './relative.ts')).toEqual({
      viewModelName: 'Base',
      bindings: [
        {
          tag: 'span',
          caption: 'value',
          attribute: 'bind-content',
          path: 'value',
          target: 'Base',
          targetMember: 'value',
          arrow: '-->',
        },
      ],
      viewModelMembers: [{ name: 'value', kind: 'property', typeName: 'string' }],
      domainClasses: [],
    })
  })

  it('reaches a domain class through an optional property with strict null checks', () => {
    const directory = mkdtempSync(join(tmpdir(), 'pelela-diagram-'))
    tempDirectories.push(directory)
    writeFileSync(
      join(directory, 'tsconfig.json'),
      JSON.stringify({
        compilerOptions: {
          target: 'ESNext',
          module: 'ESNext',
          moduleResolution: 'Bundler',
          strictNullChecks: true,
        },
      }),
    )
    const tsPath = join(directory, 'cart.ts')
    writeFileSync(
      tsPath,
      `export class Product { name: string = '' }

export class Cart { selected: Product | undefined = undefined }`,
    )
    const template = '<pelela view-model="Cart"><span bind-content="selected.name"></span></pelela>'

    expect(buildComponentDiagram(template, readFileSync(tsPath, 'utf-8'), tsPath).bindings).toEqual(
      [
        {
          tag: 'span',
          caption: 'selected.name',
          attribute: 'bind-content',
          path: 'selected.name',
          target: 'Product',
          targetMember: 'name',
          arrow: '..>',
        },
      ],
    )
  })

  it('keeps a getter as the direct target when navigation returns to its declaring class', () => {
    const template = '<pelela view-model="Base"><span bind-content="selected.name"></span></pelela>'
    const tsSource = `export class Base {
  name: string = ''

  get selected(): Base {
    return this
  }
}`

    expect(buildComponentDiagram(template, tsSource).bindings).toEqual([
      {
        tag: 'span',
        caption: 'selected.name',
        attribute: 'bind-content',
        path: 'selected.name',
        target: 'Base',
        targetMember: 'selected',
        arrow: '-->',
      },
    ])
  })

  it('produces the same diagram when bindings are reordered in the template', () => {
    const reorderedTemplate = `<pelela view-model="Base">
  <div if="hasKilometers"></div>
  <button click="convert">Convertir</button>
  <input bind-value="miles" />
  <span bind-content="kilometers"></span>
</pelela>`

    expect(buildComponentDiagram(reorderedTemplate, BASE_TS)).toEqual(
      buildComponentDiagram(BASE_TEMPLATE, BASE_TS),
    )
  })

  it('describes a nullable union property without nullish members', () => {
    const directory = mkdtempSync(join(tmpdir(), 'pelela-diagram-'))
    tempDirectories.push(directory)
    writeFileSync(
      join(directory, 'tsconfig.json'),
      JSON.stringify({
        compilerOptions: {
          target: 'es2022',
          module: 'esnext',
          moduleResolution: 'bundler',
          strict: true,
        },
      }),
    )
    const tsPath = join(directory, 'cart.ts')
    const template = `<pelela view-model="Cart">
  <span bind-content="selected"></span>
</pelela>`
    const tsSource = `export class Product {
  name: string = ''
}

export class Other {
  name: string = ''
}

export class Cart {
  selected: Product | Other | undefined = undefined
}`

    expect(buildComponentDiagram(template, tsSource, tsPath)).toEqual({
      viewModelName: 'Cart',
      bindings: [
        {
          tag: 'span',
          caption: 'selected',
          attribute: 'bind-content',
          path: 'selected',
          target: 'Cart',
          targetMember: 'selected',
          arrow: '-->',
        },
      ],
      viewModelMembers: [
        { name: 'selected', kind: 'property', typeName: 'Product | Other' },
      ],
      domainClasses: [],
    })
  })
})
