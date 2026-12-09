import $$ from '../TestHelpers'

$$.suite('Pretty printing mixed content (#163)', () => {
  $$.test('keeps mixed content on one line', () => {
    const xml = `<sec sec-type="chapter"><title>Introduction</title><p>It's <b>bold <i>and</i> italic</b>.<!--c--></p><p><b>x</b></p></sec>`
    $$.deepEqual($$.create(xml).end({ headless: true, prettyPrint: true }), $$.t`
      <sec sec-type="chapter">
        <title>Introduction</title>
        <p>It's <b>bold <i>and</i> italic</b>.<!--c--></p>
        <p>
          <b>x</b>
        </p>
      </sec>
      `)
  })
})
