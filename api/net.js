// Solana right now: slot, transactions per second, epoch, SOL price
const L = require('./_lib');
const SOL = 'So11111111111111111111111111111111111111112';
module.exports = async (req, res) => {
  try {
    const [slot, perf, ep] = await Promise.all([L.rpc('getSlot'), L.rpc('getRecentPerformanceSamples', [4]).catch(() => []), L.rpc('getEpochInfo').catch(() => null)]);
    const tps = perf && perf.length ? perf.reduce((a, p) => a + p.numTransactions / p.samplePeriodSecs, 0) / perf.length : null;
    let sol = null; try { sol = (await L.prices([SOL]))[SOL] || null; } catch (e) { }
    L.send(res, 200, { slot, tps, sol, epoch: ep && ep.epoch, epochPct: ep ? ep.slotIndex / ep.slotsInEpoch : null }, 'public, max-age=10, s-maxage=15');
  } catch (e) { L.send(res, 502, { error: String(e.message || e) }); }
};
