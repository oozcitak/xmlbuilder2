import { createCB } from '../../../lib/index.js';
import { articles } from './data.js';

// streams one url at a time instead of converting the whole object
export default function () {
  const chunks = [];
  const xml = createCB({ data: (chunk) => chunks.push(chunk) })
    .dec({ encoding: 'UTF-8' })
    .ele('urlset', {
      'xmlns:xsi': 'http://www.w3.org/2001/XMLSchema-instance',
      xmlns: 'http://www.sitemaps.org/schemas/sitemap/0.9',
      'xsi:schemaLocation': 'http://www.sitemaps.org/schemas/sitemap/0.9 http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd',
    });
  for (const article of articles) xml.ele({ url: article });
  xml.end();
  return chunks.join('');
}
