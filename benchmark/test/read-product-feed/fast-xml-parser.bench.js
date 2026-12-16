import { XMLParser } from 'fast-xml-parser';
import { feed } from './data.js';

const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: '@', parseTagValue: false });

export default function () {
  return parser.parse(feed).rss.channel.item
    .map((item) => ({ id: item['g:id'], title: item.title, price: item['g:price'] }));
}
