import { DOMImplementation, XMLSerializer } from '@xmldom/xmldom';

function ele(parent, name, attributes, text) {
  const node = parent.appendChild(parent.ownerDocument.createElement(name));
  for (const key in attributes) node.setAttribute(key, attributes[key]);
  if (text !== undefined) node.appendChild(parent.ownerDocument.createTextNode(text));
  return node;
}

// xmldom has no pretty printing, so its output is not indented
export default function () {
  const doc = new DOMImplementation().createDocument(null, 'root');
  const root = doc.documentElement;

  for (let i = 0; i < 100; i++) {
    const category = ele(root, 'category', { id: i.toString(), name: `Category ${i}` });

    for (let j = 0; j < 10; j++) {
      const subcategory = ele(category, 'subcategory', { id: `${i}-${j}`, name: `Subcategory ${i}-${j}` });

      for (let k = 0; k < 10; k++) {
        const product = ele(subcategory, 'product', {
          id: `${i}-${j}-${k}`,
          sku: `SKU-${i}-${j}-${k}`,
          price: (Math.random() * 1000).toFixed(2)
        });
        ele(product, 'name', {}, `Product ${k}`);
        ele(product, 'description', {}, `Description for product ${k} in subcategory ${j} of category ${i}`);
        const attributes = ele(product, 'attributes');
        ele(attributes, 'weight', {}, (Math.random() * 10).toFixed(2));
        ele(attributes, 'color', {}, ['red', 'blue', 'green', 'yellow', 'black'][Math.floor(Math.random() * 5)]);
        ele(attributes, 'available', {}, Math.random() > 0.5 ? 'true' : 'false');
      }
    }
  }

  return '<?xml version="1.0"?>' + new XMLSerializer().serializeToString(doc);
}
