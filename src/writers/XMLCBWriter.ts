import { XMLBuilderCBOptions, XMLCBWriterOptions } from "../interfaces"
import { BaseCBWriter } from "./BaseCBWriter"
import { whitespaceOnlyRegex } from "../constants"

/**
 * Serializes XML nodes.
 */
export class XMLCBWriter extends BaseCBWriter<XMLCBWriterOptions> {

  private _lineLength = 0
  // level of the element whose content is being written as is, or -1
  private _mixedContentLevel = -1
  // whitespace-only text held back until the next node shows whether it is content or formatting
  private _pendingText = ""
  // whether the current element has had only text since its start tag
  private _textOnly = false

  /**
   * Initializes a new instance of `XMLCBWriter`.
   *
   * @param builderOptions - XML builder options
   */
  constructor(builderOptions: XMLBuilderCBOptions) {
    super(builderOptions)
  }

  /** @inheritdoc */
  frontMatter(): string {
    return ""
  }

  /** @inheritdoc */
  declaration(version: "1.0", encoding?: string, standalone?: boolean): string {
    let markup = this._beginLine() + "<?xml"
    markup += " version=\"" + version + "\""
    if (encoding !== undefined) {
      markup += " encoding=\"" + encoding + "\""
    }
    if (standalone !== undefined) {
      markup += " standalone=\"" + (standalone ? "yes" : "no") + "\""
    }
    markup += "?>"
    return markup
  }
  /** @inheritdoc */
  docType(name: string, publicId: string, systemId: string): string {
    let markup = this._beginLine()
    // a system literal may be delimited by either quote; use apostrophes
    // when the identifier itself contains a quotation mark
    const quote = systemId.indexOf('"') === -1 ? '"' : "'"
    if (publicId && systemId) {
      markup += "<!DOCTYPE " + name + " PUBLIC \"" + publicId + "\" " + quote + systemId + quote + ">"
    } else if (publicId) {
      markup += "<!DOCTYPE " + name + " PUBLIC \"" + publicId + "\">"
    } else if (systemId) {
      markup += "<!DOCTYPE " + name + " SYSTEM " + quote + systemId + quote + ">"
    } else {
      markup += "<!DOCTYPE " + name + ">"
    }
    return markup
  }
  /** @inheritdoc */
  comment(data: string): string {
    this._dropPendingText()
    return this._beginLine() + "<!--" + data + "-->"
  }
  /** @inheritdoc */
  text(data: string): string {
    if (this._writerOptions.prettyPrint && this._writerOptions.indentTextOnlyNodes) {
      return this._beginLine() + data
    }
    if (!whitespaceOnlyRegex.test(data)) {
      this._beginMixedContent()
    } else if (this._writerOptions.prettyPrint && this._mixedContentLevel === -1 && this.level > 0) {
      this._pendingText += data
      return ""
    }
    return this._takePendingText() + data
  }
  /** @inheritdoc */
  instruction(target: string, data: string): string {
    this._dropPendingText()
    if (data) {
      return this._beginLine() + "<?" + target + " " + data + "?>"
    } else {
      return this._beginLine() + "<?" + target + "?>"
    }
  }
  /** @inheritdoc */
  cdata(data: string): string {
    if (!this._writerOptions.indentTextOnlyNodes && data !== '') {
      this._beginMixedContent()
      return this._takePendingText() + "<![CDATA[" + data + "]]>"
    }
    this._pendingText = ""
    return this._beginLine() + "<![CDATA[" + data + "]]>"
  }
  /** @inheritdoc */
  openTagBegin(name: string): string {
    this._dropPendingText()
    this._lineLength += 1 + name.length
    return this._beginLine() + "<" + name
  }
  /** @inheritdoc */
  openTagEnd(name: string, selfClosing: boolean, voidElement: boolean): string {
    if (voidElement) {
      return " />"
    } else if (selfClosing) {
      if (this._writerOptions.allowEmptyTags) {
        return "></" + name + ">"
      } else if (this._writerOptions.spaceBeforeSlash) {
        return " />"
      } else {
        return "/>"
      }
    } else {
      this._textOnly = true
      return ">"
    }
  }
  /** @inheritdoc */
  closeTag(name: string, hasTextPayload?: boolean): string {
    // whitespace-only text is kept only when it is the whole content of the element
    const textOnly = this._textOnly
    const text = textOnly ? this._takePendingText() : ""
    this._dropPendingText()
    const ending = (hasTextPayload && textOnly && !this._writerOptions.indentTextOnlyNodes) ? '' : this._beginLine();
    if (this.level < this._mixedContentLevel) this._mixedContentLevel = -1
    return text + ending + "</" + name + ">";
  }
  /** @inheritdoc */
  attribute(name: string, value: string): string {
    let str = name + "=\"" + value + "\""

    if (this._writerOptions.prettyPrint && this._writerOptions.width > 0 &&
      this._lineLength + 1 + str.length > this._writerOptions.width) {
      str = this._beginLine() + this._indent(1) + str
      this._lineLength = str.length
      return str
    } else {
      this._lineLength += 1 + str.length
      return " " + str
    }
  }
  /** @inheritdoc */
  beginElement(name: string): void { }
  /** @inheritdoc */
  endElement(name: string): void { }

  /**
   * Stops indenting until the current element is closed.
   * Limitation: Child nodes already written before this call cannot be changed, since they are already streamed.
   */
  private _beginMixedContent(): void {
    if (this._writerOptions.prettyPrint && this._mixedContentLevel === -1 && this.level > 0) {
      this._mixedContentLevel = this.level
    }
  }

  /**
   * Returns and clears held back whitespace-only text.
   */
  private _takePendingText(): string {
    const text = this._pendingText
    this._pendingText = ""
    return text
  }

  /**
   * Discards held back whitespace-only text since a child node follows it.
   */
  private _dropPendingText(): void {
    this._pendingText = ""
    this._textOnly = false
  }

  /**
   * Produces characters to be prepended to a line of string in pretty-print
   * mode.
   */
  private _beginLine(): string {
    // whitespace added inside mixed content would change the text
    if (this._writerOptions.prettyPrint && this._mixedContentLevel === -1) {
      const str = (this.hasData ? this._writerOptions.newline : "") +
        this._indent(this._writerOptions.offset + this.level)
      this._lineLength = str.length
      return str
    } else {
      return ""
    }
  }

  /**
   * Produces an indentation string.
   *
   * @param level - depth of the tree
   */
  private _indent(level: number): string {
    if (level <= 0) {
      return ""
    } else {
      return this._writerOptions.indent.repeat(level)
    }
  }

}
