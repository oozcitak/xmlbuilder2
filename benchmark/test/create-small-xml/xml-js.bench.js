import { js2xml } from 'xml-js';

export default function () {
  return js2xml({
    _declaration: { _attributes: { version: '1.0' } },
    root: { _attributes: { att: 'val' }, foo: { bar: { _text: 'foobar' } }, baz: {} }
  }, { compact: true, spaces: 2 });
}
