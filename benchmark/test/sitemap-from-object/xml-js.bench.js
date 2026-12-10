import { js2xml } from 'xml-js';

// Issue #70: sitemap built from a JS object (500k urls there; fewer here to keep runs short)
const articles = Array.from({ length: 10_000 }, () => ({ loc: 'https://example.org', changefreq: 'weekly', priority: 0.6 }));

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
