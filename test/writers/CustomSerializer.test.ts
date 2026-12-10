import $$ from '../TestHelpers'

$$.suite('custom serializer', () => {

  const xml = '<root a="1" b="2"><!-- c --><![CDATA[d]]><?pi e?>t &amp; u</root>'

  $$.test('transform node values', () => {
    const doc = $$.create(xml)
    $$.deepEqual(doc.end({
      headless: true,
      serializer: {
        text: (data) => data.toUpperCase(),
        comment: (data) => data.toUpperCase(),
        cdata: (data) => data.toUpperCase(),
        instruction: (target, data) => target + data,
        attribute: (name, value) => name + value
      }
    }), '<root a="a1" b="b2"><!-- C --><![CDATA[D]]><?pi pie?>T &amp; U</root>')
  })

  $$.test('skip nodes', () => {
    const doc = $$.create(xml)
    $$.deepEqual(doc.end({
      headless: true,
      serializer: {
        text: () => undefined,
        comment: () => undefined,
        cdata: () => undefined,
        instruction: () => undefined,
        attribute: (name, value) => name === 'a' ? undefined : value
      }
    }), '<root b="2"></root>')
  })

  $$.test('namespaced attributes and well-formed', () => {
    const doc = $$.create('<root xmlns="ns" xmlns:x="nsx" x:a="1">t</root>')
    $$.deepEqual(doc.end({
      headless: true,
      wellFormed: true,
      serializer: {
        attribute: (name, value) => name === 'x:a' ? value + '!' : value,
        text: (data) => data + '<'
      }
    }), '<root xmlns="ns" xmlns:x="nsx" x:a="1!">t&lt;</root>')
  })

  $$.test('rename and skip elements', () => {
    const doc = $$.create('<root xmlns:x="nsx"><a>1</a><x:b>2</x:b><c><d/></c></root>')
    const serializer = { element: (name: string) => name === 'c' ? undefined : name === 'x:b' ? 'x:bb' : name.toUpperCase() }
    $$.deepEqual(doc.end({ headless: true, serializer }), '<ROOT xmlns:x="nsx"><A>1</A><x:bb>2</x:bb></ROOT>')
    $$.deepEqual(doc.end({ format: 'object', serializer }), { ROOT: { '@xmlns:x': 'nsx', A: '1', 'x:bb': '2' } })
  })

  $$.test('rename elements without namespaces', () => {
    const doc = $$.create('<r><a/></r>')
    $$.deepEqual(doc.end({ headless: true, wellFormed: true, serializer: { element: (name) => 'z' + name } }), '<zr><za/></zr>')
  })

  $$.test('invalid element name with well-formed', () => {
    const doc = $$.create('<root xmlns="ns"/>')
    $$.throws(() => doc.end({ wellFormed: true, serializer: { element: () => '1x' } }))
    $$.throws(() => $$.create('<r/>').end({ wellFormed: true, serializer: { element: () => '1x' } }))
  })

  $$.test('applies to object writers', () => {
    const doc = $$.create('<root a="1"><!-- c -->t</root>')
    const serializer = { comment: () => undefined, attribute: () => '2' }
    $$.deepEqual(doc.end({ format: 'object', serializer }), { root: { '@a': '2', '#': 't' } })
    $$.deepEqual(doc.end({ format: 'json', serializer }), '{"root":{"@a":"2","#":"t"}}')
  })

})
