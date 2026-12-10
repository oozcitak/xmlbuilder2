import $$ from '../TestHelpers'

$$.suite('Ordered object output (#104)', () => {
  const interspersed = '<root><person age="35"/><ele>simple</ele><person age="30"/></root>'
  const grouped = '<root><person age="35"/><person age="30"/><ele>simple</ele></root>'
  const mixed = '<!--top--><root a="1">t1<!--c--><x/>t2<![CDATA[d]]><?pi v?></root>'
  const text = { '#': [{ '#': 'simple' }] }

  $$.test('puts children under "#" whatever the element names', () => {
    $$.deepEqual($$.create(interspersed).end({ format: 'object', ordered: true }),
      { root: { '#': [{ person: { '@age': '35' } }, { ele: text }, { person: { '@age': '30' } }] } })
    $$.deepEqual($$.create(grouped).end({ format: 'object', ordered: true }),
      { root: { '#': [{ person: [{ '@age': '35' }, { '@age': '30' }] }, { ele: text }] } })
    $$.deepEqual($$.create(grouped).end({ format: 'object', ordered: true, verbose: true }),
      { root: [{ '#': [{ person: [{ '@age': '35' }, { '@age': '30' }] }, { ele: [text] }] }] })
    $$.deepEqual(JSON.parse($$.create(grouped).end({ format: 'json', ordered: true })),
      { root: { '#': [{ person: [{ '@age': '35' }, { '@age': '30' }] }, { ele: text }] } })
  })

  $$.test('keeps data nodes in order and the top level keyed', () => {
    $$.deepEqual($$.create(mixed).end({ format: 'object', ordered: true }),
      { '!': 'top', root: { '@a': '1', '#': [{ '#': 't1' }, { '!': 'c' }, { x: {} }, { '#': 't2' }, { '$': 'd' }, { '?': 'pi v' }] } })
    $$.deepEqual($$.create('<root/>').end({ format: 'object', ordered: true }), { root: {} })
  })

  $$.test('round-trips back to the same XML', () => {
    for (const xml of [interspersed, grouped, mixed, '<root/>']) {
      for (const verbose of [false, true]) {
        const obj = $$.create(xml).end({ format: 'object', ordered: true, verbose })
        $$.deepEqual($$.create(obj).end({ headless: true }), xml)
        const map = $$.create(xml).end({ format: 'map', ordered: true, verbose })
        $$.deepEqual($$.create(map).end({ headless: true }), xml)
      }
    }
  })
})
