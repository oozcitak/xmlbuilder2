import $$ from '../TestHelpers'

$$.suite('XMLReader', () => {

  $$.test('invalid version', () => {
    const xml = $$.t`
    <?xml version="1.1"?>
    <root/>
    `

    $$.throws(() => $$.create(xml))
  })

  $$.test('docType', () => {
    const xml = $$.t`
    <?xml version="1.0" encoding="UTF-8" standalone="yes"?>
    <!DOCTYPE root PUBLIC "pub" "sys">
    <root>
      <ele>simple element</ele>
      <person age="35"><name>John</name><?pi val?><?pi?><!--Good guy--><![CDATA[well formed!]]><address><city>Istanbul</city><street>End of long and winding road</street></address><contact><phone>555-1234</phone><phone>555-1235</phone></contact><id>42</id><details>classified</details></person>
    </root>
    `

    const result = $$.create(xml).end({ prettyPrint: true })
    $$.deepEqual(result, xml)
  })

  $$.test('returned node should be the top level node', () => {
    const baz = $$.create().ele('Qroot').ele($$.t`
      <Qfoo>
        <Qbar>foobar</Qbar>
      </Qfoo>
      <Qbaz/>
    `);

    $$.deepEqual(baz.toString(), '<Qbaz/>')
  })

  $$.test('deeply nested elements are parsed in linear time', () => {
    const depth = 20000
    for (const [root, tag] of [['r', 'a'], ['r', 'a q:b="1"'], ['r xmlns:q="ns"', 'a q:b="1"'], ['r', 'q:a']]) {
      const xml = `<${root}>` + `<${tag}>`.repeat(depth) + `</${tag.split(' ')[0]}>`.repeat(depth) + '</r>'
      const start = performance.now()
      let node: any = $$.create(xml).root().node
      // overflows the stack or takes many seconds if each element visits all its ancestors
      $$.deepEqual(performance.now() - start < 2000, true)
      let count = 0
      while ((node = node.firstChild)) count++
      $$.deepEqual(count, depth)
    }
  })

  $$.test('namespace declarations apply only within their element', () => {
    const root = $$.create(
      '<r xmlns="d1" xmlns:p="p1"><a xmlns="d2" xmlns:p="p2"><b p:x="1"/><p:b/><c xmlns=""><d/></c></a><b p:x="1"/><p:b/></r>').root().node as any
    const [a, b, pb] = root.childNodes
    const [ab, apb, c] = a.childNodes
    $$.deepEqual([root, a, ab, apb, c.firstChild, b, pb].map(n => n.namespaceURI), ['d1', 'd2', 'd2', 'p2', null, 'd1', 'p1'])
    $$.deepEqual([ab, b].map(n => n.attributes.item(0).namespaceURI), ['p2', 'p1'])
  })

  $$.test('local namespace redeclarations apply to preceding attributes', () => {
    const doc = $$.create('<root xmlns:p="http://parent.example"><child p:attr="1" xmlns:p="http://child.example"/></root>')
    const child = doc.first().first()
    const attr = (child.node as any).attributes.item(0)
    $$.deepEqual(attr.name, 'p:attr')
    $$.deepEqual(attr.namespaceURI, 'http://child.example')
    $$.deepEqual(child.toString(), '<child p:attr="1" xmlns:p="http://child.example"/>')

    const unbound = $$.create('<root xmlns:p="http://parent.example"><child p:attr="1" xmlns:p=""/></root>')
    const unboundAttr = (unbound.first().first().node as any).attributes.item(0)
    $$.deepEqual(unboundAttr.name, 'p:attr')
    $$.deepEqual(unboundAttr.namespaceURI, null)

    const mixed = $$.create('<root xmlns:p="p1" xmlns:q="q1"><child p:a="1" q:b="2" xmlns:p="p2"/></root>')
    const mixedAttrs = (mixed.first().first().node as any).attributes
    $$.deepEqual(mixedAttrs.item(0).namespaceURI, 'p2')
    $$.deepEqual(mixedAttrs.item(1).namespaceURI, 'q1')
  })

  $$.test('parsed elements inherit namespaces of the parent node', () => {
    const parent = $$.create().ele('d1', 'r').att('xmlns:p', 'p1').ele('mid')
    parent.ele('<a><p:b/></a><c/>')
    const [a, c] = parent.node.childNodes as any
    $$.deepEqual([a, a.firstChild, c].map(n => n.namespaceURI), ['d1', 'p1', 'd1'])
  })

  $$.test('brackets inside the DocType internal subset', () => {
    for (const subset of ['<!ENTITY e "]><e>">', "<!ENTITY e ']><e>'>", '<!-- ]><e> -->', '<?pi ]><e> ?>']) {
      $$.deepEqual($$.create(`<!DOCTYPE r [${subset}]><r/>`).end({ headless: true }), '<!DOCTYPE r><r/>')
    }
  })

})
