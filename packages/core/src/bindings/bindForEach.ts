import {
  extractElementSnippet,
  filterOwnElements,
  findAllElements,
  IDENTIFIER_PATTERN,
  isPropertyOrNestedPath,
  isValidIdentifier,
} from '../commons/helpers'
import { isUnsafeKey } from '../commons/sanitization'
import {
  InvalidBindingSyntaxError,
  InvalidDOMStructureError,
  InvalidPropertyTypeError,
} from '../errors/index'
import { getComponentByTag } from '../registry/componentRegistry'
import { assertValidBindingAttribute } from '../validation/assertValidBindingAttribute'
import { assertViewModelProperty } from '../validation/assertViewModelProperty'
import { isBindingAttribute } from '../validation/bindingAttributeUtils'
import { renderAltBindings, setupAltBindings } from './bindAlt'
import { renderClassBindings, setupClassBindings } from './bindClass'
import { setupClickBindings } from './bindClick'
import { renderComponentBindings, setupComponentBindings } from './bindComponent'
import { renderContentBindings, setupContentBindings } from './bindContent'
import { renderEnabledBindings, setupEnabledBindings } from './bindEnabled'
import { setupEnterBindings } from './bindEnter'
import { renderIfBindings, setupIfBindings } from './bindIf'
import { createBindingsCollection } from './bindingsCollection'
import { renderSrcBindings, setupSrcBindings } from './bindSrc'
import { renderStyleBindings, setupStyleBindings } from './bindStyle'
import { renderValueBindings, setupValueBindings } from './bindValue'
import { registerForEachScope } from './forEachScope'
import { getNestedProperty } from './nestedProperties'
import { setOptionValue } from './optionValues'
import type { BindingLists, ForEachBinding, NotifyParent, ViewModel } from './types'

function parseForEachExpression(
  expression: string,
): { itemName: string; collectionName: string } | null {
  const identifier = IDENTIFIER_PATTERN.source.replace(/^\^|\$$/g, '')
  const match = expression
    .trim()
    .match(new RegExp(`^(${identifier})\\s+of\\s+(${identifier}(\\.${identifier})*)$`))
  if (!match) return null
  return { itemName: match[1], collectionName: match[2] }
}

type ExtendedViewModelOptions<T extends object> = {
  parentViewModel: ViewModel<T>
  itemName: string
  itemRef: { current: unknown }
  indexName: string | null
  indexRef: { current: number }
}

export function createExtendedViewModel<T extends object>({
  parentViewModel,
  itemName,
  itemRef,
  indexName,
  indexRef,
}: ExtendedViewModelOptions<T>): ViewModel {
  const scope = new Proxy(
    {},
    {
      has(_target, prop) {
        if (prop === indexName) return true
        if (isPropertyOrNestedPath(prop, itemName)) return true
        return prop in parentViewModel
      },
      getOwnPropertyDescriptor(_target, prop) {
        if (prop === indexName || isPropertyOrNestedPath(prop, itemName)) {
          return { configurable: true, enumerable: true, value: undefined } // value isn't strictly needed for hasOwn, but we provide a valid descriptor
        }
        return Object.getOwnPropertyDescriptor(parentViewModel, prop)
      },
      get(_target, prop) {
        if (prop === indexName) return indexRef.current
        if (prop === itemName) return itemRef.current
        if (isPropertyOrNestedPath(prop, itemName)) {
          const itemProp = (prop as string).substring(itemName.length + 1)
          return getNestedProperty(itemRef.current, itemProp)
        }
        return parentViewModel[prop as string]
      },
      set(_target, prop, value) {
        // Both index and item variables are read-only within the for-each scope
        if (prop === indexName || isPropertyOrNestedPath(prop, itemName)) return true
        ;(parentViewModel as Record<string, unknown>)[prop as string] = value
        return true
      },
    },
  ) as ViewModel

  registerForEachScope(scope, { parentViewModel, itemName, indexName, itemRef, indexRef })

  return scope
}

function setupBindingsForElement<T extends object>(
  element: HTMLElement,
  viewModel: ViewModel<T>,
  notifyParent?: NotifyParent,
): { render: (changedPath?: string) => void; destroy: () => void } {
  for (const attr of element.attributes) {
    assertValidBindingAttribute(attr.name, element)
  }
  const componentBindings = setupComponentBindings(element, viewModel, notifyParent)
  const lists: BindingLists = {
    valueBindings: setupValueBindings(element, viewModel),
    contentBindings: setupContentBindings(element, viewModel),
    srcBindings: setupSrcBindings(element, viewModel),
    altBindings: setupAltBindings(element, viewModel),
    enabledBindings: setupEnabledBindings(element, viewModel),
    ifBindings: setupIfBindings(element, viewModel),
    classBindings: setupClassBindings(element, viewModel),
    styleBindings: setupStyleBindings(element, viewModel),
    forEachBindings: [],
    componentBindings,
  }
  const removeClickListeners = setupClickBindings(element, viewModel)
  const removeEnterListeners = setupEnterBindings(element, viewModel)
  const bindings = createBindingsCollection(lists, [removeClickListeners, removeEnterListeners])

  return {
    render: (changedPath?: string) => {
      renderValueBindings(lists.valueBindings, viewModel)
      renderContentBindings(lists.contentBindings, viewModel)
      renderSrcBindings(lists.srcBindings, viewModel)
      renderAltBindings(lists.altBindings, viewModel)
      renderEnabledBindings(lists.enabledBindings, viewModel)
      renderIfBindings(lists.ifBindings, viewModel)
      renderClassBindings(lists.classBindings, viewModel)
      renderStyleBindings(lists.styleBindings, viewModel)
      renderComponentBindings(lists.componentBindings, viewModel, changedPath)
    },
    destroy: () => bindings.removeListeners(),
  }
}

/**
 * Attributes whose values read from the view model on every render. Event
 * handlers resolve when the event fires, the loop definition is not a value,
 * and two-way bindings reject methods, so none of them can carry a for-each
 * method call.
 */
const NON_METHOD_BINDING_ATTRIBUTES = ['click', 'enter', 'for-each', 'index', 'bind-value']

function isMethodBindingAttribute(attrName: string): boolean {
  return isBindingAttribute(attrName) && !NON_METHOD_BINDING_ATTRIBUTES.includes(attrName)
}

function isBareMethodReference<T extends object>(
  viewModel: ViewModel<T>,
  value: string,
  itemName: string,
  indexName: string | null,
): boolean {
  if (!isValidIdentifier(value) || isUnsafeKey(value)) return false
  if (isPropertyOrNestedPath(value, itemName)) return false
  if (indexName !== null && isPropertyOrNestedPath(value, indexName)) return false
  return typeof (viewModel as ViewModel)[value] === 'function'
}

/**
 * Why this exists:
 * A for-each template holding method bindings must re-render like a getter:
 * the method can read any view model state besides its scope argument, so no
 * declared dependency covers it. The scan only hints reactivity; per-element
 * setup still validates each binding authoritatively.
 */
function templateContainsMethodBinding<T extends object>(
  template: HTMLElement,
  viewModel: ViewModel<T>,
  itemName: string,
  indexName: string | null,
): boolean {
  const templateElements = [template, ...Array.from(template.querySelectorAll<HTMLElement>('*'))]
  return templateElements
    .flatMap((element) => Array.from(element.attributes))
    .filter((attr) => isMethodBindingAttribute(attr.name))
    .map((attr) => attr.value)
    .some((value) => isBareMethodReference(viewModel, value, itemName, indexName))
}

/**
 * True when the element's own `if` names a view model property (not the loop item or index)
 * whose value is currently falsy. The `if` then guards the collection, which may not exist yet
 * (e.g. `if="producto" for-each="image of producto.imagenes"` while `producto` loads
 * asynchronously), so the collection type is checked again on each render instead of failing.
 */
function isHiddenByOwnIf<T extends object>(
  element: HTMLElement,
  viewModel: ViewModel<T>,
  itemName: string,
  indexName: string | null,
): boolean {
  const condition = element.getAttribute('if')?.trim()
  if (!condition) return false
  const firstSegment = condition.split('.')[0]
  if (firstSegment === itemName || firstSegment === indexName || !(firstSegment in viewModel)) {
    return false
  }
  const value = condition.includes('.')
    ? getNestedProperty(viewModel, condition)
    : viewModel[condition as keyof typeof viewModel]
  return !value
}

export function setupSingleForEachBinding<T extends object>(
  element: HTMLElement,
  viewModel: ViewModel<T>,
  notifyParent?: NotifyParent,
): ForEachBinding | null {
  const expression = element.getAttribute('for-each')
  if (!expression?.trim()) return null
  const parsed = parseForEachExpression(expression)
  if (!parsed) throw new InvalidBindingSyntaxError('for-each', expression, 'item of collection')
  const { itemName, collectionName } = parsed
  const rawIndexName = element.getAttribute('index')
  const indexName = rawIndexName?.trim() ? rawIndexName.trim() : null
  if (indexName && !isValidIdentifier(indexName)) {
    throw new InvalidBindingSyntaxError('index', rawIndexName ?? '', 'valid identifier')
  }
  const collectionFirstSegment = collectionName.split('.')[0]
  assertViewModelProperty(viewModel, collectionFirstSegment, 'for-each', element)
  const collection = collectionName.includes('.')
    ? getNestedProperty(viewModel, collectionName)
    : viewModel[collectionName]
  if (!Array.isArray(collection) && !isHiddenByOwnIf(element, viewModel, itemName, indexName)) {
    throw new InvalidPropertyTypeError({
      propertyName: collectionName,
      bindingKind: 'for-each',
      expectedType: 'an array',
      viewModelName: viewModel.constructor?.name ?? 'Unknown',
      elementSnippet: extractElementSnippet(element),
    })
  }
  const template = element.cloneNode(true) as HTMLElement
  // Remove framework-specific attributes from the template so they don't appear
  // as raw HTML attributes on every cloned element rendered in the DOM.
  template.removeAttribute('for-each')
  if (rawIndexName !== null) template.removeAttribute('index')
  if (!element.parentNode)
    throw new InvalidDOMStructureError('for-each', 'element has no parent node')
  const placeholder = document.createComment(`for-each: ${itemName} of ${collectionName}`)
  element.parentNode.insertBefore(placeholder, element)
  const extraDependencies = extractExtraDependencies(element, itemName, collectionName, indexName)
  const hasMethodBindings = templateContainsMethodBinding(element, viewModel, itemName, indexName)
  element.remove()
  return {
    collectionName,
    itemName,
    indexName,
    notifyParent,
    template,
    placeholder,
    renderedElements: [],
    previousLength: 0,
    extraDependencies,
    hasMethodBindings,
  }
}

export function isCustomComponent(element: HTMLElement): boolean {
  const tagName = element.tagName.toLowerCase()
  return getComponentByTag(tagName) !== undefined
}

function isExternalDependency(
  propPath: string,
  itemName: string,
  collectionName: string,
  indexName: string | null,
): boolean {
  return (
    !isPropertyOrNestedPath(propPath, itemName) &&
    (indexName === null || !isPropertyOrNestedPath(propPath, indexName)) &&
    propPath !== collectionName
  )
}

function extractExtraDependencies(
  parentElement: HTMLElement,
  itemName: string,
  collectionName: string,
  indexName: string | null,
): string[] {
  const allElements = [
    parentElement,
    ...Array.from(parentElement.querySelectorAll<HTMLElement>('*')),
  ]
  const allAttributes = allElements.flatMap((element) => Array.from(element.attributes))

  return allAttributes
    .filter((attr) => {
      // Exclude loop definition attributes on the parent element itself
      const isParentLoopDefinition =
        attr.ownerElement === parentElement && (attr.name === 'for-each' || attr.name === 'index')
      if (isParentLoopDefinition) return false

      const isFrameworkBinding = isBindingAttribute(attr.name)
      const isKebabCaseProp = attr.name.includes('-') && !isFrameworkBinding
      const element = attr.ownerElement as HTMLElement
      return isFrameworkBinding || (isKebabCaseProp && isCustomComponent(element))
    })
    .map((attr) => attr.value)
    .filter(
      (propPath) => propPath && isExternalDependency(propPath, itemName, collectionName, indexName),
    )
    .map((propPath) => {
      const collectionFirstSegment = collectionName.split('.')[0]
      const propFirstSegment = propPath.split('.')[0]
      return propFirstSegment === collectionFirstSegment ? collectionFirstSegment : propPath
    })
}

export function setupForEachBindings<T extends object>(
  root: HTMLElement,
  viewModel: ViewModel<T>,
  notifyParent?: NotifyParent,
): ForEachBinding[] {
  const elements = findAllElements(root, '[for-each]')
  const ownElements = filterOwnElements(elements, root)
  return ownElements
    .map((element) => setupSingleForEachBinding(element, viewModel, notifyParent))
    .filter((binding): binding is ForEachBinding => binding !== null)
}

function setOptionElementValue(element: HTMLOptionElement, item: unknown, index: number): void {
  element.value = typeof item === 'object' && item !== null ? String(index) : String(item)
  setOptionValue(element, item)
}

function remapPathToParentNamespace(
  path: string,
  collectionName: string,
  index: number,
  itemName: string,
): string {
  if (path === itemName) return `${collectionName}.${index}`
  if (path.startsWith(`${itemName}.`))
    return `${collectionName}.${index}${path.substring(itemName.length)}`
  return path
}

function createNewElement<T extends object>(
  binding: ForEachBinding,
  viewModel: ViewModel<T>,
  item: unknown,
  index: number,
): void {
  const element = binding.template.cloneNode(true) as HTMLElement
  const itemRef = { current: item }
  const indexRef = { current: index }
  const extendedViewModel = createExtendedViewModel({
    parentViewModel: viewModel,
    itemName: binding.itemName,
    itemRef,
    indexName: binding.indexName,
    indexRef,
  })
  const notifyParentWithIndex =
    binding.notifyParent === undefined
      ? undefined
      : (path: string): void => {
          binding.notifyParent?.(
            remapPathToParentNamespace(
              path,
              binding.collectionName,
              indexRef.current,
              binding.itemName,
            ),
          )
        }
  const { render, destroy } = setupBindingsForElement(
    element,
    extendedViewModel,
    notifyParentWithIndex,
  )

  if (element.tagName === 'OPTION') {
    setOptionElementValue(element as HTMLOptionElement, item, index)
  }

  const lastElement =
    binding.renderedElements[binding.renderedElements.length - 1]?.element || binding.placeholder
  binding.renderedElements.push({
    element,
    viewModel: extendedViewModel,
    itemRef,
    indexRef,
    render,
    destroy,
  })
  if (lastElement.parentNode) {
    lastElement.parentNode.insertBefore(element, lastElement.nextSibling)
    render()
  }
}

function addNewElements<T extends object>(
  binding: ForEachBinding,
  viewModel: ViewModel<T>,
  collection: unknown[],
  previousLength: number,
): void {
  collection.slice(previousLength).forEach((item, sliceIndex) => {
    createNewElement(binding, viewModel, item, previousLength + sliceIndex)
  })
}

function removeExtraElements(binding: ForEachBinding, currentLength: number): void {
  binding.renderedElements.splice(currentLength).forEach(({ element, destroy }) => {
    destroy()
    element.remove()
  })
}

function isIndexScopedChangedPath(changedPath: string, collectionName: string): boolean {
  const collectionPrefix = `${collectionName}.`
  if (!changedPath.startsWith(collectionPrefix)) return false
  const firstSegment = changedPath.substring(collectionPrefix.length).split('.')[0]
  return /^\d+$/.test(firstSegment)
}

function isScopedToIndex(changedPath: string, collectionName: string, index: number): boolean {
  const itemSegment = `${collectionName}.${index}`
  return changedPath === itemSegment || changedPath.startsWith(`${itemSegment}.`)
}

function remapChangedPathForElement(
  changedPath: string | undefined,
  collectionName: string,
  index: number,
  itemName: string,
): string | undefined {
  if (changedPath === undefined || !isScopedToIndex(changedPath, collectionName, index)) {
    return changedPath
  }
  const itemSegment = `${collectionName}.${index}`
  if (changedPath === itemSegment) return itemName
  return `${itemName}${changedPath.substring(itemSegment.length)}`
}

function updateExistingElements(
  binding: ForEachBinding,
  collection: unknown[],
  changedPath?: string,
): void {
  binding.renderedElements.forEach((rendered, index) => {
    rendered.itemRef.current = collection[index]
    rendered.indexRef.current = index

    if (rendered.element.tagName === 'OPTION') {
      setOptionElementValue(rendered.element as HTMLOptionElement, collection[index], index)
    }

    const isUnrelatedIndexScopedChange =
      changedPath !== undefined &&
      isIndexScopedChangedPath(changedPath, binding.collectionName) &&
      !isScopedToIndex(changedPath, binding.collectionName, index)
    if (isUnrelatedIndexScopedChange) return

    const scopedPath = remapChangedPathForElement(
      changedPath,
      binding.collectionName,
      index,
      binding.itemName,
    )
    rendered.render(scopedPath)
  })
}

function renderSingleForEachBinding<T extends object>(
  binding: ForEachBinding,
  viewModel: ViewModel<T>,
  changedPath?: string,
): void {
  const collection = binding.collectionName.includes('.')
    ? getNestedProperty(viewModel, binding.collectionName)
    : viewModel[binding.collectionName]
  if (!Array.isArray(collection)) return
  const currentLength = collection.length
  const previousLength = binding.previousLength
  if (currentLength > previousLength) addNewElements(binding, viewModel, collection, previousLength)
  else if (currentLength < previousLength) removeExtraElements(binding, currentLength)
  updateExistingElements(binding, collection, changedPath)
  binding.previousLength = currentLength
}

export function renderForEachBindings<T extends object>(
  bindings: ForEachBinding[],
  viewModel: ViewModel<T>,
  changedPath?: string,
): void {
  bindings.forEach((binding) => {
    renderSingleForEachBinding(binding, viewModel, changedPath)
  })
}
