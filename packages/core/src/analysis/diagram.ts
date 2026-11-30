import * as nodePath from 'node:path'
import * as ts from 'typescript'
import { LINK_PREFIX, PROP_PREFIX } from '../commons/dom'
import { isBindingAttribute } from '../validation/bindingAttributeUtils'
import {
  collectViewModelPropertyTypes,
  createViewModelProgramContextFromProgram,
  resolveCompilerOptions,
  type ViewModelProgramContext,
} from './index'
import { getViewModelName, scanTemplate, type TemplateTagInfo } from './scanTemplate'

const VIRTUAL_TS_PATH = '/pelela-diagram-view-model.ts'
const NULLISH_FLAGS = ts.TypeFlags.Null | ts.TypeFlags.Undefined | ts.TypeFlags.Void
const CAPTION_TAGS = new Set(['button', 'span', 'a', 'option'])
const CSS_BINDINGS = new Set(['bind-class', 'bind-style'])
const EVENT_BINDINGS = new Set(['click', 'enter', 'for-each', 'index'])
const UNAUTHORIZED_MEMBER_NAMES = new Set(['__proto__', 'constructor', 'prototype'])

export type DiagramArrow = '-->' | '<-->' | '..>'
export type DiagramMemberKind = 'property' | 'method'

export interface DiagramBinding {
  tag: string
  caption: string
  attribute: string
  path: string
  target: string
  targetMember: string
  arrow: DiagramArrow
}

export interface DiagramMember {
  name: string
  kind: DiagramMemberKind
  typeName: string
}

export interface DiagramDomainClass {
  name: string
  members: DiagramMember[]
}

export interface ComponentDiagram {
  viewModelName: string
  bindings: DiagramBinding[]
  viewModelMembers: DiagramMember[]
  domainClasses: DiagramDomainClass[]
}

function compareStrings(left: string, right: string): number {
  return left < right ? -1 : left > right ? 1 : 0
}

const programsBySource = new Map<string, ts.Program>()

function createProgramForSource(tsSource: string, tsPath: string): ts.Program {
  const cacheKey = JSON.stringify([nodePath.resolve(tsPath), tsSource])
  const cachedProgram = programsBySource.get(cacheKey)
  if (cachedProgram !== undefined) return cachedProgram

  const normalizedTsPath = nodePath.resolve(tsPath)
  const compilerOptions = resolveCompilerOptions(tsPath)
  const host = ts.createCompilerHost(compilerOptions)
  const originalGetSourceFile = host.getSourceFile.bind(host)
  const originalFileExists = host.fileExists.bind(host)
  const originalReadFile = host.readFile.bind(host)

  host.getSourceFile = (fileName, languageVersion, onError, shouldCreateNewSourceFile) =>
    nodePath.resolve(fileName) === normalizedTsPath
      ? ts.createSourceFile(fileName, tsSource, languageVersion, true)
      : originalGetSourceFile(fileName, languageVersion, onError, shouldCreateNewSourceFile)
  host.fileExists = (fileName) =>
    nodePath.resolve(fileName) === normalizedTsPath || originalFileExists(fileName)
  host.readFile = (fileName) =>
    nodePath.resolve(fileName) === normalizedTsPath ? tsSource : originalReadFile(fileName)

  const program = ts.createProgram([tsPath], compilerOptions, host)
  programsBySource.set(cacheKey, program)
  return program
}

function getNonNullableType(type: ts.Type): ts.Type {
  if (!type.isUnion()) return type
  const members = type.types.filter((member) => (member.flags & NULLISH_FLAGS) === 0)
  return members.length === 1 ? members[0] : type
}

function describeType(type: ts.Type, checker: ts.TypeChecker): string {
  return checker.typeToString(getNonNullableType(type))
}

function findClassType(
  context: ViewModelProgramContext,
  className: string,
): ts.ClassDeclaration | undefined {
  return context.sourceFile.statements.find(
    (statement): statement is ts.ClassDeclaration =>
      ts.isClassDeclaration(statement) && statement.name?.text === className,
  )
}

function getDeclaringClass(symbol: ts.Symbol): ts.ClassDeclaration | undefined {
  const declaration = symbol.valueDeclaration ?? symbol.declarations?.[0]
  if (declaration === undefined) return undefined
  if (ts.isClassDeclaration(declaration.parent)) return declaration.parent
  if (ts.isConstructorDeclaration(declaration.parent)) {
    return ts.isClassDeclaration(declaration.parent.parent) ? declaration.parent.parent : undefined
  }
  return undefined
}

function isSameOrBaseClass(
  declaringClass: ts.ClassDeclaration,
  targetType: ts.Type,
  checker: ts.TypeChecker,
): boolean {
  const targetSymbol = targetType.getSymbol()
  const targetDeclaration = targetSymbol?.valueDeclaration ?? targetSymbol?.declarations?.[0]
  if (targetDeclaration === undefined || !ts.isClassDeclaration(targetDeclaration)) return false
  if (targetDeclaration === declaringClass) return true

  const baseTypes = checker.getTypeAtLocation(targetDeclaration).getBaseTypes() ?? []
  return baseTypes.some((baseType) => {
    const baseSymbol = baseType.getSymbol()
    const baseDeclaration = baseSymbol?.valueDeclaration ?? baseSymbol?.declarations?.[0]
    return (
      baseDeclaration !== undefined &&
      ts.isClassDeclaration(baseDeclaration) &&
      isSameOrBaseClass(declaringClass, baseType, checker)
    )
  })
}

function isAllowedMember(symbol: ts.Symbol): boolean {
  if (UNAUTHORIZED_MEMBER_NAMES.has(symbol.getName())) return false
  const declaration = symbol.valueDeclaration ?? symbol.declarations?.[0]
  if (declaration === undefined) return false
  const restrictedFlags =
    ts.ModifierFlags.Private | ts.ModifierFlags.Protected | ts.ModifierFlags.Static
  return (ts.getCombinedModifierFlags(declaration) & restrictedFlags) === 0
}

function describeMethodSymbol(
  context: ViewModelProgramContext,
  symbol: ts.Symbol,
): readonly [string, string] {
  const methodType = context.checker.getTypeOfSymbol(symbol)
  const signature = context.checker.getSignaturesOfType(methodType, ts.SignatureKind.Call)[0]
  const returnType =
    signature === undefined ? undefined : context.checker.getReturnTypeOfSignature(signature)
  const typeName = returnType === undefined ? 'unknown' : describeType(returnType, context.checker)
  return [symbol.getName(), typeName]
}

function collectMethodReturnTypes(
  context: ViewModelProgramContext,
  className: string,
): Map<string, string> {
  const classDeclaration = findClassType(context, className)
  if (classDeclaration === undefined) return new Map()
  const classType = context.checker.getTypeAtLocation(classDeclaration)

  return new Map(
    context.checker
      .getPropertiesOfType(classType)
      .filter((symbol) => isAllowedMember(symbol) && (symbol.flags & ts.SymbolFlags.Method) !== 0)
      .map((symbol) => describeMethodSymbol(context, symbol)),
  )
}

interface BindingTarget {
  target: string
  targetMember: string
}

interface BindingResolution extends BindingTarget {
  currentType: ts.Type
  domainClass: string | undefined
  isMethodOrAccessor: boolean
}

function isInheritanceChainForTarget(
  context: ViewModelProgramContext,
  declaringClass: ts.ClassDeclaration,
  targetName: string,
): boolean {
  const targetClassDeclaration = findClassType(context, targetName)
  if (targetClassDeclaration === undefined) return false
  const targetClassType = context.checker.getTypeAtLocation(targetClassDeclaration)
  return isSameOrBaseClass(declaringClass, targetClassType, context.checker)
}

function resolveBindingSegment(
  state: BindingResolution,
  segment: string,
  context: ViewModelProgramContext,
  viewModelName: string,
): BindingResolution {
  const symbol = context.checker.getPropertyOfType(getNonNullableType(state.currentType), segment)
  if (symbol === undefined) return state
  const currentType = context.checker.getTypeOfSymbol(symbol)

  const isMethodOrAccessor =
    (symbol.flags &
      (ts.SymbolFlags.Method | ts.SymbolFlags.GetAccessor | ts.SymbolFlags.SetAccessor)) !==
    0

  const declaringClass = getDeclaringClass(symbol)
  if (declaringClass?.getSourceFile().fileName !== context.sourceFile.fileName) {
    return {
      currentType,
      target: state.target,
      targetMember: state.targetMember,
      domainClass: state.domainClass,
      isMethodOrAccessor: state.isMethodOrAccessor,
    }
  }

  const isInheritanceChain =
    declaringClass !== undefined &&
    isInheritanceChainForTarget(context, declaringClass, state.target)

  if (isInheritanceChain) {
    if (state.domainClass === undefined && state.isMethodOrAccessor) {
      return {
        currentType,
        target: state.target,
        targetMember: state.targetMember,
        domainClass: state.domainClass,
        isMethodOrAccessor: state.isMethodOrAccessor,
      }
    }
    return {
      currentType,
      target: state.target,
      targetMember: segment,
      domainClass: state.domainClass,
      isMethodOrAccessor,
    }
  }

  const className = declaringClass?.name?.text
  if (
    className === undefined ||
    (state.domainClass !== undefined && className !== viewModelName) ||
    (state.domainClass === undefined && state.isMethodOrAccessor)
  ) {
    return {
      currentType,
      target: state.target,
      targetMember: state.targetMember,
      domainClass: state.domainClass,
      isMethodOrAccessor: state.isMethodOrAccessor,
    }
  }

  return {
    currentType,
    target: className,
    targetMember: segment,
    domainClass: state.domainClass ?? (className === viewModelName ? undefined : className),
    isMethodOrAccessor,
  }
}

function resolveBindingTarget(
  context: ViewModelProgramContext,
  viewModelName: string,
  path: string,
): BindingTarget {
  const segments = path.split('.').filter((segment) => segment.length > 0)
  const classDeclaration = findClassType(context, viewModelName)
  if (classDeclaration === undefined || segments.length === 0) {
    return { target: viewModelName, targetMember: path }
  }

  const initialTarget: BindingResolution = {
    currentType: context.checker.getTypeAtLocation(classDeclaration),
    target: viewModelName,
    targetMember: segments[0],
    domainClass: undefined,
    isMethodOrAccessor: false,
  }

  const resolved = segments.reduce(
    (state, segment) => resolveBindingSegment(state, segment, context, viewModelName),
    initialTarget,
  )

  return { target: resolved.target, targetMember: resolved.targetMember }
}

function getBindingArrow(attribute: string, targetsDomainClass: boolean): DiagramArrow {
  if (attribute === 'bind-value' || attribute.startsWith(LINK_PREFIX)) return '<-->'
  if (EVENT_BINDINGS.has(attribute) || attribute.startsWith(PROP_PREFIX)) return '-->'
  return targetsDomainClass ? '..>' : '-->'
}

function getTagEnd(source: string, tag: TemplateTagInfo): number {
  const lastAttributeEnd = tag.attributes.reduce(
    (end, attribute) => Math.max(end, attribute.valueEnd ?? attribute.nameEnd),
    0,
  )
  return source.indexOf('>', lastAttributeEnd)
}

function findMatchingClosingTag(source: string, tagName: string, fromIndex: number): number {
  const openTag = `<${tagName}`
  const closeTag = `</${tagName}>`
  let depth = 1
  let searchIndex = fromIndex
  let iterations = 0
  const maxIterations = source.length + 1

  while (searchIndex < source.length && iterations < maxIterations) {
    iterations += 1
    const nextOpen = source.indexOf(openTag, searchIndex)
    const nextClose = source.indexOf(closeTag, searchIndex)

    if (nextClose === -1) return -1
    if (nextOpen !== -1 && nextOpen < nextClose) {
      const charAfterOpen = source[nextOpen + openTag.length]
      const isTagBoundary =
        charAfterOpen === ' ' ||
        charAfterOpen === '>' ||
        charAfterOpen === '\t' ||
        charAfterOpen === '\n' ||
        charAfterOpen === '\r'
      if (isTagBoundary) {
        depth += 1
      }
      searchIndex = nextOpen + openTag.length
    } else {
      depth -= 1
      if (depth === 0) return nextClose
      searchIndex = nextClose + closeTag.length
    }
  }

  return -1
}

function getCaption(source: string, tag: TemplateTagInfo, path: string): string {
  if (tag.tagName === 'img') {
    return tag.attributes.find((attribute) => attribute.name === 'bind-alt')?.value ?? path
  }
  if (!CAPTION_TAGS.has(tag.tagName)) return path

  const tagEnd = getTagEnd(source, tag)
  if (tagEnd < 0) return path
  const closingStart = findMatchingClosingTag(source, tag.tagName, tagEnd + 1)
  if (closingStart < 0) return path

  const ownText = source
    .slice(tagEnd + 1, closingStart)
    .replace(/<[^>]*>/g, '')
    .trim()
  return ownText || path
}

function collectBindings(
  source: string,
  tags: TemplateTagInfo[],
  context: ViewModelProgramContext,
  viewModelName: string,
): DiagramBinding[] {
  return tags
    .flatMap((tag) =>
      tag.attributes
        .filter(
          (attribute) =>
            isBindingAttribute(attribute.name) &&
            !CSS_BINDINGS.has(attribute.name) &&
            attribute.value.length > 0,
        )
        .map((attribute) => {
          const { target, targetMember } = resolveBindingTarget(
            context,
            viewModelName,
            attribute.value,
          )
          return {
            tag: tag.tagName,
            caption: attribute.name === 'if' ? '' : getCaption(source, tag, attribute.value),
            attribute: attribute.name,
            path: attribute.value,
            target,
            targetMember,
            arrow: getBindingArrow(attribute.name, target !== viewModelName),
          }
        }),
    )
    .sort(
      (left, right) =>
        compareStrings(left.attribute, right.attribute) || compareStrings(left.path, right.path),
    )
}

function collectMembers(
  context: ViewModelProgramContext,
  className: string,
  viewModelName: string,
  bindings: DiagramBinding[],
): DiagramMember[] {
  const propertyTypes = collectViewModelPropertyTypes(context, className)
  const methodReturnTypes = collectMethodReturnTypes(context, className)
  const boundNames = bindings
    .flatMap((binding) => {
      if (binding.target === className) return [binding.targetMember]
      return className === viewModelName ? [binding.path.split('.')[0]] : []
    })
    .filter((name, index, names) => names.indexOf(name) === index)

  return boundNames
    .flatMap((name): DiagramMember[] => {
      const propertyType = propertyTypes.get(name)
      if (propertyType !== undefined) {
        return [
          {
            name,
            kind: 'property',
            typeName: describeType(propertyType, context.checker),
          },
        ]
      }
      const returnType = methodReturnTypes.get(name)
      return returnType === undefined ? [] : [{ name, kind: 'method', typeName: returnType }]
    })
    .sort(
      (left, right) =>
        (left.kind === right.kind ? 0 : left.kind === 'property' ? -1 : 1) ||
        compareStrings(left.name, right.name),
    )
}

/**
 * Builds a renderer-independent model of the bindings between a template and
 * its view model. Type information always stays in the model so every renderer
 * can decide whether to show it. A real `tsPath` lets relative imports and
 * compiler options resolve from the view model's project.
 */
export function buildComponentDiagram(
  templateSource: string,
  tsSource: string,
  tsPath: string = VIRTUAL_TS_PATH,
): ComponentDiagram {
  const tags = scanTemplate(templateSource)
  const viewModelName = getViewModelName(tags)
  if (viewModelName === undefined) {
    throw new Error('Pelela template has no root tag with a view-model attribute')
  }

  const context = createViewModelProgramContextFromProgram(
    createProgramForSource(tsSource, tsPath),
    tsPath,
  )
  const bindings = collectBindings(templateSource, tags, context, viewModelName)
  const domainClassNames = Array.from(
    new Set(
      bindings
        .filter((binding) => binding.target !== viewModelName)
        .map((binding) => binding.target),
    ),
  ).sort(compareStrings)

  return {
    viewModelName,
    bindings,
    viewModelMembers: collectMembers(context, viewModelName, viewModelName, bindings),
    domainClasses: domainClassNames.map((name) => ({
      name,
      members: collectMembers(context, name, viewModelName, bindings),
    })),
  }
}
