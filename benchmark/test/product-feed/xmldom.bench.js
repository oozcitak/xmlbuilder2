import { DOMImplementation, XMLSerializer } from '@xmldom/xmldom';
import { products, G } from './data.js';

function ele(parent, name, text) {
  const doc = parent.ownerDocument;
  const node = parent.appendChild(name.startsWith('g:') ? doc.createElementNS(G, name) : doc.createElementNS(null, name));
  if (text !== undefined) node.appendChild(doc.createTextNode(text));
  return node;
}

export default function () {
  const doc = new DOMImplementation().createDocument(null, 'rss');
  const rss = doc.documentElement;
  rss.setAttribute('version', '2.0');
  rss.setAttributeNS('http://www.w3.org/2000/xmlns/', 'xmlns:g', G);
  const channel = ele(rss, 'channel');
  ele(channel, 'title', 'Example Shop');
  ele(channel, 'link', 'https://shop.example.com');
  ele(channel, 'description', 'All products');
  for (const product of products) {
    const item = ele(channel, 'item');
    ele(item, 'g:id', product.id);
    ele(item, 'title', product.title);
    ele(item, 'description').appendChild(doc.createCDATASection(product.description));
    ele(item, 'link', product.link);
    ele(item, 'g:image_link', product.image);
    ele(item, 'g:availability', product.availability);
    ele(item, 'g:price', product.price);
    if (product.salePrice) ele(item, 'g:sale_price', product.salePrice);
    ele(item, 'g:brand', product.brand);
    const shipping = ele(item, 'g:shipping');
    ele(shipping, 'g:country', product.shipping.country);
    ele(shipping, 'g:price', product.shipping.price);
  }
  return '<?xml version="1.0" encoding="UTF-8"?>' + new XMLSerializer().serializeToString(doc);
}
