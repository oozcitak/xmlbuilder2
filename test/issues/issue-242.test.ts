import $$ from '../TestHelpers'

$$.suite('Object property names (#242)', () => {
  const names = ['toString', 'valueOf', 'constructor', 'hasOwnProperty', '__proto__']

  for (const name of names) {
    $$.test(`preserves ${name} as a single element and after a sibling`, () => {
      for (const prefix of ['', '<x>1</x>']) {
        const xml = `<a>${prefix}<${name}>3</${name}></a>`
        const expected = { a: { ...(prefix ? { x: '1' } : {}), [name]: '3' } }
        $$.deepEqual($$.create(xml).end({ format: 'object' }), expected)
        for (const prettyPrint of [false, true]) {
          $$.deepEqual(JSON.parse($$.create(xml).end({ format: 'json', prettyPrint })), expected)
        }
        $$.deepEqual($$.convert(xml, { format: 'object' }), expected)
      }
    })

    $$.test(`preserves ${name} with nested content, grouping and verbose output`, () => {
      const xml = `<a><x>1</x><${name}><b>2</b></${name}></a>`
      for (const group of [false, true]) {
        $$.deepEqual($$.create(xml).end({ format: 'object', group }),
          { a: { x: '1', [name]: { b: '2' } } })
        $$.deepEqual(JSON.parse($$.create(xml).end({ format: 'json', group, verbose: true, prettyPrint: true })),
          { a: [{ x: ['1'], [name]: [{ b: ['2'] }] }] })
        $$.deepEqual($$.create(xml).end({ format: 'object', group, verbose: true }),
          { a: [{ x: ['1'], [name]: [{ b: ['2'] }] }] })
      }
    })

    $$.test(`preserves repeated ${name} elements and mixed-content order`, () => {
      $$.deepEqual($$.create(`<a><${name}>1</${name}><${name}>2</${name}></a>`)
        .end({ format: 'object' }), { a: { [name]: ['1', '2'] } })
      $$.deepEqual($$.create(`<a><${name}>1</${name}><x>2</x><${name}>3</${name}></a>`)
        .end({ format: 'object' }),
      { a: { '#': [{ [name]: '1' }, { x: '2' }, { [name]: '3' }] } })
    })

    $$.test(`preserves ${name} at the document root without changing prototypes`, () => {
      const obj = $$.create(`<${name}><b>2</b></${name}>`).end({ format: 'object' }) as any
      $$.deepEqual(obj, { [name]: { b: '2' } })
      $$.equal(Object.getPrototypeOf(obj), Object.prototype)
      $$.equal(Object.getPrototypeOf(obj[name]), Object.prototype)
      $$.deepEqual(Object.getOwnPropertyDescriptor(obj, name), {
        value: { b: '2' }, enumerable: true, writable: true, configurable: true
      })
      $$.equal(Object.prototype.hasOwnProperty.call(obj, name), true)
      $$.deepEqual(JSON.parse($$.create(`<${name}><b>2</b></${name}>`)
        .end({ format: 'json', prettyPrint: true })), { [name]: { b: '2' } })
    })
  }
})

$$.suite('Object property names (#242) - YAML and attributes', () => {
  for (const name of ['toString', 'hasOwnProperty', '__proto__']) {
    $$.test(`YAML output preserves ${name} element`, () => {
      const yaml = $$.create(`<a><x>1</x><${name}>3</${name}></a>`).end({ format: 'yaml' })
      $$.equal(yaml, `---\n"a":\n  "x": "1"\n  "${name}": "3"`)
    })
    $$.test(`preserves ${name} as a second attribute`, () => {
      const obj = $$.create(`<a x="1" ${name}="v"/>`).end({ format: 'object' }) as any
      $$.deepEqual(Object.keys(obj.a), ['@x', '@' + name])
      $$.deepEqual(Object.keys($$.create(`<a x="1" ${name}="v"/>`).end({ format: 'object', group: true }) as any), ['a'])
    })
  }
})

$$.suite('Object property names (#242) - well-formed XML attributes', () => {
  for (const name of ['toString', 'valueOf', 'constructor', 'hasOwnProperty', '__proto__']) {
    $$.test(`serializes a ${name} attribute with wellFormed`, () => {
      $$.equal($$.create().ele('a').att(name, 'v').end({ headless: true, wellFormed: true }),
        `<a ${name}="v"/>`)
      $$.equal($$.create(`<a x="1" ${name}="v"/>`).end({ headless: true, wellFormed: true }),
        `<a x="1" ${name}="v"/>`)
      $$.equal($$.create().ele('urn:x', 'a').att(name, 'v').end({ headless: true, wellFormed: true }),
        `<a xmlns="urn:x" ${name}="v"/>`)
    })

    $$.test(`rejects a duplicate ${name} attribute with wellFormed`, () => {
      const ele = $$.create().ele('a').att(name, 'v').att('x', 'v')
      Object.defineProperty((ele.node as any).attributes.item(1), 'localName', { value: name })
      $$.throws(() => ele.end({ wellFormed: true }), /duplicate attributes/)
    })
  }
})

$$.suite('Object property names (#242) - namespace prefixes and readers', () => {
  for (const name of ['toString', 'constructor', 'hasOwnProperty', '__proto__']) {
    $$.test(`keeps a ${name} namespace prefix declaration`, async () => {
      $$.equal($$.create(`<${name}:x xmlns:${name}="urn:b"/>`).end({ headless: true }),
        `<${name}:x xmlns:${name}="urn:b"/>`)
      const xmlStream = $$.createCB()
      xmlStream.ele('urn:b', `${name}:x`).att('http://www.w3.org/2000/xmlns/', `xmlns:${name}`, 'urn:b').up().end()
      $$.equal(await xmlStream.promise, `<${name}:x xmlns:${name}="urn:b"/>`)
    })

    $$.test(`keeps an attribute with an undeclared ${name} prefix`, () => {
      $$.equal($$.create(`<r ${name}:b="1"/>`).end({ headless: true }), `<r ${name}:b="1"/>`)
    })

    $$.test(`keeps an array under a ${name} key`, () => {
      $$.equal($$.create(`{"r":{"${name}":["1","2"]}}`).end({ headless: true }),
        `<r><${name}>1</${name}><${name}>2</${name}></r>`)
    })

    $$.test(`rejects an undefined ${name} namespace alias`, () => {
      $$.throws(() => $$.create().ele(`@${name}`, 'x'), /Namespace alias `.*` is not defined/)
    })
  }
})
