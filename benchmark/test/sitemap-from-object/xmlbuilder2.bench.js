import { create } from '../../../lib/index.js';
import { articles } from './data.js';

export default function () {
  return create({
    urlset: {
      '@xmlns:xsi': 'http://www.w3.org/2001/XMLSchema-instance',
      '@xmlns': 'http://www.sitemaps.org/schemas/sitemap/0.9',
      '@xsi:schemaLocation': 'http://www.sitemaps.org/schemas/sitemap/0.9 http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd',
      url: articles,
    },
  }).dec({ encoding: 'UTF-8' }).end({ prettyPrint: false });
}
