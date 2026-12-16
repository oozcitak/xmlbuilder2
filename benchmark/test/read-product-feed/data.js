import buildFeed from '../product-feed/xmlbuilder2.bench.js';

// Importing a feed: parse it, then pick the id, title and price of each item.
// The old xmlbuilder and the xmlbuilder2 callback API cannot parse, so they are not in this group.
export const feed = buildFeed();
