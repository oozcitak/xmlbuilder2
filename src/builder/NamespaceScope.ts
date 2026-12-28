import { Node, Attr } from "@oozcitak/dom/lib/dom/interfaces"
import { Guard } from "@oozcitak/dom/lib/util"
import { namespace as infraNamespace } from "@oozcitak/infra"

// shared by elements without declarations
const noPrefixes: (string | null)[] = []

/**
 * Tracks the namespaces declared by the open elements while an XML string is
 * parsed. Gives the same results as `node.lookupNamespaceURI`, which visits all
 * ancestors and makes parsing nested elements take quadratic time.
 */
export class NamespaceScope {
  private _base: Node
  private _open: Node[] = []
  private _openSet = new Set<Node>()
  private _declared: (string | null)[][] = []
  private _bindings = new Map<string | null, (string | null)[]>()
  private _valid = true

  /**
   * Initializes a new instance of `NamespaceScope`.
   *
   * @param base - the node which receives parsed nodes
   */
  constructor(base: Node) {
    this._base = base
  }

  /**
   * Returns the namespace bound to the given prefix.
   *
   * @param node - the innermost open node or one of its children
   * @param prefix - namespace prefix
   */
  lookup(node: Node, prefix: string | null): string | null {
    const top = this._top
    if (!this._valid || prefix === "xml" || prefix === "xmlns" || (node !== top && node.parentNode !== top)) {
      return node.lookupNamespaceURI(prefix)
    }

    if (node !== top && Guard.isElementNode(node)) {
      if (node._namespace !== null && node._namespacePrefix === prefix) return node._namespace
      for (let i = 0; i < node._attributeList.length; i++) {
        const attr = node._attributeList[i]
        if (this._declaredPrefix(attr) === prefix) return attr._value || null
      }
    }

    const stack = this._bindings.get(prefix)
    if (stack !== undefined && stack.length !== 0) return stack[stack.length - 1]
    // all ancestors of an open node are already in scope if parsing into a document
    return this._open.length !== 0 && Guard.isDocumentNode(this._base) ? null : this._base.lookupNamespaceURI(prefix)
  }

  /**
   * Adds the namespaces declared by an element whose child nodes are to be parsed.
   *
   * @param element - an element node with all its attributes
   */
  open(element: Node): void {
    if (element.parentNode !== this._top || !Guard.isElementNode(element)) {
      // a custom parser moved to another node
      this._valid = false
      return
    }
    if (!this._valid) return

    let declared = noPrefixes
    const bind = (prefix: string | null, namespace: string | null): void => {
      let stack = this._bindings.get(prefix)
      if (stack === undefined) this._bindings.set(prefix, stack = [])
      stack.push(namespace)
      if (declared === noPrefixes) declared = []
      declared.push(prefix)
    }

    // the namespace of the element has precedence over its declarations
    const hasNamespace = element._namespace !== null
    if (hasNamespace && this._bindings.get(element._namespacePrefix)?.at(-1) !== element._namespace) {
      bind(element._namespacePrefix, element._namespace)
    }
    for (let i = 0; i < element._attributeList.length; i++) {
      const attr = element._attributeList[i]
      const prefix = this._declaredPrefix(attr)
      if (prefix !== undefined && !(hasNamespace && prefix === element._namespacePrefix)) {
        bind(prefix, attr._value || null)
      }
    }
    this._open.push(element)
    this._openSet.add(element)
    this._declared.push(declared)
  }

  /**
   * Removes the namespaces declared by an element.
   *
   * @param element - the element node to close
   */
  close(element: Node): void {
    if (element !== this._top || this._open.length === 0) {
      // a custom parser moved to another node
      this._valid = false
    }
    if (!this._valid) return

    this._open.pop()
    this._openSet.delete(element)
    for (const prefix of this._declared.pop()!) this._bindings.get(prefix)!.pop()
  }

  /**
   * Falls back to `node.lookupNamespaceURI` if a custom parser changes the
   * namespace declarations of an element which is already open.
   *
   * @param element - the element node whose attributes changed
   */
  changed(element: Node): void {
    if (this._openSet.has(element)) this._valid = false
  }

  /**
   * Returns the innermost open node.
   */
  private get _top(): Node {
    return this._open.length === 0 ? this._base : this._open[this._open.length - 1]
  }

  /**
   * Returns the prefix declared by an attribute, `null` for the default
   * namespace or `undefined` if it is not a namespace declaration.
   */
  private _declaredPrefix(attr: Attr): string | null | undefined {
    if (attr._namespace !== infraNamespace.XMLNS) return undefined
    if (attr._namespacePrefix === "xmlns") return attr._localName
    return attr._namespacePrefix === null && attr._localName === "xmlns" ? null : undefined
  }
}
