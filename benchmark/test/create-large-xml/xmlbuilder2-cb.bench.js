import { createCB } from '../../../lib/index.js';

export default function () {
  const chunks = [];
  const xml = createCB({ data: (chunk) => chunks.push(chunk), prettyPrint: true }).dec({ version: '1.0' }).ele('root');

  for (let i = 0; i < 100; i++) {
    xml.ele('category', { id: i.toString(), name: `Category ${i}` });

    for (let j = 0; j < 10; j++) {
      xml.ele('subcategory', { id: `${i}-${j}`, name: `Subcategory ${i}-${j}` });
  
      for (let k = 0; k < 10; k++) {
        xml.ele('product', {
          id: `${i}-${j}-${k}`,
          sku: `SKU-${i}-${j}-${k}`,
          price: (Math.random() * 1000).toFixed(2)
        })
          .ele('name').txt(`Product ${k}`)
          .up()
          .ele('description').txt(`Description for product ${k} in subcategory ${j} of category ${i}`)
          .up()
          .ele('attributes')
            .ele('weight').txt((Math.random() * 10).toFixed(2))
            .up()
            .ele('color').txt(['red', 'blue', 'green', 'yellow', 'black'][Math.floor(Math.random() * 5)])
            .up()
            .ele('available').txt(Math.random() > 0.5 ? 'true' : 'false').up()
          .up()
        .up();
      }
      xml.up();
    }
    xml.up();
  }

  xml.end();
  return chunks.join('');
}
