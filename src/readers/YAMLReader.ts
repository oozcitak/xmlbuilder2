import { XMLBuilder, ExpandObject } from "../interfaces"
import { ObjectReader } from "./ObjectReader"
import { BaseReader } from "./BaseReader"
import { load as loadYaml } from "js-yaml"

// Maximum number of nodes or characters allowed that an aliases may add on top of the original input
const MAX_ALIAS_NODES = 100_000
const MAX_ALIAS_TEXT = 10_000_000

/**
 * Parses XML nodes from a YAML string.
 */
export class YAMLReader extends BaseReader<string> {

  /**
   * Parses the given document representation.
   *
   * @param node - node receive parsed XML nodes
   * @param str - YAML string to parse
   */
  _parse(node: XMLBuilder, str: string): XMLBuilder {
    const result = loadYaml(str) as ExpandObject | undefined
    /* istanbul ignore next */
    if (result === undefined) {
      throw new Error("Unable to parse YAML document.")
    }

    // throws for check for aliases expansion
    checkAliasExpansion(result, str.length)

    return new ObjectReader(this._builderOptions).parse(node, result)
  }
}

/**
 * This prevents YAML documents from being used as a denial-of-service attack
 * vector. YAML aliases can still be used to create documents that are small in size.
 * Documents without aliases are not affected.
 *
 * Throws if either of the following is true:
 *  - aliases are cyclic
 *  - aliases expand to a document that is larger than the input by more than
 *    MAX_ALIAS_NODES nodes or MAX_ALIAS_TEXT characters
 *
 * @param root - parsed YAML document
 * @param inputLength - length of the YAML string
 */
function checkAliasExpansion(root: unknown, inputLength: number): void {
  const ancestors = new Set<object>()
  let nodeCount = 0
  let textLength = 0

  function visit(item: unknown): void {
    nodeCount++
    if (typeof item === "string") textLength += item.length
    if (nodeCount > inputLength + MAX_ALIAS_NODES || textLength > inputLength + MAX_ALIAS_TEXT) {
      throw new Error("YAML aliases expand to a document that is too large.")
    }
    if (item === null || typeof item !== "object") return

    if (ancestors.has(item)) {
      throw new Error("Cyclic YAML aliases are not supported.")
    }
    ancestors.add(item)
    for (const [key, child] of Object.entries(item)) {
      if (!Array.isArray(item)) textLength += key.length
      visit(child)
    }
    ancestors.delete(item)
  }

  visit(root)
}
