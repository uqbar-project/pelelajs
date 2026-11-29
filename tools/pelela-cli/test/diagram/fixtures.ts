export const BASE_COMPONENT = 'base'
export const CART_COMPONENT = 'cart'
export const CUSTOM_OUTPUT_PATH = 'cart-diagram.md'

export const BASE_TEMPLATE = `<pelela view-model="Base">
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

export const BASE_TS = `export class Base {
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

export const CART_TEMPLATE = `<pelela view-model="Cart">
  <span bind-content="selected.name"></span>
  <input bind-value="selected.name" />
  <button click="select">Elegir</button>
  <div for-each="products"></div>
</pelela>`

export const CART_TS = `export class Product {
  name: string = ''
  price: number = 0
}

export class Cart {
  selected: Product | undefined = undefined
  products: Product[] = []

  select(): void {}
}`

export const EXPECTED_BASE_MARKDOWN_WITH_TYPES = [
  '```mermaid',
  'classDiagram',
  '  direction LR',
  '',
  '  class View {',
  '    <<View>>',
  '    span kilometers bind-content kilometers',
  '    input miles bind-value miles',
  '    button Convertir click convert',
  '    div if hasKilometers',
  '  }',
  '',
  '  class Base {',
  '    <<ViewModel>>',
  '    +hasKilometers : boolean',
  '    +kilometers : number',
  '    +miles : number',
  '    +convert() void',
  '  }',
  '',
  '  View --> Base : bind-content kilometers',
  '  View <--> Base : bind-value miles',
  '  View --> Base : click convert',
  '  View --> Base : if hasKilometers',
  '```',
  '',
].join('\n')

export const EXPECTED_BASE_MARKDOWN = [
  '```mermaid',
  'classDiagram',
  '  direction LR',
  '',
  '  class View {',
  '    <<View>>',
  '    span kilometers bind-content kilometers',
  '    input miles bind-value miles',
  '    button Convertir click convert',
  '    div if hasKilometers',
  '  }',
  '',
  '  class Base {',
  '    <<ViewModel>>',
  '    +hasKilometers',
  '    +kilometers',
  '    +miles',
  '    +convert()',
  '  }',
  '',
  '  View --> Base : bind-content kilometers',
  '  View <--> Base : bind-value miles',
  '  View --> Base : click convert',
  '  View --> Base : if hasKilometers',
  '```',
  '',
].join('\n')

export const EXPECTED_CART_MARKDOWN_WITH_TYPES = [
  '```mermaid',
  'classDiagram',
  '  direction LR',
  '',
  '  class View {',
  '    <<View>>',
  '    span selected.name bind-content selected.name',
  '    input selected.name bind-value selected.name',
  '    button Elegir click select',
  '    div products for-each products',
  '  }',
  '',
  '  class Cart {',
  '    <<ViewModel>>',
  '    +products : "Product[]"',
  '    +selected : Product',
  '    +select() void',
  '  }',
  '',
  '  class Product {',
  '    <<Domain>>',
  '    +name : string',
  '  }',
  '',
  '  View ..> Product : bind-content selected.name',
  '  View <--> Product : bind-value selected.name',
  '  View --> Cart : click select',
  '  View --> Cart : for-each products',
  '```',
  '',
].join('\n')

export const EXPECTED_EMPTY_MARKDOWN = [
  '```mermaid',
  'classDiagram',
  '  direction LR',
  '',
  '  class View {',
  '    <<View>>',
  '  }',
  '',
  '  class Base {',
  '    <<ViewModel>>',
  '  }',
  '```',
  '',
].join('\n')
