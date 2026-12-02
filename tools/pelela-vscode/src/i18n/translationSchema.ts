type DiagnosticsMessages = {
  viewModelFileMissing: string
  viewModelMissingExport: string
  viewModelWrongCase: string
  viewModelNotFound: string
  viewModelNotFoundWithoutSuggestion: string
  viewModelNotAClassFunction: string
  viewModelNotAClassObject: string
  propertyNotFound: string
  methodNotFound: string
  methodNeedsGetter: string
  getterAsMethod: string
  propertyAsMethod: string
  arrowFunctionAsMethod: string
  arrowFunctionNotAllowed: string
  propertyCaseMismatch: string
  methodCaseMismatch: string
  forEachInvalidSyntax: string
  forEachNotArray: string
  forEachMethodArity: string
  forEachMethodShape: string
  unknownAttribute: string
  attributeNotAllowed: string
  invalidComponentAttribute: string
  constValueInvalid: string
  constValueExpected: string
  constValueExpectedNumber: string
  constValueExpectedBoolean: string
  constValueUnsupportedType: string
  childPropertyNotFound: string
  childPropertyCaseMismatch: string
  childPropertyReadOnly: string
  childPropertyNotPublic: string
  bindingTypeMismatch: string
  bindingKindNumber: string
  bindingKindString: string
  bindingKindBoolean: string
  bindingKindOther: string
}

type CompletionMessages = {
  viewModelDetail: string
  clickDetail: string
  enterDetail: string
  ifDetail: string
  forEachDetail: string
  indexDetail: string
  bindDetail: string
  propDetail: string
  linkDetail: string
  constDetail: string
  methodDetail: string
  forEachMethodDetail: string
  propertyDetail: string
  getterDetail: string
  iterationPropertyDetail: string
  nestedPropertyDetail: string
  childPropertyDetail: string
}

type HoverMessages = {
  viewModelHelp: string
  clickHelp: string
  enterHelp: string
  ifHelp: string
  forEachHelp: string
  indexHelp: string
  bindAltHelp: string
  bindClassHelp: string
  bindContentHelp: string
  bindEnabledHelp: string
  bindSrcHelp: string
  bindStyleHelp: string
  bindValueHelp: string
  propHelp: string
  linkHelp: string
  constHelp: string
}

type CommandMessages = {
  rename: {
    title: string
    prompt: string
    success: string
  }
  move: {
    title: string
    prompt: string
    hint: string
    success: string
  }
  diagram: {
    success: string
  }
  new: {
    title: string
    prompt: string
    success: string
  }
  addTesting: {
    title: string
  }
  quickPick: {
    project: string
  }
  error: {
    noComponentSelected: string
    notAComponent: string
    outsideSrc: string
    projectNotFound: string
    cliNotFound: string
    cliFailed: string
    cliFailedWithoutOutput: string
    emptyName: string
    componentNamePascalCase: string
    saveFailed: string
  }
}

export type TranslationSchema = {
  diagnostics: DiagnosticsMessages
  completions: CompletionMessages
  hover: HoverMessages
  commands: CommandMessages
}
