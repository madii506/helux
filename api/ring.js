// the Privacy Rings program, live: how many transactions touched it, hour by hour, and the latest few. Nothing here decrypts anything.
const L = require('./_lib');
let cache = null, at = 0;
module.exports = async (req, res) => {
  const CC = 'public, max-age=20, s-maxage=30, stale-while-revalidate=600';
  try {
    if (cache && Date.now() - at < 25000) return L.send(res, 200, cache, CC);
    const now = Math.floor(Date.now() / 1000), t0 = Date.now(); let sigs = [], before = null, complete = false;
    for (let p = 0; p < 4; p++) {
      if (p && Date.now() - t0 > 9000) break;
      const batch = (await L.rpc('getSignaturesForAddress', [L.RING, before ? { limit: 1000, before } : { limit: 1000 }])) || [];
      sigs = sigs.concat(batch); const last = batch[batch.length - 1];
      if (batch.length < 1000 || !last || !last.blockTime || now - last.blockTime >= 86400) { complete = true; break; }
      before = last.signature;
    }
    const ok = sigs.filter(s => !s.err), oldest = sigs.length ? sigs[sigs.length - 1].blockTime : null;
    const within = sec => ok.filter(s => s.blockTime && now - s.blockTime < sec).length;
    const perHour = Array.from({ length: 24 }, (_, i) => { const from = now - (24 - i) * 3600, to = from + 3600; if (!complete && oldest != null && oldest > from) return null; return ok.filter(s => s.blockTime && s.blockTime >= from && s.blockTime < to).length; });
    cache = { program: L.RING, hour: within(3600), day: within(86400), capped: !complete, perHour, last: ok.slice(0, 8).map(s => ({ sig: s.signature, t: s.blockTime, slot: s.slot })), at: Date.now() }; at = Date.now();
    L.send(res, 200, cache, CC);
  } catch (e) { L.send(res, 502, { error: String(e.message || e) }); }
};
