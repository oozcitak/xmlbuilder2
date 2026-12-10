import { XMLBuilder } from 'fast-xml-parser';

const builder = new XMLBuilder({ ignoreAttributes: false, attributeNamePrefix: '@', format: true, indentBy: '  ', suppressEmptyNode: true });

export default function () {
  return builder.build({
    '?xml': { '@version': '1.0' },
    root: { '@att': 'val', foo: { bar: 'foobar' }, baz: '' }
  });
}
