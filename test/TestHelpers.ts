import { suite, test } from "node:test"
import { equal, notEqual, deepEqual, notDeepEqual, throws, doesNotThrow, fail } from "node:assert"
import dedent from "dedent"
import { XMLSerializer } from "@oozcitak/dom/lib/serializer"
import { Node } from "@oozcitak/dom/lib/dom/interfaces"
import { isObject, isArray, isMap, forEachObject, objectLength, forEachArray } from "@oozcitak/util"
import { builder, create, fragment, convert, createCB, fragmentCB } from "../lib"
import { XMLBuilderCB, XMLBuilderCBOptions, XMLBuilderCBCreateOptions } from "../src/interfaces"

export default class TestHelpers {
  static suite = suite
  static test = test

  static equal = equal
  static notEqual = notEqual
  static deepEqual = deepEqual
  static notDeepEqual = notDeepEqual
  static throws = throws
  static doesNotThrow = doesNotThrow

  static builder = builder
  static create = create
  static fragment = fragment
  static convert = convert

  static serialize(node: Node) {
    const s = new XMLSerializer()
    return s.serializeToString(node)
  }

  static createCB(options?: XMLBuilderCBCreateOptions) {
    const promise = new Promise((resolve, reject) => {
      let result = ''
      options = options || {}
      options.data = options.data || (function (this: any, chunk: string) {
        result += chunk
      })
      options.end = options.end || (() => resolve(result))
      options.error = options.error || (function (this: any, err: Error) {
        reject(err)
      })
    })
    const str = createCB(options as XMLBuilderCBOptions) as any
    str.promise = promise
    return str
  }

  static fragmentCB(options?: XMLBuilderCBCreateOptions) {
    const promise = new Promise((resolve, reject) => {
      let result = ''
      options = options || {}
      options.data = options.data || (function (this: any, chunk: string) {
        result += chunk
      })
      options.end = options.end || (() => resolve(result))
      options.error = options.error || (function (this: any, err: Error) {
        reject(err)
      })
    })
    const str = fragmentCB(options as XMLBuilderCBOptions) as any
    str.promise = promise
    return str
  }

  static async expectCBResult(str: XMLBuilderCB, result: string) {
    const promise = (str as any).promise
    const actualResult = await promise
    deepEqual(actualResult, result)
  }

  static async getCBResult(str: XMLBuilderCB) {
    const promise = (str as any).promise
    return await promise
  }

  static async expectCBError(str: XMLBuilderCB, testFunc: () => any) {
    // listen for the error event itself, the promise can not report an error
    // emitted after the stream ended and never settles if nothing is emitted
    const errors: unknown[] = []
    str.on("error", err => errors.push(err))
    ;(str as any).promise.catch(() => undefined)
    try {
      testFunc()
    } catch (err) {
      errors.push(err)
    }
    // let an error emitted later in this event loop turn arrive
    await new Promise(resolve => setImmediate(resolve))
    if (!errors.some(err => err instanceof Error)) fail("Expected an error, but none was emitted.")
  }

  private static indent(indentLevel: number) {
    return '  '.repeat(indentLevel)
  }
  private static isLeafNode(obj: any) {
    return this.descendantCount(obj) <= 1
  }
  private static descendantCount(obj: any, count?: number) {
    count = count || 0
    if (isArray(obj)) {
      for (const val of obj) {
        count += this.descendantCount(val, count)
      }
    } else if (isMap(obj)) {
      for (const val of obj.values()) {
        count += this.descendantCount(val, count)
      }
    } else if (isObject(obj)) {
      for (const key of Object.keys(obj)) {
        const val = obj[key]
        count += this.descendantCount(val, count)
      }
    } else {
      count++
    }
    return count
  }

  static printMap(map: any, level: number = 0) {

    let r = ''
    const leaf = TestHelpers.isLeafNode(map)

    if (isArray(map)) {
      r += '['
      const len = map.length
      let i = 0
      forEachArray(map, val => {
        r += (leaf ? ' ' : '\n' + TestHelpers.indent(level + 1)) + TestHelpers.printMap(val, level + 1)
        if (i < len - 1) { r += ',' }
        i++
      })
      r += (leaf ? ' ' : '\n' + TestHelpers.indent(level)) + ']'
    } else if (isMap(map) || isObject(map)) {
      r += isMap(map) ? 'M{' : '{'
      const len = objectLength(map)
      let i = 0
      forEachObject(map, (key, val) => {
        r += (leaf ? ' ' : '\n' + TestHelpers.indent(level + 1)) + key + ': ' + TestHelpers.printMap(val, level + 1)
        if (i < len - 1) { r += ',' }
        i++
      })
      r += (leaf ? ' ' : '\n' + TestHelpers.indent(level)) + '}'
    } else {
      r += map
    }
    return r
  }

  /**
   * De-indents template literals.
   */
  static t = dedent

  /**
   * Returns a string representation of the XML tree rooted at `node`.
   *
   * @param node - a DOM node
   * @param level - indentation level
   */
  static printTree(node: any, level?: number | undefined) {
    const removeLastNewline = (level === undefined)
    level = level || 0
    const indent = '  '.repeat(level)
    let str = ''
    switch (node.nodeType) {
      case 1: // Element
        str = `${indent}${node.tagName}`
        if (node.namespaceURI) {
          str += ` (ns:${node.namespaceURI})`
        }
        for (const attr of node.attributes) {
          str += ` ${attr.name}="${attr.value}"`
          if (attr.namespaceURI) {
            str += ` (ns:${attr.namespaceURI})`
          }
        }
        str += `\n`
        break
      case 3: // Text
        str = `${indent}# ${node.data}\n`
        break
      case 4: // CData
        str = `${indent}$ ${node.data}\n`
        break
      case 7: // ProcessingInstruction
        if (node.data) {
          str = `${indent}? ${node.target} ${node.data}\n`
        } else {
          str = `${indent}? ${node.target}\n`
        }
        break
      case 8: // Comment
        str = `${indent}! ${node.data}\n`
        break
      case 9: // Document
      case 11: // DocumentFragment
        level = -1
        break
      case 10: // DocumentType
        str = `${indent}!DOCTYPE ${node.name}`
        if (node.publicId && node.systemId)
          str += ` PUBLIC ${node.publicId} ${node.systemId}`
        else if (node.publicId)
          str += ` PUBLIC ${node.publicId}`
        else if (node.systemId)
          str += ` SYSTEM ${node.systemId}`
        str += `\n`
        break
      default:
        throw new Error('Unknown node type')
    }
    for (const child of node.childNodes) {
      str += TestHelpers.printTree(child, level + 1)
    }

    // remove last newline
    if (removeLastNewline)
      str = str.slice(0, -1)

    return str
  }
}
