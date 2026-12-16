// Issue #70: sitemap built from a JS object (500k urls there; fewer here to keep runs short)
const sections = ['blog', 'products', 'docs', 'news'];
const changefreqs = ['daily', 'weekly', 'monthly', 'yearly'];

export const articles = Array.from({ length: 10_000 }, (_, i) => ({
  // every fifth url has a query string, so it needs escaping
  loc: `https://www.example.com/${sections[i % 4]}/article-${i}` + (i % 5 === 0 ? `?lang=en&page=${i % 9 + 1}` : ''),
  lastmod: new Date(Date.UTC(2025, 0, 1 + i % 365)).toISOString().slice(0, 10),
  changefreq: changefreqs[i % 4],
  priority: (i % 10 + 1) / 10,
}));
