import { createCB } from '../../../lib/index.js';

// Issue #70: sitemap built from a JS object (500k urls there; fewer here to keep runs short)
const articles = Array.from({ length: 10_000 }, () => ({ loc: 'https://example.org', changefreq: 'weekly', priority: 0.6 }));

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
