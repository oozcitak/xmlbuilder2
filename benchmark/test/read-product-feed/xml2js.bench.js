import { Parser } from 'xml2js';
import { feed } from './data.js';

// parseString calls back synchronously unless the async option is set
export default function () {
  let result;
  new Parser({ explicitArray: false }).parseString(feed, (err, parsed) => {
    if (err) throw err;
    result = parsed;
  });
  return result.rss.channel.item
    .map((item) => ({ id: item['g:id'], title: item.title, price: item['g:price'] }));
}
