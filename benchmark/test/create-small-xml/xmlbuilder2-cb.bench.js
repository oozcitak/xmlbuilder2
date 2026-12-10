import { createCB } from '../../../lib/index.js';

export default function () {
  const chunks = [];
  createCB({ data: (chunk) => chunks.push(chunk), prettyPrint: true })
    .dec({ version: '1.0' }).ele('root', { att: 'val' })
      .ele('foo')
        .ele('bar').txt('foobar').up()
      .up()
      .ele('baz').up()
    .end();
  return chunks.join('');
}
