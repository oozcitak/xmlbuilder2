import $$ from '../TestHelpers'

$$.suite('implicit xml prefix binding', () => {
  $$.test('parsed xml: element and attribute get the XML namespace', () => {
    const doc = $$.create('<r><xml:a xml:lang="en"/></r>')
    const a = doc.root().first().node as any
    const xmlNS = 'http://www.w3.org/XML/1998/namespace'
    $$.deepEqual(a.namespaceURI, xmlNS)
    $$.deepEqual(a.attributes[0].namespaceURI, xmlNS)
  })

  $$.test('explicit xmlns:xml declaration still works', () => {
    const xmlNS = 'http://www.w3.org/XML/1998/namespace'
    const doc = $$.create(`<r xmlns:xml="${xmlNS}" xml:lang="en"/>`)
    $$.deepEqual((doc.root().node as any).getAttributeNode('xml:lang').namespaceURI, xmlNS)
  })
})
