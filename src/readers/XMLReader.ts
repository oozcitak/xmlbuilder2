import { XMLStringLexer } from "@oozcitak/dom/lib/parser/XMLStringLexer"
import {
  TokenType, DeclarationToken, DocTypeToken, CDATAToken, CommentToken,
  TextToken, PIToken, ElementToken, XMLToken
} from "@oozcitak/dom/lib/parser/interfaces"
import { NodeType } from "@oozcitak/dom/lib/dom/interfaces"
import { namespace as infraNamespace } from "@oozcitak/infra"
import { namespace_extractQName } from "@oozcitak/dom/lib/algorithm"
import { XMLBuilder, XMLBuilderOptions, DocumentWithSettings } from "../interfaces"
import { BaseReader } from "./BaseReader"
import { NamespaceScope } from "../builder/NamespaceScope"
import { whitespaceOnlyRegex } from "../constants"

/**
 * Parses XML nodes from an XML document string.
 */
export class XMLReader extends BaseReader<string> {

  /**
   * Parses the given document representation.
   *
   * @param node - node receive parsed XML nodes
   * @param str - XML document string to parse
   */
  _parse(node: XMLBuilder, str: string): XMLBuilder {
    const lexer = new XMLStringLexer(str)
    const tokens: XMLToken[] = []
    for (let token = lexer.nextToken(); token.type !== TokenType.EOF; token = lexer.nextToken()) {
      tokens.push(token)
    }
    const skipped = this._builderOptions.skipWhitespaceOnlyText ? this._skippedWhitespace(tokens) : undefined

    // builder methods also use the scope while parsing
    const doc = (node.node.ownerDocument || node.node) as DocumentWithSettings
    const outerScope = doc._namespaceScope
    const scope = doc._namespaceScope = new NamespaceScope(node.node)
    try {
      return this._parseTokens(node, tokens, skipped, scope)
    } finally {
      doc._namespaceScope = outerScope
    }
  }

  /**
   * Creates nodes from the given tokens.
   *
   * @param node - node receive parsed XML nodes
   * @param tokens - all tokens of the document
   * @param skipped - marks the tokens to skip
   * @param scope - namespaces of open elements
   */
  private _parseTokens(node: XMLBuilder, tokens: XMLToken[], skipped: Uint8Array | undefined,
    scope: NamespaceScope): XMLBuilder {
    let lastChild = node
    let context = node

    for (let i = 0; i < tokens.length; i++) {
      if (skipped?.[i]) continue
      const token = tokens[i]
      switch (token.type) {
        case TokenType.Declaration:
          const declaration = <DeclarationToken>token
          const version = this.sanitize(declaration.version)
          if (version !== "1.0") {
            throw new Error("Invalid xml version: " + version)
          }
          const builderOptions: Partial<XMLBuilderOptions> = {
            version: version
          }
          if (declaration.encoding) {
            builderOptions.encoding = this.sanitize(declaration.encoding)
          }
          if (declaration.standalone) {
            builderOptions.standalone = (this.sanitize(declaration.standalone) === "yes")
          }
          context.set(builderOptions)
          break
        case TokenType.DocType:
          const doctype = <DocTypeToken>token
          context = this.docType(context, this.sanitize(doctype.name), this.sanitize(doctype.pubId), this.sanitize(doctype.sysId)) || context
          break
        case TokenType.CDATA:
          const cdata = <CDATAToken>token
          context = this.cdata(context, this.sanitize(cdata.data)) || context
          break
        case TokenType.Comment:
          const comment = <CommentToken>token
          context = this.comment(context, this.sanitize(comment.data)) || context
          break
        case TokenType.PI:
          const pi = <PIToken>token
          context = this.instruction(context, this.sanitize(pi.target), this.sanitize(pi.data)) || context
          break
        case TokenType.Text:
          if(context.node.nodeType === NodeType.Document) break
          const text = <TextToken>token
          context = this.text(context, this._decodeText(this.sanitize(text.data))) || context
          break
        case TokenType.Element:
          const element = <ElementToken>token
          const elementName = this.sanitize(element.name)

          // inherit namespace from parent
          const [prefix] = namespace_extractQName(elementName)
          let namespace = scope.lookup(context.node, prefix)

          // override namespace if there is a namespace declaration
          // attribute
          // also lookup namespace declaration attributes
          const nsDeclarations: { [key: string]: string } = Object.create(null)
          for (let [attName, attValue] of element.attributes) {
            attName = this.sanitize(attName)
            attValue = this.sanitize(attValue)
            if (attName === "xmlns") {
              if (prefix === null) {
                namespace = attValue
              }
            } else {
              const [attPrefix, attLocalName] = namespace_extractQName(attName)
              if (attPrefix === "xmlns") {
                if (attLocalName === prefix) {
                  namespace = attValue
                }
                nsDeclarations[attLocalName] = attValue
              }
            }
          }

          // the xml prefix is implicitly bound
          if (prefix === "xml") namespace = infraNamespace.XML

          // create the DOM element node
          const elementNode = this.element(context, namespace === null ? undefined : namespace, elementName, element.selfClosing)
          if (elementNode === undefined) break
          if (context.node === node.node) lastChild = elementNode

          // assign attributes
          for (let [attName, attValue] of element.attributes) {
            attName = this.sanitize(attName)
            attValue = this.sanitize(attValue)
            const [attPrefix, attLocalName] = namespace_extractQName(attName)
            let attNamespace: string | null = null
            if (attPrefix === "xmlns" || (attPrefix === null && attLocalName === "xmlns")) {
              // namespace declaration attribute
              attNamespace = infraNamespace.XMLNS
            } else if (attPrefix !== null) {
              // Default namespaces never apply to attributes, but a prefix
              // may be bound to the same URI as the default namespace.
              if (attPrefix === "xml") {
                // the xml prefix is implicitly bound
                attNamespace = infraNamespace.XML
              } else if (attPrefix in nsDeclarations) {
                attNamespace = nsDeclarations[attPrefix] || null
              } else {
                attNamespace = scope.lookup(elementNode.node, attPrefix)
              }
            }

            if (attNamespace !== null)
              this.attribute(elementNode, attNamespace, attName, this._decodeAttributeValue(attValue))
            else
              this.attribute(elementNode, undefined, attName, this._decodeAttributeValue(attValue))
          }

          if (!element.selfClosing) {
            context = elementNode
            scope.open(context.node)
          }
          break
        case TokenType.ClosingTag:
          /* istanbul ignore else */
          if (context.node.parentNode) {
            scope.close(context.node)
            context = context.up()
          }
          break
      }
    }

    return lastChild
  }

  /**
   * Returns whitespace-only text tokens to skip. Whitespace between the child
   * nodes of an element that also has other text is part of that text and is
   * kept; whitespace elsewhere is treated as indentation.
   *
   * @param tokens - all tokens of the document
   */
  private _skippedWhitespace(tokens: XMLToken[]): Uint8Array {
    const skipped = new Uint8Array(tokens.length)
    // indices of whitespace-only text tokens of each open element (allocated
    // on first use), or null once the element has other text
    const stack: (number[] | null | undefined)[] = []
    for (let i = 0; i < tokens.length; i++) {
      const token = tokens[i]
      const top = stack.length - 1
      if (token.type === TokenType.Element) {
        if (!(<ElementToken>token).selfClosing) stack.push(undefined)
      } else if (token.type === TokenType.ClosingTag) {
        stack.pop()?.forEach(j => skipped[j] = 1)
      } else if (token.type === TokenType.Text) {
        if (!whitespaceOnlyRegex.test((<TextToken>token).data)) {
          if (top >= 0) stack[top] = null
        } else if (top < 0 || tokens[i + 1]?.type === TokenType.ClosingTag ||
          (tokens[i - 1].type === TokenType.Element && !(<ElementToken>tokens[i - 1]).selfClosing)) {
          // outside the root, or first or last child
          skipped[i] = 1
        } else if (stack[top] === undefined) {
          stack[top] = [i]
        } else {
          stack[top]?.push(i)
        }
      }
    }
    // unclosed elements
    for (const ws of stack) ws?.forEach(j => skipped[j] = 1)
    return skipped
  }
}
