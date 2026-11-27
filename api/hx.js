// The Privacy Rings services, relayed. Browsers can't call the ring's indexer, prover or TEE policy file directly
// (their CORS preflight answers 403), so the in-browser SDK sends those requests here and this forwards them as they are.
// Only those three hosts, nothing stored, nothing logged. Prover traffic is encrypted end to end to the enclave,
// so this relay can't read it; indexer requests are the same lookups the SDK would make from the browser.
const L = require('./_lib');
const BASE = {
  ix: () => process.env.HELUX_INDEXER_URL || 'https://dgcj4pjarvo65.cloudfront.net',
  pv: () => process.env.HELUX_PROVER_URL || 'https://d3ky2kt0ntqxt1.cloudfront.net',
  tp: () => 'https://d3gbdb0egjwcw9.cloudfront.net',
};
const rawBody = req => new Promise((ok, no) => {
  const b = req.body;
  if (Buffer.isBuffer(b)) return ok(b);
  if (typeof b === 'string') return ok(Buffer.from(b));
  if (b && typeof b === 'object') return ok(Buffer.from(JSON.stringify(b)));
  const ch = []; let n = 0;
  req.on('data', c => { n += c.length; if (n > 4e6) { no(new Error('too big')); req.destroy(); } else ch.push(c); });
  req.on('end', () => ok(Buffer.concat(ch))); req.on('error', no);
});
module.exports = async (req, res) => {
  const q = req.query || {}, h = String(q.h || ''), p = String(q.p || '');
  if (!BASE[h] || p.length > 400 || p.includes('..') || /[\s\\]/.test(p)) return L.send(res, 400, { error: 'not relayed' });
  if (h === 'tp' && !/^tee-policy\/(mainnet|devnet)\.json$/.test(p)) return L.send(res, 400, { error: 'not relayed' });
  if (!['GET', 'POST'].includes(req.method)) return L.send(res, 405, { error: 'GET or POST' });
  try {
    const body = req.method === 'POST' ? await rawBody(req) : undefined;
    const headers = { accept: req.headers.accept || '*/*' };
    const ct = req.headers['x-hx-ct']; if (ct) headers['content-type'] = String(ct); else if (body && body.length) headers['content-type'] = 'application/json';
    const r = await L.fetchT(BASE[h]().replace(/\/+$/, '') + '/' + p, { method: req.method, headers, body }, 28000);
    const buf = Buffer.from(await r.arrayBuffer());
    res.statusCode = r.status;
    const rct = r.headers.get('content-type'); if (rct) res.setHeader('content-type', rct);
    res.setHeader('cache-control', h === 'tp' && r.ok ? 'public, max-age=300' : 'no-store');
    return res.end(buf);
  } catch (e) { return L.send(res, 502, { error: 'the ring service did not answer' }); }
};
