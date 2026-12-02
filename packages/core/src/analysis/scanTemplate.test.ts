import { describe, expect, it } from 'vitest'
import { getViewModelName, scanTemplate } from './scanTemplate'

describe('scanTemplate', () => {
  it('scans double and single quoted attributes with their exact offsets', () => {
    const tags = scanTemplate(`<div class="foo" id='bar'>`)

    expect(tags).toEqual([
      {
        tagName: 'div',
        lineIndex: 0,
        attributes: [
          { name: 'class', value: 'foo', nameStart: 5, nameEnd: 10, valueStart: 12, valueEnd: 15 },
          { name: 'id', value: 'bar', nameStart: 17, nameEnd: 19, valueStart: 21, valueEnd: 24 },
        ],
      },
    ])
  })

  it('keeps the line of each attribute of a multi-line tag', () => {
    const tags = scanTemplate('<div\n  class="foo"\n  id="bar">')

    expect(tags).toEqual([
      {
        tagName: 'div',
        lineIndex: 0,
        attributes: [
          { name: 'class', value: 'foo', nameStart: 7, nameEnd: 12, valueStart: 14, valueEnd: 17 },
          { name: 'id', value: 'bar', nameStart: 21, nameEnd: 23, valueStart: 25, valueEnd: 28 },
        ],
      },
    ])
  })

  it('skips tags inside single-line and multi-line comments', () => {
    const tags = scanTemplate('<!-- <div class="foo"> -->\n<!--\n  <span id="bar">\n-->')

    expect(tags).toEqual([])
  })

  it('reports valueless attributes with null value offsets', () => {
    const tags = scanTemplate('<input disabled />')

    expect(tags).toEqual([
      {
        tagName: 'input',
        lineIndex: 0,
        attributes: [
          {
            name: 'disabled',
            value: '',
            nameStart: 7,
            nameEnd: 15,
            valueStart: null,
            valueEnd: null,
          },
        ],
      },
    ])
  })

  it('does not truncate an attribute value containing a greater-than sign', () => {
    const tags = scanTemplate('<div if="counter > 0" class="foo">')

    expect(tags[0].attributes.map(({ name, value }) => ({ name, value }))).toEqual([
      { name: 'if', value: 'counter > 0' },
      { name: 'class', value: 'foo' },
    ])
  })
})

describe('getViewModelName', () => {
  it('reads the view-model of a pelela root tag', () => {
    const tags = scanTemplate('<pelela view-model="base">\n  <span bind-text="title" />\n</pelela>')

    expect(getViewModelName(tags)).toBe('base')
  })

  it('reads the view-model of a component root tag regardless of case', () => {
    const tags = scanTemplate("<Component view-model='cart'></Component>")

    expect(getViewModelName(tags)).toBe('cart')
  })

  it('returns undefined when there is no root tag', () => {
    expect(getViewModelName(scanTemplate('<div view-model="base"></div>'))).toBeUndefined()
  })

  it('returns undefined when the root tag has no view-model attribute', () => {
    expect(getViewModelName(scanTemplate('<pelela></pelela>'))).toBeUndefined()
  })
})
