import { Builder } from 'xml2js';
import { products, G } from './data.js';

// xml2js picks CDATA itself, for any text that needs escaping
const builder = new Builder({ xmldec: { version: '1.0', encoding: 'UTF-8' }, renderOpts: { pretty: false }, cdata: true });

const toItem = (product) => ({
  'g:id': product.id,
  title: product.title,
  description: product.description,
  link: product.link,
  'g:image_link': product.image,
  'g:availability': product.availability,
  'g:price': product.price,
  ...(product.salePrice && { 'g:sale_price': product.salePrice }),
  'g:brand': product.brand,
  'g:shipping': { 'g:country': product.shipping.country, 'g:price': product.shipping.price },
});

export default function () {
  return builder.buildObject({
    rss: {
      $: { version: '2.0', 'xmlns:g': G },
      channel: {
        title: 'Example Shop',
        link: 'https://shop.example.com',
        description: 'All products',
        item: products.map(toItem),
      },
    },
  });
}
