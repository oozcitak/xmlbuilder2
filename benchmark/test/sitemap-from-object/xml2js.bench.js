import { Builder } from 'xml2js';
import { articles } from './data.js';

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
