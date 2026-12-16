import { js2xml } from 'xml-js';
import { products, G } from './data.js';

const toItem = (product) => ({
  'g:id': product.id,
  title: product.title,
  description: { _cdata: product.description },
  link: product.link,
  'g:image_link': product.image,
  'g:availability': product.availability,
  'g:price': product.price,
  ...(product.salePrice && { 'g:sale_price': product.salePrice }),
  'g:brand': product.brand,
  'g:shipping': { 'g:country': product.shipping.country, 'g:price': product.shipping.price },
});

export default function () {
  return js2xml({
    _declaration: { _attributes: { version: '1.0', encoding: 'UTF-8' } },
    rss: {
      _attributes: { version: '2.0', 'xmlns:g': G },
      channel: {
        title: 'Example Shop',
        link: 'https://shop.example.com',
        description: 'All products',
        item: products.map(toItem),
      },
    },
  }, { compact: true });
}
