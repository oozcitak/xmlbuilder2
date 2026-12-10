import { Builder } from 'xml2js';

const builder = new Builder({ xmldec: { version: '1.0' }, renderOpts: { pretty: true, indent: '  ', newline: '\n' } });

export default function () {
  const categories = [];
  for (let i = 0; i < 100; i++) {
    const subcategories = [];
    for (let j = 0; j < 10; j++) {
      const products = [];
      for (let k = 0; k < 10; k++) {
        products.push({
          $: { id: `${i}-${j}-${k}`, sku: `SKU-${i}-${j}-${k}`, price: (Math.random() * 1000).toFixed(2) },
          name: `Product ${k}`,
          description: `Description for product ${k} in subcategory ${j} of category ${i}`,
          attributes: {
            weight: (Math.random() * 10).toFixed(2),
            color: ['red', 'blue', 'green', 'yellow', 'black'][Math.floor(Math.random() * 5)],
            available: Math.random() > 0.5 ? 'true' : 'false'
          }
        });
      }
      subcategories.push({ $: { id: `${i}-${j}`, name: `Subcategory ${i}-${j}` }, product: products });
    }
    categories.push({ $: { id: i.toString(), name: `Category ${i}` }, subcategory: subcategories });
  }

  return builder.buildObject({ root: { category: categories } });
}
