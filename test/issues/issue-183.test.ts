import $$ from '../TestHelpers'

$$.suite('Replicate issue #183 - detect self-closing tags', () => {
  $$.test('passes selfClosing to custom element parser', () => {
    const seen: [string, boolean | undefined][] = []
    $$.create({ parser: {
      element(parent, namespace, name, selfClosing) {
        seen.push([name, selfClosing])
        return namespace === undefined ? parent.ele(name) : parent.ele(namespace, name)
      }
    } }, '<r><a/><b></b><c attr="1" /></r>')
    $$.deepEqual(seen, [['r', false], ['a', true], ['b', false], ['c', true]])
  })

  $$.test('selfClosing is undefined for object input', () => {
    const seen: (boolean | undefined)[] = []
    $$.create({ parser: {
      element(parent, _namespace, name, selfClosing) { seen.push(selfClosing); return parent.ele(name) }
    } }, { r: { a: {} } })
    $$.deepEqual(seen, [undefined, undefined])
  })
})
