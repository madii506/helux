// a narrow JSON-RPC relay for the in-browser Privacy Rings SDK, so the browser never needs an RPC key.
// Only the methods the SDK and the app use pass through; anything else is refused.
const L = require('./_lib');
const OK = new Set(['getLatestBlockhash', 'getAccountInfo', 'getMultipleAccounts', 'getSignatureStatuses', 'sendTransaction', 'simulateTransaction', 'getSlot', 'getBalance', 'getTokenAccountsByOwner', 'getMinimumBalanceForRentExemption', 'getFeeForMessage', 'getRecentPrioritizationFees', 'getEpochInfo', 'getBlockHeight', 'getProgramAccounts', 'getTokenAccountBalance', 'getTransaction', 'isBlockhashValid', 'getGenesisHash', 'getVersion', 'getHealth']);
const body = req => new Promise(ok => { if (req.body) return ok(typeof req.body === 'string' ? req.body : JSON.stringify(req.body)); let d = ''; req.on('data', c => { d += c; if (d.length > 300000) req.destroy(); }); req.on('end', () => ok(d)); });
module.exports = async (req, res) => {
  if (req.method !== 'POST') return L.send(res, 405, { error: 'POST only' });
  let j; try { j = JSON.parse(await body(req)); } catch (e) { return L.send(res, 400, { error: 'bad json' }); }
  const calls = Array.isArray(j) ? j : [j];
  if (calls.length > 20 || calls.some(c => !c || !OK.has(c.method))) return L.send(res, 403, { jsonrpc: '2.0', id: (calls[0] || {}).id ?? null, error: { code: -32601, message: 'method not allowed here' } });
  let last;
  for (const url of L.RPCS()) {
    try { const r = await L.fetchT(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(j) }, 20000); const t = await r.text(); res.statusCode = r.status; res.setHeader('content-type', 'application/json'); res.setHeader('cache-control', 'no-store'); return res.end(t); }
    catch (e) { last = e; }
  }
  L.send(res, 502, { jsonrpc: '2.0', id: (calls[0] || {}).id ?? null, error: { code: -32000, message: String(last && last.message || 'no rpc') } });
};
