import type { TranslationSchema } from './translationSchema'

const diagnostics = {
  viewModelFileMissing:
    'Missing view model file "{{tsFileName}}". Every .pelela file must have a matching .ts file with the same name in the same folder.',
  viewModelMissingExport:
    'The class "{{name}}" must be exported in {{tsFileName}}. Add the export keyword to the class.',
  viewModelWrongCase:
    'Define the view model with the exact class case: the class is named "{{expectedName}}", not "{{name}}".',
  viewModelNotFound:
    'There is no class named "{{name}}" in {{tsFileName}}. Define the class with the suggested name: "{{suggestedName}}".',
  viewModelNotFoundWithoutSuggestion: 'There is no class named "{{name}}" in {{tsFileName}}.',
  viewModelNotAClassObject:
    'An Object cannot be used as a view model: "{{name}}" ({{tsFileName}}). You must declare a class.',
  viewModelNotAClassFunction:
    'A Function cannot be used as a view model: "{{name}}" ({{tsFileName}}). You must declare a class.',
  propertyNotFound: "Property '{{name}}' does not exist in the ViewModel",
  methodNotFound: "Method '{{name}}' does not exist in the ViewModel",
  methodNeedsGetter:
    'Method \'{{name}}\' exists but is not bindable. Convert it into a getter by adding "get": get {{name}}() { ... }',
  getterAsMethod:
    '\'{{name}}\' is a getter, but events must invoke a method. Remove the "get" keyword: {{name}}() { ... }',
  arrowFunctionAsMethod:
    "'{{name}}' is an arrow function, but events must invoke a method. Arrow functions are not allowed in a view model. Convert it into a method: {{name}}() { ... }",
  arrowFunctionNotAllowed:
    "'{{name}}' is an arrow function, but bindings must read a property. Arrow functions are not allowed in a view model. Convert it into a getter: get {{name}}() { ... }",
  propertyCaseMismatch:
    "Property '{{name}}' does not match by case. Did you mean '{{suggestedName}}'?",
  methodCaseMismatch: "Method '{{name}}' does not match by case. Did you mean '{{suggestedName}}'?",
  forEachInvalidSyntax: 'Invalid for-each expression "{{expression}}". Expected format: {{format}}',
  forEachNotArray: "'for-each' expects an Array collection, but '{{name}}' is not an array",
  forEachMethodArity:
    "Method '{{name}}' must declare exactly 1 parameter (the for-each scope object) to be used as a for-each method binding.",
  forEachMethodShape:
    "Method '{{name}}' must receive the iteration scope as a single object carrying '{{item}}'.",
  propertyAsMethod:
    "Events must invoke a method; they cannot reference a ViewModel property like '{{name}}'.",
  unknownAttribute: "Unknown attribute: '{{name}}'",
  attributeNotAllowed: "Attribute '{{name}}' is not allowed on element '{{tag}}'",
  invalidComponentAttribute:
    "Component '<{{tag}}>': attribute '{{name}}' must use 'prop-', 'link-', or 'const-' prefix",
  constValueInvalid:
    'Component <{{tag}}> (ViewModel: {{viewModel}}): const "{{name}}" receives "{{value}}" but {{expected}}.',
  constValueExpected: 'it must be {{expected}}',
  constValueExpectedNumber: 'it must be a number',
  constValueExpectedBoolean: "it must be 'true' or 'false'",
  constValueUnsupportedType:
    'Component <{{tag}}> (ViewModel: {{viewModel}}): const "{{name}}" is declared as {{declaredType}}, and const attributes only accept number, boolean or string literals.',
  childPropertyNotFound:
    'Component <{{tag}}> (ViewModel: {{viewModel}}): property "{{name}}" is not defined in the child ViewModel.',
  childPropertyCaseMismatch:
    'Component <{{tag}}> (ViewModel: {{viewModel}}): property "{{name}}" is not defined in the child ViewModel. Did you mean "{{suggestedName}}"?',
  childPropertyReadOnly:
    'Component <{{tag}}> (ViewModel: {{viewModel}}): property "{{name}}" is read-only. Define a writable attribute in the child ViewModel to receive the value.',
  childPropertyNotPublic:
    'Component <{{tag}}> (ViewModel: {{viewModel}}): property "{{name}}" is private or protected and cannot be used as a component binding.',
  bindingTypeMismatch:
    'Component <{{tag}}>: attribute "{{attr}}" receives {{parentKind}} (parent property "{{parentKey}}") but the child property "{{childKey}}" is {{childKind}}.',
  bindingKindNumber: 'a number',
  bindingKindString: 'a string',
  bindingKindBoolean: 'a boolean',
  bindingKindOther: 'an object or other value',
} as const satisfies TranslationSchema['diagnostics']

const completions = {
  viewModelDetail: 'Pelela: ViewModel associated with the template',
  clickDetail: 'Pelela: executes a ViewModel method on click',
  enterDetail: 'Pelela: executes a ViewModel method on Enter key press',
  ifDetail: 'Pelela: conditional rendering',
  forEachDetail: 'Pelela: iterates over a ViewModel collection',
  indexDetail: 'Pelela: index variable name in a for-each loop',
  bindDetail: 'Pelela: binds a ViewModel property to an element attribute',
  propDetail: 'Pelela: one-way binding to a child component',
  linkDetail: 'Pelela: two-way binding to a child component',
  constDetail: 'Pelela: constant value for a child component',
  methodDetail: 'Pelela ViewModel method',
  forEachMethodDetail: 'Pelela for-each method',
  propertyDetail: 'Pelela ViewModel property',
  getterDetail: 'Pelela ViewModel getter',
  iterationPropertyDetail: 'Pelela iteration property',
  nestedPropertyDetail: 'Pelela ViewModel nested property',
  childPropertyDetail: 'Child ViewModel property',
} as const satisfies TranslationSchema['completions']

const hover = {
  viewModelHelp: 'Pelela: ViewModel associated with this template',
  clickHelp: 'Pelela: executes a ViewModel method when the element is clicked',
  enterHelp: 'Pelela: executes a ViewModel method when Enter is pressed',
  ifHelp: 'Pelela: renders the element only when the condition is true',
  forEachHelp: 'Pelela: iterates over a collection and renders the element for each item',
  indexHelp: 'Pelela: specifies the index variable name in a for-each loop',
  bindAltHelp: 'Pelela: binds the alt attribute to a ViewModel property',
  bindClassHelp: 'Pelela: binds the class attribute to a ViewModel property',
  bindContentHelp:
    'Pelela: binds an element text content to a ViewModel property (not for textarea)',
  bindEnabledHelp: 'Pelela: binds the enabled state to a ViewModel property',
  bindSrcHelp: 'Pelela: binds the src attribute to a ViewModel property',
  bindStyleHelp: 'Pelela: binds the style attribute to a ViewModel property',
  bindValueHelp: 'Pelela: binds the value property to a ViewModel property',
  propHelp: 'Pelela: one-way binding to pass data to a child component (parent → child)',
  linkHelp: 'Pelela: two-way binding between parent and child component (parent ↔ child)',
  constHelp: 'Pelela: constant value binding to a child component',
} as const satisfies TranslationSchema['hover']

const commands = {
  rename: {
    title: 'Rename component',
    prompt: 'New component name (PascalCase, e.g., MyComponent)',
    success: 'Component renamed to "{{name}}".',
  },
  move: {
    title: 'Move component',
    prompt: 'Destination path, including the component name',
    hint: 'The last segment is the component name and must be PascalCase (e.g., components/MyComponent).',
    success: 'Component moved to "{{path}}".',
  },
  diagram: {
    success: 'Diagram written to "{{path}}".',
  },
  new: {
    title: 'New component',
    prompt: 'Component name (PascalCase)',
    success: 'Component "{{name}}" created.',
  },
  addTesting: {
    title: '🧪 Pelela: Add testing',
  },
  quickPick: {
    project: 'Pick the Pelela project',
  },
  error: {
    noComponentSelected: 'No component is selected.',
    notAComponent:
      '"{{file}}" is not a Pelela component: "{{pelelaFile}}" is missing in the same folder.',
    outsideSrc: '"{{file}}" is outside the project src folder.',
    projectNotFound: 'No Pelela project found. Open a folder with package.json and src/.',
    cliNotFound: 'Pelela CLI not found. Install it with "pnpm add pelelajs" in the project.',
    cliFailed: 'Pelela CLI failed to run "{{command}}": {{error}}',
    cliFailedWithoutOutput: 'Pelela CLI failed without output.',
    emptyName: 'The name cannot be empty.',
    componentNamePascalCase: 'Component name must be PascalCase (e.g., MyComponent).',
    saveFailed: 'Could not save the pending changes.',
  },
} as const satisfies TranslationSchema['commands']

export const en = {
  diagnostics,
  completions,
  hover,
  commands,
} as const satisfies TranslationSchema
