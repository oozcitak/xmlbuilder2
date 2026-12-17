import $$ from '../TestHelpers'

$$.suite('Replicate issue', () => {
  // https://github.com/oozcitak/xmlbuilder2/issues/287
  $$.test('#287 - Text and attribute values stay escaped in object writer outputs', () => {
    const doc = $$.create('<root a="1 &amp; &lt;2&gt; &quot;q&quot;">x &amp; &lt;y&gt;</root>')
    const obj = { root: { '@a': '1 & <2> "q"', '#': 'x & <y>' } }
    $$.deepEqual(doc.end({ format: 'object' }), obj)
    $$.deepEqual(JSON.parse(doc.end({ format: 'json' })), obj)
    $$.deepEqual(doc.end({ format: 'yaml' }), $$.t`
      ---
      "root":
        "@a": "1 & <2> \"q\""
        "#": "x & <y>"
      `)
    const map = doc.end({ format: 'map' }).get('root')
    $$.deepEqual([map.get('@a'), map.get('#')], ['1 & <2> "q"', 'x & <y>'])
    // XML output is still escaped
    $$.deepEqual(doc.end({ headless: true }), '<root a="1 &amp; &lt;2&gt; &quot;q&quot;">x &amp; &lt;y&gt;</root>')
  })

  $$.test('#287 - callback builder', async () => {
    const jsonStream = $$.createCB({ format: 'json' })
    jsonStream.ele('root').att('a', '1 & <2>').txt('x & <y>').up().end()
    $$.deepEqual(JSON.parse(await $$.getCBResult(jsonStream)), { root: { '#': [{ '@a': '1 & <2>' }, { '#': 'x & <y>' }] } })

    const yamlStream = $$.createCB({ format: 'yaml' })
    yamlStream.ele('root').att('a', '1 & <2>').txt('x & <y>').up().end()
    await $$.expectCBResult(yamlStream, $$.t`
      ---
      "root":
        "#":
        - "@a": "1 & <2>"
        - "#": "x & <y>"
      `)
  })
})
