import $$ from '../TestHelpers'

$$.suite('dat()', () => {

  $$.test('basic', () => {
    const root = $$.create().ele('root')
    const node1 = root.ele('node1')
    node1.dat('node1 cdata').ele('node1-2')
    const node2 = root.ele('node2')

    $$.deepEqual($$.printTree(root.doc().node), $$.t`
      root
        node1
          $ node1 cdata
          node1-2
        node2
      `)
  })

  $$.test('well-formed check rejects illegal characters', () => {
    $$.throws(
      () => $$.create().ele('root').dat('a\0b').end({ headless: true, wellFormed: true }),
      /CDATA contains invalid characters \(well-formed required\)/
    )
  })

})
