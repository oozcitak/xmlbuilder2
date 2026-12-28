import $$ from '../TestHelpers'
import { sanitizeInput } from '../../src/builder/dom'

$$.suite('custom XMLReader', () => {

  $$.test('skip DocType', () => {
    const xml = $$.t`
    <?xml version="1.0"?>
    <!DOCTYPE root PUBLIC "pub" "sys">
    <root xmlns="ns"/>`

    const doc = $$.create({ parser: { docType: () => undefined } }, xml).doc()
    $$.deepEqual(doc.end(), '<?xml version="1.0"?><root xmlns="ns"/>')
  })

  $$.test('skip all nodes', () => {
    const xml = $$.t`
    <?xml version="1.0" encoding="UTF-8" standalone="yes"?>
    <!DOCTYPE root PUBLIC "pub" "sys">
    <root>
      <ele>simple element</ele>
      <person age="35">
        <name>John</name>
        <?pi val?>
        <?pi?>
        <!--Good guy-->
        <![CDATA[well formed!]]>
        <address>
          <city>Istanbul</city>
          <street>End of long and winding road</street>
        </address>
        <contact>
          <phone>555-1234</phone>
          <phone>555-1235</phone>
        </contact>
        <id>42</id>
        <details>classified</details>
      </person>
    </root>
    `

    const doc = $$.create({
      parser: {
        attribute: () => undefined,
        cdata: () => undefined,
        docType: () => undefined,
        element: () => undefined,
        instruction: () => undefined,
        text: () => undefined,
        comment: () => undefined
      }
    }).ele('root').ele(xml).doc()

    $$.deepEqual($$.printTree(doc.node), $$.t`
      root
      `)
  })

  $$.test('skip DocType', () => {
    const xml = $$.t`
    <?xml version="1.0"?>
    <!DOCTYPE root PUBLIC "pub" "sys">
    <root xmlns="ns"/>`

    const doc = $$.create({ parser: { docType: () => undefined } }, xml).doc()
    $$.deepEqual(doc.end(), '<?xml version="1.0"?><root xmlns="ns"/>')
  })

  $$.test("invalidCharReplacement should apply before parser functions", () => {
    const xml = `
    <root>
      <node1\x00/>
      <node2/>
    </root>
    `

    const obj = $$.convert({
      invalidCharReplacement: '',
      parser: {
        element: (parent, ns, name: string) => {
          $$.deepEqual(sanitizeInput(name, ''), name)
          return parent.ele(name)
        }
      }
    }, xml, { format: 'object' })
    $$.deepEqual(obj, {
      root: {
        node1: {},
        node2: {}
      }
    })
  })

  $$.test("skip whitespace only text", () => {
    const xml = $$.t`
    <?xml version="1.0"?>
    <root>
      <ele>      </ele>
    </root>`

    const doc = $$.create({ skipWhitespaceOnlyText: true }, xml).doc()
    $$.deepEqual(doc.end(), `<?xml version="1.0"?><root><ele/></root>`)
  })

  $$.test("skip whitespace only text keeps whitespace in mixed content", () => {
    const xml = $$.t`
    <root>
      <p>a <b>x</b> <i>y</i></p>
      <p><b>x</b> <i>y</i> tail</p>
      <p><b>x</b> <!--c--> <i>y</i></p>
      <p> <b>x</b> y </p>
      <p>x <a/> <b/></p>
    </root>`

    const doc = $$.create(xml)
    $$.deepEqual(doc.end({ headless: true }),
      `<root><p>a <b>x</b> <i>y</i></p><p><b>x</b> <i>y</i> tail</p><p><b>x</b><!--c--><i>y</i></p><p><b>x</b> y </p><p>x <a/> <b/></p></root>`)
  })

  $$.test("retain whitespace only text", () => {
    const xml = $$.t`
    <?xml version="1.0"?>
    <root>
      <ele>    </ele>
    </root>`

    const doc = $$.create({ skipWhitespaceOnlyText: false }, xml)

    $$.deepEqual(doc.end(),
      $$.t`
      <?xml version="1.0"?><root>
        <ele>    </ele>
      </root>
      `)
  })

  $$.test('namespace declared on an open element while parsing', () => {
    const parser = {
      comment(parent: any, data: string) { parent.up().att(data, 'late'); return undefined }
    }
    const names = (xml: string) => {
      const root = $$.create({ parser }, xml).root().node as any
      return root.firstChild.firstChild.namespaceURI
    }
    $$.deepEqual(names('<r><a><!--xmlns:p--><p:b/></a></r>'), 'late')
    $$.deepEqual(names('<p:r xmlns="u" xmlns:p="v"><p:a><!--xmlns--><b/></p:a></p:r>'), 'late')
  })

})
