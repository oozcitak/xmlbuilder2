/* Matches strings that are empty or contain only XML whitespace characters (space, tab, line feed and carriage return).
 * Other Unicode spaces, such as the non-breaking space, are text.
 */
export const whitespaceOnlyRegex = /^[ \t\n\r]*$/

/* Matches strings that start with a YAML document marker, optionally preceded by white space, comments and directives.
 * Each line can only match in one way, otherwise matching takes exponential time.
 */
export const yamlDocumentRegex = /^\s*(?:[#%].*[\n\r\u2028\u2029]\s*)*(?:[#%].*)?---/

export const nonEntityAmpersandRegex = /&(?![A-Za-z]+;|#\d+;)/g;
export const entityNumberRegex = /&#(?:x([a-fA-F0-9]+)|([0-9]+));/g;

/* Regex patterns for parsing XML
 * ------------------------------
 * For the value of text and attribute nodes; all five predefined entitites, numeric character references (`&#nnnn;`)
 * and hexadecimal numeric character references (`&#xhhhh;`) are decoded (note that the `x` must be lowercase).
 * The two examples given below for the Yen character applies to all numeric character references.
 * The five predefined entities are `&amp;`, `&lt;`, `&gt;` ,`&apos;` and `&quot;`.
 *
 * | Value    | Decoded Value |
 * |----------|---------------|
 * | `&amp;`  | `&`           |
 * | `&lt;`   | `<`           |
 * | `&gt;`   | `>`           |
 * | `&apos;` | `'`           |
 * | `&quot;` | `"`           |
 * | `&#9;`   | `\t`          |
 * | `&#10;`  | `\n`          |
 * | `&#xA;`  | `\n`          |
 * | `&#13;`  | `\r`          |
 * | `&#xD;`  | `\r`          |
 * | `&#165;` | `¥` (e.g.)    |
 * | `&#xA5;` | `¥` (e.g.)    |
 */
export const decodeValueRegex = /&(amp|lt|gt|apos|quot);/g
export const decodeValueLookup : { [key: string]: string } = {
  "amp": "&",
  "lt": "<",
  "gt": ">",
  "apos": "'",
  "quot": '"',
}
export const decodeNumberedEntityRegex = /&#(?:x([a-fA-F0-9]+)|([0-9]+));/g;

/* Regex patterns for serializing XML
 * ----------------------------------
 * For the value of text nodes; `&`, `<` and `>` are encoded into predefined entitites and `\r` is encoded into a numeric
 * character reference (a literal CR would be normalized to LF when parsed), other characters are left as-is.
 *
 * | Value | Encoded Value |
 * |-------|---------------|
 * | `&`   | `&amp;`       |
 * | `<`   | `&lt;`        |
 * | `>`   | `&gt;`        |
 * | `\r`  | `&#13;`       |
 *
 * & is handled by the nonEntityAmpersandRegex above.
 */
export const encodeTextValueRegex = /<|>|\r/g
export const encodeTextValueLookup: { [key: string]: string } = {
  "<": "&lt;",
  ">": "&gt;",
  "\r": "&#13;",
}

/* For the value of attribute nodes, `&`, `<`, `>` and `"` are encoded (apostrophe is not encoded since attribute values
 * are always serialized with double quotes). In additition, `\t`, `\n`and `\r` are also encoded into numeric character
 * references.
 *
 * | Value | Encoded Value |
 * |-------|---------------|
 * | `&`   | `&amp;`       |
 * | `<`   | `&lt;`        |
 * | `>`   | `&gt;`        |
 * | `"`   | `&quot;`      |
 * | `\t`  | `&#9;`        |
 * | `\n`  | `&#10;`       |
 * | `\r`  | `&#13;`       |
 *
 * & is handled by the nonEntityAmpersandRegex above.
 */
export const encodeAttributeValueRegex = /<|>|"|\t|\n|\r/g
export const encodeAttributeValueLookup: { [key: string]: string } = {
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "\t": "&#9;",
  "\n": "&#10;",
  "\r": "&#13;",
}
