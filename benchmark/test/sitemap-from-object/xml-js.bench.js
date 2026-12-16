import { js2xml } from 'xml-js';
import { articles } from './data.js';

export default function () {
  return js2xml({
    _declaration: { _attributes: { version: '1.0', encoding: 'UTF-8' } },
    urlset: {
      _attributes: {
        'xmlns:xsi': 'http://www.w3.org/2001/XMLSchema-instance',
        xmlns: 'http://www.sitemaps.org/schemas/sitemap/0.9',
        'xsi:schemaLocation': 'http://www.sitemaps.org/schemas/sitemap/0.9 http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd',
      },
      url: articles,
    },
  }, { compact: true });
}
