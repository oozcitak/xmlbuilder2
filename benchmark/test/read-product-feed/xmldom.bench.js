import { DOMParser } from '@xmldom/xmldom';
import { G } from '../product-feed/data.js';
import { feed } from './data.js';

export default function () {
  const doc = new DOMParser().parseFromString(feed, 'text/xml');
  return Array.from(doc.getElementsByTagName('item'), (item) => ({
    id: item.getElementsByTagNameNS(G, 'id')[0].textContent,
    title: item.getElementsByTagName('title')[0].textContent,
    price: item.getElementsByTagNameNS(G, 'price')[0].textContent,
  }));
}
