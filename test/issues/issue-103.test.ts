import $$ from '../TestHelpers'

$$.suite('Replicate issue', () => {
  // https://github.com/oozcitak/xmlbuilder2/issues/103
  $$.test('#103 - Unknown builder options throw when options are implied by arguments', () => {
    const opts: any = { keepNullNodez: true }
    const err = { message: 'Invalid builder option: keepNullNodez' }
    $$.throws(() => $$.create(opts, '<root/>'), err)
    $$.throws(() => $$.fragment(opts, '<root/>'), err)
    $$.throws(() => $$.builder(opts, $$.create().node), err)
    $$.throws(() => $$.convert(opts, '<root/>'), err)
    $$.throws(() => $$.convert(opts, '<root/>', { format: 'object' }), err)
  })

  $$.test('#103 - Valid and single-argument calls are unchanged', () => {
    $$.deepEqual($$.create({ keepNullNodes: true }, '<root/>').end({ headless: true }), '<root/>')
    $$.deepEqual($$.convert({ keepNullNodes: true }, '<root/>', { headless: true }), '<root/>')
    $$.deepEqual($$.convert({ root: 'x' }, { headless: true }), '<root>x</root>')
    $$.deepEqual($$.create({ keepNullNodez: true }).end({ headless: true }), '<keepNullNodez>true</keepNullNodez>')
  })
})
