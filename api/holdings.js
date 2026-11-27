// the connected wallet's coins, so the app can offer them for shielding: mint, amount, decimals, token program, account, symbol
const L = require('./_lib');
const TOKEN = 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA', T22 = 'TokenzQdBNbLqP5VEhdkAS6EPFLC1PE6TbtDAy3ByQSm';
module.exports = async (req, res) => {
  const addr = new URL(req.url, 'http://x').searchParams.get('addr');
  if (!L.isAddr(addr)) return L.send(res, 400, { error: 'that is not a Solana address' });
  try {
    const [bal, a, b] = await Promise.all([L.rpc('getBalance', [addr]), L.rpc('getTokenAccountsByOwner', [addr, { programId: TOKEN }, { encoding: 'jsonParsed' }]).catch(() => ({ value: [] })), L.rpc('getTokenAccountsByOwner', [addr, { programId: T22 }, { encoding: 'jsonParsed' }]).catch(() => ({ value: [] }))]);
    const list = [];
    for (const [arr, prog] of [[a.value, TOKEN], [b.value, T22]]) for (const v of arr) { const i = v.account.data.parsed.info, t = i.tokenAmount; if (+t.amount > 0) list.push({ mint: i.mint, account: v.pubkey, raw: t.amount, decimals: t.decimals, ui: +t.uiAmount, program: prog }); }
    list.sort((x, y) => y.ui - x.ui); const top = list.slice(0, 30), meta = {};
    try { if (top.length) for (const t of await L.jup('/tokens/v2/search?query=' + top.map(t => t.mint).join(','))) meta[t.id] = t; } catch (e) { }
    top.forEach(t => { t.sym = (meta[t.mint] && meta[t.mint].symbol) || t.mint.slice(0, 4) + '…'; });
    L.send(res, 200, { sol: bal.value / 1e9, lamports: bal.value, tokens: top });
  } catch (e) { L.send(res, 502, { error: String(e.message || e) }); }
};
