// dev server: static files with clean URLs, /api/* through the real handlers, or sample answers with MOCK=1 (screenshots only)
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), PORT = +process.env.PORT || 8960;
const HDR = (JSON.parse(fs.readFileSync(path.join(ROOT, 'vercel.json'), 'utf8')).headers.find(h => h.source === '/(.*)') || { headers: [] }).headers; // same CSP and headers as production
const T = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.png': 'image/png', '.woff2': 'font/woff2', '.json': 'application/json', '.wasm': 'application/wasm', '.svg': 'image/svg+xml', '.ico': 'image/x-icon' };
const now = () => Math.floor(Date.now() / 1000);
const SAMPLE = {
  ring: () => ({ program: 'ring1GaLCuJnkUMVkX2JeZLTTX17wKsV4fZmPVzXANW', hour: 131, day: 2874, capped: false, perHour: Array.from({ length: 24 }, (_, i) => 70 + Math.round(60 * Math.sin(i / 3) + (i * 37 % 40))), last: Array.from({ length: 8 }, (_, i) => ({ sig: '5' + 'SampLeSigNoTReal'.repeat(5).slice(0, 80 - i), t: now() - i * 37 - 12, slot: 380000000 - i * 90 })) }),
  net: () => ({ slot: 384120554, tps: 3912, sol: 71.2, epoch: 889, epochPct: .42 }),
  config: () => ({ network: 'mainnet', ring: 'ring1GaLCuJnkUMVkX2JeZLTTX17wKsV4fZmPVzXANW', indexerUrl: 'https://dgcj4pjarvo65.cloudfront.net', proverUrl: 'https://d3ky2kt0ntqxt1.cloudfront.net', keyed: false, ca: null, x: null }),
  scan: q => ({ address: q.get('addr'), sol: 12.4071, solUsd: 883.4, usd: 2391.6, tokens: 9, top: [{ sym: 'USDC', amount: 1200, usd: 1200 }, { sym: 'JUP', amount: 410, usd: 228.9 }, { sym: 'BONK', amount: 3100000, usd: 79.4 }], txs: 1000, txCapped: true, firstSeen: now() - 86400 * 612, lastSeen: now() - 240, ring: { touched: 0, window: 1000, last: null } }),
};
http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  if (u.pathname.startsWith('/api/')) {
    const name = u.pathname.slice(5);
    if (process.env.MOCK && SAMPLE[name]) { res.setHeader('content-type', 'application/json'); return res.end(JSON.stringify(SAMPLE[name](u.searchParams))); }
    const f = path.join(ROOT, 'api', name + '.js'); if (!fs.existsSync(f)) { res.statusCode = 404; return res.end('{"error":"no such api"}'); }
    return require(f)(req, res);
  }
  let p = decodeURIComponent(u.pathname); if (p === '/') p = '/index.html';
  let f = path.join(ROOT, p); if (!path.extname(f)) f += '.html';
  if (!f.startsWith(ROOT) || !fs.existsSync(f)) { res.statusCode = 404; f = ROOT + '/404.html'; }
  for (const h of HDR) res.setHeader(h.key, h.value);
  res.setHeader('content-type', T[path.extname(f)] || 'application/octet-stream'); fs.createReadStream(f).pipe(res);
}).listen(PORT, () => console.log('helux dev on', PORT));
