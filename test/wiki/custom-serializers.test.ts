import $$ from '../TestHelpers'

$$.suite('custom serializer examples in wiki', () => {

  $$.test('skip comments', () => {
    const xmlString = `
      <?xml version="1.0"?>
      <!-- 3 records read from database -->
      <records>
        <!-- node 1 found -->
        <record id="1"/>
        <!-- node 2 found -->
        <record id="2"/>
        <!-- node 3 not found -->
        <!-- node 4 found -->
        <record id="4"/>
      </records>`;

    const doc = $$.create(xmlString);

    $$.deepEqual(doc.end({ prettyPrint: true, serializer: { comment: () => undefined } }), $$.t`
      <?xml version="1.0"?>
      <records>
        <record id="1"/>
        <record id="2"/>
        <record id="4"/>
      </records>
    `)
  })

  $$.test('object output', () => {
    const doc = $$.create('<user name="jdoe" password="secret"><email>jdoe@example.com</email></user>')
    const obj = doc.end({
      format: 'object',
      serializer: {
        attribute: (name, value) => name === 'password' ? '***' : value,
        text: (data) => data.toUpperCase()
      }
    })

    $$.deepEqual(obj, {
      user: {
        '@name': 'jdoe',
        '@password': '***',
        email: 'JDOE@EXAMPLE.COM'
      }
    })
  })

  $$.test('skip attribute', () => {
    const doc = $$.create('<user name="jdoe" password="secret"><email>jdoe@example.com</email></user>')

    $$.deepEqual(doc.end({
      headless: true,
      serializer: { attribute: (name, value) => name === 'password' ? undefined : value }
    }), '<user name="jdoe"><email>jdoe@example.com</email></user>')
  })

})
