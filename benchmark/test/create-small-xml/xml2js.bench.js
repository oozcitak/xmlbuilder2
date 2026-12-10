import { Builder } from 'xml2js';

const builder = new Builder({ xmldec: { version: '1.0' }, renderOpts: { pretty: true, indent: '  ', newline: '\n' } });

export default function () {
  return builder.buildObject({ root: { $: { att: 'val' }, foo: { bar: 'foobar' }, baz: '' } });
}
