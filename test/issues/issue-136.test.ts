import $$ from "../TestHelpers"

$$.suite("#136 - Whitespace-only text nodes", () => {
  const xml = "<c>this <b>s</b> <i>h</i> w</c>"

  $$.test("whitespace-only text between elements is skipped by default", () => {
    $$.equal($$.create(xml).end(), '<?xml version="1.0"?><c>this <b>s</b><i>h</i> w</c>')
  })

  $$.test("skipWhitespaceOnlyText: false preserves whitespace between elements", () => {
    $$.equal($$.create({ skipWhitespaceOnlyText: false }, xml).end(),
      '<?xml version="1.0"?><c>this <b>s</b> <i>h</i> w</c>')
  })

  $$.test("skipWhitespaceOnlyText: false preserves whitespace-only elements in convert", () => {
    const obj = $$.convert({ skipWhitespaceOnlyText: false }, "<t> </t>", { format: "object" })
    $$.deepEqual(obj, { t: " " })
  })
})
