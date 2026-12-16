import { createCB } from '../../../lib/index.js';
import { products, G } from './data.js';

export default function () {
  const chunks = [];
  const xml = createCB({ data: (chunk) => chunks.push(chunk) })
    .dec({ encoding: 'UTF-8' }).ele('rss', { version: '2.0', 'xmlns:g': G }).ele('channel');
  xml
    .ele('title').txt('Example Shop').up()
    .ele('link').txt('https://shop.example.com').up()
    .ele('description').txt('All products').up();
  for (const product of products) {
    xml.ele('item')
      .ele('g:id').txt(product.id).up()
      .ele('title').txt(product.title).up()
      .ele('description').dat(product.description).up()
      .ele('link').txt(product.link).up()
      .ele('g:image_link').txt(product.image).up()
      .ele('g:availability').txt(product.availability).up()
      .ele('g:price').txt(product.price).up();
    if (product.salePrice) xml.ele('g:sale_price').txt(product.salePrice).up();
    xml.ele('g:brand').txt(product.brand).up()
      .ele('g:shipping')
        .ele('g:country').txt(product.shipping.country).up()
        .ele('g:price').txt(product.shipping.price).up()
      .up()
    .up();
  }
  xml.end();
  return chunks.join('');
}
