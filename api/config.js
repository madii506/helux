// what the browser needs to talk to Privacy Rings: the indexer and prover (public endpoints), and the coin's address once it exists
const L = require('./_lib');
module.exports = (req, res) => L.send(res, 200, {
  network: 'mainnet', ring: L.RING,
  indexerUrl: process.env.HELUX_INDEXER_URL || 'https://dgcj4pjarvo65.cloudfront.net',
  proverUrl: process.env.HELUX_PROVER_URL || 'https://d3ky2kt0ntqxt1.cloudfront.net',
  keyed: !!L.KEY(), ca: process.env.HELUX_CA || null, x: process.env.HELUX_X || null,
}, 'public, max-age=60, s-maxage=60');
