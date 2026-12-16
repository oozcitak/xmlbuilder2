import { XMLBuilder } from 'fast-xml-parser';
import { articles } from './data.js';

const builder = new XMLBuilder({ ignoreAttributes: false, attributeNamePrefix: '@' });

export default function () {
  return builder.build({
    '?xml': { '@version': '1.0', '@encoding': 'UTF-8' },
    urlset: {
      '@xmlns:xsi': 'http://www.w3.org/2001/XMLSchema-instance',
      '@xmlns': 'http://www.sitemaps.org/schemas/sitemap/0.9',
      '@xsi:schemaLocation': 'http://www.sitemaps.org/schemas/sitemap/0.9 http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd',
      url: articles,
    },
  });
}
