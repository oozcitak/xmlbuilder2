// A shop's product feed: RSS 2.0 with the Google Merchant namespace and HTML descriptions in CDATA
export const G = 'http://base.google.com/ns/1.0';

const brands = ['Acme', 'Black & Decker', 'Nordlicht', 'Café Royal'];
const kinds = ['Cordless Drill', 'Desk Lamp', 'Espresso Machine', 'Running Shoes', 'Backpack'];
const colors = ['black', 'white', 'red', 'navy blue'];

export const products = Array.from({ length: 1_000 }, (_, i) => {
  const brand = brands[i % 4];
  const kind = kinds[i % 5];
  const color = colors[i % 3];
  const price = 9.99 + i * 37 % 500;
  return {
    id: `SKU-${10_000 + i}`,
    title: `${brand} ${kind} ${i}, ${color}`,
    description: `<p>The <strong>${brand} ${kind}</strong> in ${color} is built for everyday use.</p>`
      + `<ul><li>Two year warranty</li><li>Free returns &amp; exchanges</li><li>Ships in ${i % 5 + 1} days</li></ul>`,
    link: `https://shop.example.com/p/${10_000 + i}?utm_source=feed&utm_medium=cpc`,
    image: `https://cdn.example.com/img/${10_000 + i}.jpg`,
    availability: i % 7 === 0 ? 'out_of_stock' : 'in_stock',
    price: `${price.toFixed(2)} EUR`,
    // only some products are on sale
    salePrice: i % 4 === 0 ? `${(price * 0.8).toFixed(2)} EUR` : undefined,
    brand,
    shipping: { country: 'DE', price: '4.90 EUR' },
  };
});
