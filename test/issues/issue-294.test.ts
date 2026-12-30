import $$ from '../TestHelpers'

$$.suite('Replicate issue', () => {
  const text = (xml: string) => $$.create(xml).root().node.textContent

  // https://github.com/oozcitak/xmlbuilder2/issues/294
  $$.test('#294 - Entities declared in the internal DTD subset are kept as literal text', () => {
    const doc = $$.create('<!DOCTYPE w [<!ENTITY e "v">]><w a="1 &e;">&e; &amp; &e;</w>')
    $$.deepEqual(doc.root().node.textContent, 'v & v')
    $$.deepEqual(doc.end({ headless: true }), '<!DOCTYPE w><w a="1 v">v &amp; v</w>')
  })

  $$.test('#294 - declarations', () => {
    // first declaration is binding
    $$.deepEqual(text(`<!DOCTYPE w [<!ENTITY e 'a'><!ENTITY e "b">]><w>&e;</w>`), 'a')
    // not declarations
    $$.deepEqual(text(`<!DOCTYPE w [<!-- <!ENTITY e "a"> --><?p <!ENTITY e "b"> ?><!ENTITY f '<!ENTITY e "c">'>]><w>&e;</w>`), '&e;')
    // character references and predefined entities
    $$.deepEqual(text('<!DOCTYPE w [<!ENTITY e "&#65;&#x42;&amp;">]><w>&e;</w>'), 'AB&')
    // nested entities, also if declared later
    $$.deepEqual(text('<!DOCTYPE w [<!ENTITY a "[&b;]"><!ENTITY b "v">]><w>&a;&a;</w>'), '[v][v]')
    // undeclared entities are still kept
    $$.deepEqual(text('<!DOCTYPE w [<!ENTITY e "v">]><w>&x;&constructor;</w>'), '&x;&constructor;')
    // CDATA sections are not decoded
    $$.deepEqual(text('<!DOCTYPE w [<!ENTITY e "v">]><w><![CDATA[&e;]]></w>'), '&e;')
  })

  $$.test('#294 - entity references are limited', () => {
    $$.throws(() => $$.create('<!DOCTYPE w [<!ENTITY a "&b;"><!ENTITY b "&a;">]><w>&a;</w>'), /refers to itself/)
    let subset = '<!ENTITY e0 "0123456789">'
    for (let i = 1; i < 10; i++) subset += `<!ENTITY e${i} "${`&e${i - 1};`.repeat(10)}">`
    $$.throws(() => $$.create(`<!DOCTYPE w [${subset}]><w>&e9;</w>`), /limit exceeded/)
  })
})
