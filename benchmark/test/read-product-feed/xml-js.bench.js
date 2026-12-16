import { xml2js } from 'xml-js';
import { feed } from './data.js';

export default function () {
  return xml2js(feed, { compact: true }).rss.channel.item
    .map((item) => ({ id: item['g:id']._text, title: item.title._text, price: item['g:price']._text }));
}
