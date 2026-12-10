import { DOMImplementation, XMLSerializer } from '@xmldom/xmldom';

// Issue #70: sitemap built from a JS object (500k urls there; fewer here to keep runs short)
const articles = Array.from({ length: 10_000 }, () => ({ loc: 'https://example.org', changefreq: 'weekly', priority: 0.6 }));
const XSI = 'http://www.w3.org/2001/XMLSchema-instance';
const SM = 'http://www.sitemaps.org/schemas/sitemap/0.9';

// xmldom has no object input, so the tree is built with DOM calls
export default function () {
  const doc = new DOMImplementation().createDocument(SM, 'urlset');
  const urlset = doc.documentElement;
  urlset.setAttributeNS('http://www.w3.org/2000/xmlns/', 'xmlns:xsi', XSI);
  urlset.setAttributeNS('http://www.w3.org/2000/xmlns/', 'xmlns', SM);
  urlset.setAttributeNS(XSI, 'xsi:schemaLocation', 'http://www.sitemaps.org/schemas/sitemap/0.9 http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd');
  for (const article of articles) {
    const url = urlset.appendChild(doc.createElementNS(SM, 'url'));
    for (const key in article) {
      url.appendChild(doc.createElementNS(SM, key)).appendChild(doc.createTextNode(String(article[key])));
    }
  }
  return '<?xml version="1.0" encoding="UTF-8"?>' + new XMLSerializer().serializeToString(doc);
}
