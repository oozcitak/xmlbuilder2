import { DOMImplementation, XMLSerializer } from '@xmldom/xmldom';

// xmldom has no pretty printing, so its output is not indented
export default function () {
  const doc = new DOMImplementation().createDocument(null, 'root');
  const root = doc.documentElement;
  root.setAttribute('att', 'val');
  const foo = root.appendChild(doc.createElement('foo'));
  foo.appendChild(doc.createElement('bar')).appendChild(doc.createTextNode('foobar'));
  root.appendChild(doc.createElement('baz'));
  return '<?xml version="1.0"?>' + new XMLSerializer().serializeToString(doc);
}
