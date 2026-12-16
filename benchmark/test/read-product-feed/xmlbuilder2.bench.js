import { convert } from '../../../lib/index.js';
import { feed } from './data.js';

export default function () {
  return convert(feed, { format: 'object' }).rss.channel.item
    .map((item) => ({ id: item['g:id'], title: item.title, price: item['g:price'] }));
}
