import type { TranslationSchema } from './translationSchema'

const diagnostics = {
  viewModelFileMissing:
    'Falta el archivo de view model "{{tsFileName}}". Todo archivo .pelela debe tener un archivo .ts con el mismo nombre en la misma carpeta.',
  viewModelMissingExport:
    'Falta exportar la clase "{{name}}" en {{tsFileName}}. Agregá export delante de la clase.',
  viewModelWrongCase:
    'Definí el view model con la capitalización exacta de la clase: se llama "{{expectedName}}", no "{{name}}".',
  viewModelNotFound:
    'No existe la clase "{{name}}" en {{tsFileName}}. Definí la clase con el nombre sugerido: "{{suggestedName}}".',
  viewModelNotFoundWithoutSuggestion: 'No existe la clase "{{name}}" en {{tsFileName}}.',
  viewModelNotAClassObject:
    'No se puede definir un Object como view model: "{{name}}" ({{tsFileName}}). Debe declarar una clase.',
  viewModelNotAClassFunction:
    'No se puede definir un Function como view model: "{{name}}" ({{tsFileName}}). Debe declarar una clase.',
  propertyNotFound: "La propiedad '{{name}}' no existe en el ViewModel",
  methodNotFound: "El método '{{name}}' no existe en el ViewModel",
  methodNeedsGetter:
    'El método \'{{name}}\' existe pero no se puede bindear. Convertilo en un getter agregando la palabra "get": get {{name}}() { ... }',
  getterAsMethod:
    '\'{{name}}\' es un getter, pero los eventos deben invocar un método. Quitale la palabra "get": {{name}}() { ... }',
  arrowFunctionAsMethod:
    "'{{name}}' es una arrow function, pero los eventos deben invocar un método. Las arrow functions no están permitidas en un view model. Convertila en un método: {{name}}() { ... }",
  arrowFunctionNotAllowed:
    "'{{name}}' es una arrow function, pero los bindings deben leer una propiedad. Las arrow functions no están permitidas en un view model. Convertila en un getter: get {{name}}() { ... }",
  propertyCaseMismatch:
    "La propiedad '{{name}}' no coincide por mayúsculas. ¿Quisiste decir '{{suggestedName}}'?",
  methodCaseMismatch:
    "El método '{{name}}' no coincide por mayúsculas. ¿Quisiste decir '{{suggestedName}}'?",
  forEachInvalidSyntax:
    'Expresión for-each inválida "{{expression}}". Formato esperado: {{format}}',
  forEachNotArray: "'for-each' espera una colección Array, pero '{{name}}' no es un array",
  forEachMethodArity:
    "El método '{{name}}' debe declarar exactamente 1 parámetro (el objeto de scope del for-each) para usarse como binding de método en un for-each.",
  forEachMethodShape:
    "El método '{{name}}' debe recibir el scope de iteración como un único objeto que lleve '{{item}}'.",
  propertyAsMethod:
    "Los eventos deben invocar un método, no pueden referenciar a una propiedad del view model como '{{name}}'.",
  unknownAttribute: "Atributo desconocido: '{{name}}'",
  attributeNotAllowed: "El atributo '{{name}}' no está permitido en elemento '{{tag}}'",
  invalidComponentAttribute:
    "Componente '<{{tag}}>': el atributo '{{name}}' debe usar prefijo 'prop-', 'link-' o 'const-'",
  constValueInvalid:
    'Componente <{{tag}}> (ViewModel: {{viewModel}}): el const "{{name}}" recibe "{{value}}" pero {{expected}}.',
  constValueExpected: 'debe ser {{expected}}',
  constValueExpectedNumber: 'debe ser un número',
  constValueExpectedBoolean: "debe ser 'true' o 'false'",
  constValueUnsupportedType:
    'Componente <{{tag}}> (ViewModel: {{viewModel}}): el const "{{name}}" está declarado como {{declaredType}}, y los const solo aceptan literales number, boolean o string.',
  childPropertyNotFound:
    'Componente <{{tag}}> (ViewModel: {{viewModel}}): la propiedad "{{name}}" no está definida en el ViewModel hijo.',
  childPropertyCaseMismatch:
    'Componente <{{tag}}> (ViewModel: {{viewModel}}): la propiedad "{{name}}" no está definida en el ViewModel hijo. ¿Quisiste decir "{{suggestedName}}"?',
  childPropertyReadOnly:
    'Componente <{{tag}}> (ViewModel: {{viewModel}}): la propiedad "{{name}}" es de solo lectura. Definí un atributo escribible en el ViewModel hijo para recibir el valor.',
  childPropertyNotPublic:
    'Componente <{{tag}}> (ViewModel: {{viewModel}}): la propiedad "{{name}}" es private o protected y no se puede usar en un binding de componente.',
  bindingTypeMismatch:
    'Componente <{{tag}}>: el atributo "{{attr}}" recibe {{parentKind}} (propiedad padre "{{parentKey}}") pero la propiedad hijo "{{childKey}}" es {{childKind}}.',
  bindingKindNumber: 'un número',
  bindingKindString: 'un string (texto)',
  bindingKindBoolean: 'un booleano',
  bindingKindOther: 'un objeto u otro valor',
} as const satisfies TranslationSchema['diagnostics']

const completions = {
  viewModelDetail: 'Pelela: view model asociado al template',
  clickDetail: 'Pelela: ejecuta un método del view model al hacer click',
  enterDetail: 'Pelela: ejecuta un método del view model al presionar Enter',
  ifDetail: 'Pelela: renderizado condicional',
  forEachDetail: 'Pelela: itera sobre una colección del view model',
  indexDetail: 'Pelela: nombre de la variable de índice en un for-each',
  bindDetail: 'Pelela: binding al view model',
  propDetail: 'Pelela: one-way binding para un componente hijo',
  linkDetail: 'Pelela: two-way binding para un componente hijo',
  constDetail: 'Pelela: valor constante para un componente',
  methodDetail: 'Método del ViewModel de Pelela',
  forEachMethodDetail: 'Método de for-each de Pelela',
  propertyDetail: 'Propiedad del ViewModel de Pelela',
  getterDetail: 'Getter del ViewModel de Pelela',
  iterationPropertyDetail: 'Propiedad de iteración de Pelela',
  nestedPropertyDetail: 'Propiedad anidada del ViewModel de Pelela',
  childPropertyDetail: 'Propiedad del ViewModel hijo',
} as const satisfies TranslationSchema['completions']

const hover = {
  viewModelHelp: 'Pelela: view model asociado a este template',
  clickHelp: 'Pelela: ejecuta un método del view model al hacer click en el elemento',
  enterHelp: 'Pelela: ejecuta un método del view model al presionar Enter',
  ifHelp: 'Pelela: renderiza el elemento solo cuando la condición es verdadera',
  forEachHelp: 'Pelela: itera sobre una colección y renderiza el elemento por cada ítem',
  indexHelp: 'Pelela: nombre de la variable de índice en un for-each',
  bindAltHelp: 'Pelela: bindea el atributo alt a una propiedad del view model',
  bindClassHelp: 'Pelela: bindea el atributo class a una propiedad del view model',
  bindContentHelp:
    'Pelela: bindea el texto del elemento a una propiedad del view model (no textarea)',
  bindEnabledHelp: 'Pelela: bindea el estado disabled a una propiedad del view model',
  bindSrcHelp: 'Pelela: bindea el atributo src a una propiedad del view model',
  bindStyleHelp: 'Pelela: bindea el atributo style a una propiedad del view model',
  bindValueHelp: 'Pelela: bindea la propiedad value a una propiedad del view model',
  propHelp: 'Pelela: one-way binding para pasar datos a un componente hijo (padre → hijo)',
  linkHelp: 'Pelela: two-way binding entre componente padre e hijo (padre ↔ hijo)',
  constHelp: 'Pelela: binding de valor constante a un componente hijo',
} as const satisfies TranslationSchema['hover']

const commands = {
  rename: {
    title: 'Renombrar componente',
    prompt: 'Nombre nuevo del componente (PascalCase, ej.: MiComponente)',
    success: 'Componente renombrado a "{{name}}".',
  },
  move: {
    title: 'Mover componente',
    prompt: 'Ruta destino, incluido el nombre del componente',
    hint: 'El último segmento es el nombre del componente y debe estar en PascalCase (ej.: components/MiComponente).',
    success: 'Componente movido a "{{path}}".',
  },
  diagram: {
    success: 'Diagrama escrito en "{{path}}".',
  },
  new: {
    title: 'Nuevo componente',
    prompt: 'Nombre del componente (PascalCase)',
    success: 'Componente "{{name}}" creado.',
  },
  addTesting: {
    title: '🧪 Pelela: Agregar testing',
  },
  quickPick: {
    project: 'Elegí el proyecto Pelela',
  },
  error: {
    noComponentSelected: 'No hay ningún componente seleccionado.',
    notAComponent:
      '"{{file}}" no es un componente Pelela: falta el archivo "{{pelelaFile}}" en la misma carpeta.',
    outsideSrc: '"{{file}}" está fuera de la carpeta src del proyecto.',
    projectNotFound: 'No se encontró un proyecto Pelela. Abrí una carpeta con package.json y src/.',
    cliNotFound:
      'No se encontró el CLI de Pelela. Instalalo con "pnpm add pelelajs" en el proyecto.',
    cliFailed: 'El CLI de Pelela falló al ejecutar "{{command}}": {{error}}',
    cliFailedWithoutOutput: 'El CLI de Pelela falló sin mostrar detalles.',
    emptyName: 'El nombre no puede estar vacío.',
    componentNamePascalCase: 'El nombre del componente debe ser PascalCase (ej.: MiComponente).',
    saveFailed: 'No se pudieron guardar los cambios pendientes.',
  },
} as const satisfies TranslationSchema['commands']

export const es = {
  diagnostics,
  completions,
  hover,
  commands,
} as const satisfies TranslationSchema
