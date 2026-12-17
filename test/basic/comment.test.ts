import $$ from '../TestHelpers'

$$.suite('com()', () => {

  $$.test('basic', () => {
    const root = $$.create().ele('root')
    const node1 = root.ele('node1')
    node1.com('node1 comment').ele('node1-2')
    const node2 = root.ele('node2')

    $$.deepEqual($$.printTree(root.doc().node), $$.t`
      root
        node1
          ! node1 comment
          node1-2
        node2
      `)
  })

  $$.test('invalid comment data', () => {
    const root = $$.create().ele('root')
    $$.throws(() => root.com('user input --><injected>evil</injected><!--'))
    $$.throws(() => root.com('a -- b'))
    $$.throws(() => root.com('text-'))
    $$.throws(() => $$.create({ '!': 'a --><b/>' }))
    $$.throws(() => $$.create().ele({ root: { '!': 'a --><b/>' } }))
    $$.deepEqual(root.com('a - b').end({ headless: true }), '<root><!--a - b--></root>')
  })

})
