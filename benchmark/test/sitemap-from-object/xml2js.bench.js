import { Builder } from 'xml2js';

// Issue #70: sitemap built from a JS object (500k urls there; fewer here to keep runs short)
const articles = Array.from({ length: 10_000 }, () => ({ loc: 'https://example.org', changefreq: 'weekly', priority: 0.6 }));
const builder = new Builder({ xmldec: { version: '1.0', encoding: 'UTF-8' }, renderOpts: { pretty: false } });

export default function () {
  return builder.buildObject({
    urlset: {
      $: {
        'xmlns:xsi': 'http://www.w3.org/2001/XMLSchema-instance',
        xmlns: 'http://www.sitemaps.org/schemas/sitemap/0.9',
        'xsi:schemaLocation': 'http://www.sitemaps.org/schemas/sitemap/0.9 http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd',
      },
      url: articles,
    },
  });
}
