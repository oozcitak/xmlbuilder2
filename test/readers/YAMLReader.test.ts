import $$ from '../TestHelpers'

$$.suite('YAMLReader', () => {

  $$.test('basic', () => {
    const yaml = $$.t`
    # yaml test
    %YAML 1.2
    # comment
    ---
    "root":
      "ele": "simple element"
      "person":
        "@age": "35"
        "name": "John"
        "?": "pi mypi"
        "!": "Good guy"
        "$": "well formed!"
        "address":
          "city": "Istanbul"
          "street": "End of long and winding road"
        "contact":
          "phone":
          - "555-1234"
          - "555-1235"
        "id": "42"
        "details": "classified"
    `
    const obj = {
      root: {
        ele: "simple element",
        person: {
          name: "John",
          '@age': '35',
          '?': 'pi mypi',
          '!': 'Good guy',
          '$': 'well formed!',
          address: {
            city: "Istanbul",
            street: "End of long and winding road"
          },
          contact: {
            phone: [ "555-1234", "555-1235" ]
          },
          id: '42',
          details: 'classified'
        }
      }
    }

    const result = $$.create(yaml).end({ format: "object" })
    $$.deepEqual(result, obj)
  })

  $$.test('empty document', () => {
    const doc = $$.create('---')
    $$.deepEqual(doc.end(), '<?xml version="1.0"?>')
  })

  $$.test('aliases', () => {
    const yaml = '---\nroot:\n  base: &base { env: { a: 1 } }\n' +
      Array.from({ length: 500 }, (_, i) => `  s${i}:\n    <<: *base\n  t${i}: *base`).join('\n')

    $$.deepEqual($$.create(yaml).end({ headless: true }),
      '<root><base><env><a>1</a></env></base>' +
      Array.from({ length: 500 }, (_, i) =>
        `<s${i}><env><a>1</a></env></s${i}><t${i}><env><a>1</a></env></t${i}>`).join('') +
      '</root>')
  })

  $$.test('large document without aliases', () => {
    const yaml = '---\nroot:\n  a: [' + Array(150000).fill('1').join(',') + ']'
    $$.deepEqual($$.create(yaml).root().node.childNodes.length, 150000)
  })

  $$.test('nested aliases that expand exponentially', async () => {
    const lines = ['---', 'root:', '  l0: &l0 value']
    for (let i = 1; i <= 20; i++) {
      lines.push(`  l${i}: &l${i} [${Array(5).fill(`*l${i - 1}`).join(',')}]`)
    }
    const yaml = lines.join('\n')

    $$.throws(() => $$.create(yaml))
    $$.throws(() => $$.fragment(yaml))
    $$.throws(() => $$.convert(yaml, { format: 'object' }))
    $$.throws(() => $$.create().ele('r').ele(yaml))

    const stream = $$.createCB()
    await $$.expectCBError(stream, () => stream.ele('r').ele(yaml))
  })

  $$.test('aliases that repeat a wide list', () => {
    const yaml = '---\nroot:\n  w: &w [' + Array(5000).fill('a').join(',') + ']\n' +
      Array.from({ length: 100 }, (_, i) => `  s${i}: *w`).join('\n')
    $$.throws(() => $$.create(yaml))
  })

  $$.test('aliases that repeat a long string', () => {
    const yaml = '---\nroot:\n  s: &s ' + 'x'.repeat(100000) +
      '\n  i: [' + Array(1000).fill('*s').join(',') + ']'
    $$.throws(() => $$.create(yaml))
  })

  $$.test('cyclic aliases', () => {
    $$.throws(() => $$.create('---\nroot: &root\n  child: *root'))
  })

  $$.test('document marker after comments and directives', () => {
    for (const prefix of ['', ' \n\t', '# a\n', '%YAML 1.2\n', '# a\r\n\r\n  # b\n%YAML 1.2\n']) {
      $$.deepEqual($$.create(prefix + '---\nroot: a').end({ headless: true }), '<root>a</root>')
    }
  })

  $$.test('strings without a document marker are rejected quickly', async () => {
    for (const char of ['%', '#', '%\n', '\n']) {
      const str = char.repeat(28)
      const start = performance.now()
      $$.throws(() => $$.create(str))
      $$.throws(() => $$.convert(str, { format: 'object' }))
      $$.throws(() => $$.create().ele('r').ele(str))
      const stream = $$.createCB()
      await $$.expectCBError(stream, () => stream.ele('r').ele(str))
      // takes many seconds if matching backtracks exponentially
      $$.deepEqual(performance.now() - start < 1000, true)
    }
  })

})
