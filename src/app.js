// HELUX app pages: the private wallet, the live ring, the wallet scanner, the docs and the 404, one module on <body data-page>.
import { $, $$, esc, short, num, usd, ago, solscan, B58, api, toast, copy, boot, tabs, liveRing, W, onWallet, openPicker, signMessage, signTx, countTo } from './core.js';
boot();
const PAGE = document.body.dataset.page;
const SOLM = 'So11111111111111111111111111111111111111112', SYS = '11111111111111111111111111111111', HSOL = 'he1iusmfkpAdwvxLNGV8Y1iSbj4rUy6yMhEA3fotn9A';
const human = e => { const m = String((e && e.message) || e || ''); if (/reject|denied|cancel|declin/i.test(m)) return 'you cancelled it in your wallet. nothing was sent.'; if (/RECIPIENT_NOT_REGISTERED/i.test(m)) return "they don't have a private wallet yet, so a seal can't reach them. unshield to them instead (that one is public)."; if (/timeout|abort/i.test(m)) return 'that took too long. check your wallet, then try again.'; if (/WALLET_SYNC|fetch|network|502/i.test(m)) return "couldn't reach the ring's indexer right now. press sync to try again."; return m.replace(/\.$/, '') + '.'; };
const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); };
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function rpc(method, params) { const r = await fetch('/api/rpc', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }) }); const j = await r.json(); if (j.error) throw new Error(j.error.message || 'rpc error'); return j.result; }
async function sendSigned(bytes, onStep) {
  onStep && onStep('sending to Solana…'); const sig = await rpc('sendTransaction', [b64(bytes), { encoding: 'base64', preflightCommitment: 'confirmed', maxRetries: 3 }]);
  for (let k = 0; k < 45; k++) { const s = (await rpc('getSignatureStatuses', [[sig], { searchTransactionHistory: true }])).value[0]; if (s && s.err) throw new Error('the transaction failed onchain: ' + JSON.stringify(s.err)); if (s && /confirmed|finalized/.test(s.confirmationStatus || '')) return { sig, slot: s.slot }; await new Promise(r => setTimeout(r, 900)); }
  throw new Error('not confirmed yet. check it on solscan: ' + sig);
}
let RINGS = null; const rings = () => RINGS || (RINGS = (async () => { const p = '/assets/js/rings.js'; const m = await import(p); const c = await api('config'); m.setup(c); return m; })());

// ================================================================ /app: the private wallet
function appPage() {
  let priv = null, bals = [], hold = { sol: 0, lamports: 0, tokens: [] }, act = 'shield', shown = false; const dec = { [SYS]: 9, SOL: 9 }, sym = { [SYS]: 'SOL', SOL: 'SOL' };
  const q = new URLSearchParams(location.search), sealTo = q.get('seal');
  const S = (id, ok, txt) => { $('#' + id).classList.toggle('ok', !!ok); if (txt != null) $('#' + id + 'p').innerHTML = txt; };
  const msg = (t, k = '') => { const m = $('#fMsg'); m.className = 'msg ' + k; m.innerHTML = t; };
  const subs = { shield: 'move a coin from your wallet into the ring. <b class="uv">public:</b> your wallet, the coin and the amount going in.', seal: 'send privately to another private wallet. <b class="uv">hidden:</b> the coin and the amount. the two wallets stay visible.', unshield: 'take a coin out of the ring to any wallet. <b class="uv">public:</b> the amount coming out and where it goes.', stash: 'swap SOL for hSOL on Jupiter, then shield the hSOL. it keeps earning staking yield inside the ring.' };
  const fmtAmt = (raw, d) => { const s = BigInt(raw), D = 10n ** BigInt(d), w = s / D, f = (s % D).toString().padStart(d, '0').replace(/0+$/, '').slice(0, 6); return w.toLocaleString('en-US') + (f ? '.' + f : ''); };
  const toRaw = (v, d) => { const [a, b = ''] = String(v).trim().replace(',', '.').split('.'); if (!/^\d*$/.test(a) || !/^\d*$/.test(b)) return null; return BigInt(a || '0') * 10n ** BigInt(d) + BigInt((b + '0'.repeat(d)).slice(0, d) || '0'); };
  async function decimalsOf(m) { if (dec[m] != null) return dec[m]; try { const r = await rpc('getAccountInfo', [m, { encoding: 'jsonParsed' }]); dec[m] = r.value.data.parsed.info.decimals; } catch (e) { dec[m] = 9; } return dec[m]; }
  function opts() {
    const sel = $('#fAsset');
    if (act === 'shield') sel.innerHTML = `<option value="SOL">SOL · ${num(hold.sol, 4)}</option>` + hold.tokens.map(t => `<option value="${esc(t.mint)}">${esc(t.sym)} · ${num(t.ui, 4)}</option>`).join('');
    else if (act === 'stash') sel.innerHTML = `<option value="SOL">SOL → hSOL · ${num(hold.sol, 4)}</option>`;
    else sel.innerHTML = bals.length ? bals.map(b => `<option value="${esc(b.mint)}">${esc(sym[b.mint] || short(b.mint))} · private</option>`).join('') : '<option value="">no private balance yet</option>';
    $('#fToW').classList.toggle('hide', !(act === 'seal' || act === 'unshield'));
    $('#fGo').textContent = act; $('#aSub').innerHTML = subs[act]; summary();
  }
  function summary() {
    const v = $('#fAmt').value || '0', a = $('#fAsset').selectedOptions[0], n = a ? a.textContent.split(' · ')[0] : '';
    const L = { shield: [`<div>your wallet sends <b>${esc(v)} ${esc(n)}</b> into the ring <span class="faint">(public)</span></div>`, '<div>from then on, what you hold inside is <b>ciphertext</b></div>'], seal: [`<div><b>${esc(v)} ${esc(n)}</b> moves inside the ring <span class="faint">(hidden)</span></div>`, `<div>the chain sees <b>your wallet</b> and <b>${$('#fTo').value ? esc(short($('#fTo').value)) : 'theirs'}</b></div>`], unshield: [`<div><b>${esc(v)} ${esc(n)}</b> leaves the ring to <b>${$('#fTo').value ? esc(short($('#fTo').value)) : 'a wallet'}</b> <span class="faint">(public)</span></div>`, '<div>what stays inside stays ciphertext</div>'], stash: [`<div>swap <b>${esc(v)} SOL</b> for hSOL on Jupiter <span class="faint">(public)</span></div>`, '<div>then shield the hSOL, so the stash earns in private</div>'] };
    $('#fSum').innerHTML = L[act].map(x => x.replace(/^<div>/, '<div><span>').replace(/<\/div>$/, '</span></div>')).join('');
  }
  async function loadHold() { if (!W.addr) return; try { hold = await api('holdings?addr=' + W.addr); hold.tokens.forEach(t => { dec[t.mint] = t.decimals; sym[t.mint] = t.sym; }); opts(); } catch (e) { msg("couldn't read your wallet's coins right now. try again in a moment.", 'err'); } }
  async function renderBals() {
    const el = $('#bal'); if (!priv) return;
    if (!bals.length) { el.innerHTML = '<div class="empty"><b>nothing shielded yet.</b>shield a coin to see it here.</div>'; return; }
    const rows = []; for (const b of bals) { const m = b.mint === SYS ? 'SOL' : b.mint, d = await decimalsOf(b.mint); rows.push(`<div class="row"><span class="ic">${esc((sym[b.mint] || '?').slice(0, 3))}</span><div style="min-width:0"><b>${esc(sym[b.mint] || short(b.mint))}</b><small>${b.mint === SYS ? 'native SOL' : esc(short(m, 6))}</small></div><span class="amt"><span class="red${shown ? ' open' : ''}">${esc(fmtAmt(b.amount, d))}</span></span></div>`); }
    el.innerHTML = rows.join('');
  }
  async function doSync(slot) { const R = await rings(); $('#bSync').classList.add('busy'); try { bals = await R.sync(slot); await renderBals(); opts(); } catch (e) { toast('sync failed: ' + esc(human(e))); if (!bals.length) $('#bal').innerHTML = '<div class="empty"><b>not synced yet.</b>press sync to read your private balances.</div>'; } finally { $('#bSync').classList.remove('busy'); } }
  // step 1
  $('#b1').addEventListener('click', () => W.addr ? toast('connected ' + short(W.addr)) : openPicker());
  onWallet(a => { S('s1', !!a, a ? `connected: <b class="mono">${short(a, 6)}</b>` : 'Phantom, Solflare or Backpack.'); $('#b1').textContent = a ? 'connected' : 'connect'; if (a) loadHold(); else { priv = null; bals = []; S('s2', false); S('s3', false); $('#bal').innerHTML = '<div class="empty"><b>no private wallet yet.</b>make one in step 2.</div>'; $('#pAddr').textContent = '—'; $('#b2').textContent = 'sign'; } });
  // step 2
  $('#b2').addEventListener('click', async () => {
    if (!W.addr) { openPicker(); return toast('connect a wallet first'); }
    const b = $('#b2'); b.classList.add('busy');
    try { const R = await rings(); const bytes = R.derivationMessage(W.addr); const sig = await signMessage(bytes); priv = await R.derive(W.addr, sig);
      S('s2', true, `private address: <b class="mono">${short(priv, 6)}</b>`); $('#pAddr').textContent = short(priv, 6); $('#bLink').disabled = false; $('#bReveal').disabled = false; b.textContent = 'done';
      toast('your private wallet is ready. it lives in this tab only.'); doSync(); }
    catch (e) { toast(esc(human(e))); } finally { b.classList.remove('busy'); }
  });
  // step 3
  $('#b3').addEventListener('click', async () => {
    if (!priv) return toast('make your private wallet first (step 2)'); const b = $('#b3'); b.classList.add('busy');
    try { const R = await rings(); const tx = await R.buildRegister(); if (!tx) { S('s3', true, 'already registered. anyone can seal to you.'); b.textContent = 'done'; return; }
      const signed = await signTx(unb64(tx)); const { sig } = await sendSigned(signed); S('s3', true, `registered. <a class="uv" href="${solscan(sig)}" target="_blank" rel="noopener">see it ↗</a>`); b.textContent = 'done'; }
    catch (e) { toast(esc(human(e))); } finally { b.classList.remove('busy'); }
  });
  // actions
  tabs($('#aTabs'), b => { act = b.dataset.a; opts(); msg(''); });
  $('#fAmt').addEventListener('input', summary); $('#fTo').addEventListener('input', summary); $('#fAsset').addEventListener('change', summary);
  $('#fMax').addEventListener('click', async () => { const m = $('#fAsset').value; if (act === 'shield' || act === 'stash') { if (m === 'SOL') $('#fAmt').value = Math.max(0, hold.sol - 0.01).toFixed(4); else { const t = hold.tokens.find(t => t.mint === m); if (t) $('#fAmt').value = t.ui; } } else { const b = bals.find(b => b.mint === m); if (b) $('#fAmt').value = fmtAmt(b.amount, await decimalsOf(m)).replace(/,/g, ''); } summary(); });
  $('#fGo').addEventListener('click', async () => {
    if (!W.addr) { openPicker(); return msg('connect a wallet first', 'err'); }
    if (act !== 'stash' && !priv) return msg('make your private wallet first (step 2)', 'err');
    const m = $('#fAsset').value, to = $('#fTo').value.trim(); if (!m) return msg('there is nothing to send yet', 'err');
    if ((act === 'seal' || act === 'unshield') && !B58.test(to)) return msg('paste the wallet address it goes to', 'err');
    const mint = m === 'SOL' ? SYS : m, d = m === 'SOL' ? 9 : await decimalsOf(m), raw = toRaw($('#fAmt').value, d);
    if (!raw || raw <= 0n) return msg('enter an amount', 'err');
    const go = $('#fGo'); go.classList.add('busy'); go.disabled = true; msg('building the transaction…');
    try {
      const R = await rings(); let tx;
      if (act === 'stash') {
        if (!priv) throw new Error('make your private wallet first (step 2), so the hSOL has somewhere to go');
        msg('getting a Jupiter quote for hSOL…'); const qr = await (await fetch(`https://lite-api.jup.ag/swap/v1/quote?inputMint=${SOLM}&outputMint=${HSOL}&amount=${raw}&slippageBps=50`)).json(); if (!qr || !qr.outAmount) throw new Error('no route to hSOL right now');
        const sw = await (await fetch('https://lite-api.jup.ag/swap/v1/swap', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ quoteResponse: qr, userPublicKey: W.addr, wrapAndUnwrapSol: true, dynamicComputeUnitLimit: true, prioritizationFeeLamports: 'auto' }) })).json(); if (!sw.swapTransaction) throw new Error('Jupiter could not build the swap');
        msg('approve the swap in your wallet…'); const s1 = await sendSigned(await signTx(unb64(sw.swapTransaction)), t => msg(t)); msg(`swapped. <a href="${solscan(s1.sig)}" target="_blank" rel="noopener">see it ↗</a> now shielding the hSOL…`);
        await loadHold(); const h = hold.tokens.find(t => t.mint === HSOL); if (!h) throw new Error('the hSOL has not shown up in your wallet yet. shield it from the shield tab in a moment.');
        tx = await R.buildShield({ mint: HSOL, amount: h.raw, account: h.account, program: h.program });
      } else if (act === 'shield') { const t = hold.tokens.find(t => t.mint === m); tx = await R.buildShield(m === 'SOL' ? { mint: 'SOL', amount: raw } : { mint, amount: raw, account: t.account, program: t.program }); }
      else if (act === 'seal') tx = await R.buildSeal({ to, mint, amount: raw });
      else { const t = hold.tokens.find(t => t.mint === m); tx = await R.buildUnshield({ to, mint, amount: raw, program: t && t.program }); }
      msg('approve it in your wallet…'); const signed = await signTx(unb64(tx)); const { sig, slot } = await sendSigned(signed, t => msg(t));
      msg(`done. <a href="${solscan(sig)}" target="_blank" rel="noopener">see it on solscan ↗</a> (the amount ${act === 'seal' ? "won't show there" : 'shows there, as it should'})`, 'ok');
      $('#fAmt').value = ''; summary(); await doSync(slot); loadHold();
    } catch (e) { msg(esc(human(e)), 'err'); } finally { go.classList.remove('busy'); go.disabled = false; }
  });
  $('#bSync').addEventListener('click', () => priv ? doSync() : toast('make your private wallet first'));
  $('#bReveal').addEventListener('click', () => { shown = !shown; $$('#bal .red').forEach(r => r.classList.toggle('open', shown)); $('#bReveal').textContent = shown ? 'redact again' : 'reveal amounts'; });
  $('#bLink').addEventListener('click', () => W.addr && copy(`${location.origin}/app?seal=${W.addr}`, 'seal link copied'));
  if (sealTo && B58.test(sealTo)) { $$('#aTabs button').find(b => b.dataset.a === 'seal').click(); $('#fTo').value = sealTo; summary(); toast('ready to seal to ' + short(sealTo)); }
  opts();
  api('ring').then(r => { $('#rS').innerHTML = '<span class="uv">live</span>'; $('#rH').textContent = num(r.hour, 0) + ' transactions'; }).catch(() => { $('#rS').textContent = 'not answering'; $('#rH').textContent = '—'; });
}

// ================================================================ /scan
function scanPage() {
  const out = $('#sOut'), m = (t, k = '') => { const e = $('#sMsg'); e.className = 'msg ' + k; e.innerHTML = t; };
  async function run(addr) {
    if (!B58.test(addr)) return m("that isn't a Solana address", 'err'); m('reading the chain…'); $('#sGo').classList.add('busy');
    try {
      const r = await api('scan?addr=' + addr, 25000); m('');
      out.innerHTML = `<div class="lay" style="margin-top:22px"><div class="card pane rv in"><h3>what anyone can read</h3><p class="sub mono">${esc(r.address)}</p>
        <div class="kv"><span>SOL balance</span><b>${num(r.sol, 4)} SOL${r.solUsd != null ? ' · ' + usd(r.solUsd) : ''}</b></div>
        <div class="kv"><span>everything priced</span><b>${usd(r.usd)}</b></div>
        <div class="kv"><span>coins held</span><b>${num(r.tokens, 0)}</b></div>
        <div class="kv"><span>transactions</span><b>${num(r.txs, 0)}${r.txCapped ? '+' : ''}</b></div>
        <div class="kv"><span>first seen</span><b>${r.firstSeen ? new Date(r.firstSeen * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—'}</b></div>
        <div class="kv"><span>last active</span><b>${ago(r.lastSeen)}</b></div>
        <div class="kv"><span>touched the ring</span><b>${r.ring.touched ? r.ring.touched + ' times in its last ' + num(r.ring.window, 0) + ' ring transactions' : 'not in the last ' + num(r.ring.window, 0) + ' ring transactions'}</b></div>
        ${r.top.length ? '<h3 style="margin-top:22px;font-size:17px">biggest holdings, public to anyone</h3>' + r.top.map(t => `<div class="kv"><span>${esc(t.sym)}</span><b>${num(t.amount, 2)} · ${usd(t.usd)}</b></div>`).join('') : ''}
        </div><div class="card pane rv in"><h3>what HELUX would hide</h3><p class="sub">shielded in a ring, these become ciphertext only your viewing key reads.</p>
        <div class="kv"><span>how much you hold inside</span><b><span class="red">${num(r.sol, 4)} SOL</span></b></div>
        <div class="kv"><span>which coins you hold inside</span><b><span class="red">${num(r.tokens, 0)} coins</span></b></div>
        <div class="kv"><span>what you send privately</span><b><span class="red">every amount</span></b></div>
        <div class="kv"><span>who you are</span><b class="faint">still public</b></div>
        <div style="margin-top:16px"><a class="btn btn-p btn-s" href="/app">shield something</a></div></div></div>`;
    } catch (e) { m("the chain isn't answering right now: " + esc(e.message), 'err'); } finally { $('#sGo').classList.remove('busy'); }
  }
  $('#sGo').addEventListener('click', () => run($('#sIn').value.trim())); $('#sIn').addEventListener('keydown', e => { if (e.key === 'Enter') run($('#sIn').value.trim()); });
  $('#sMe').addEventListener('click', () => { if (!W.addr) return openPicker(); $('#sIn').value = W.addr; run(W.addr); });
  const pre = new URLSearchParams(location.search).get('addr'); if (pre) { $('#sIn').value = pre; run(pre); }
}

// ================================================================ /docs
function docsPage() { const links = $$('.toc a'), map = new Map(links.map(a => [a.getAttribute('href').slice(1), a])); const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { links.forEach(a => a.classList.remove('on')); const a = map.get(e.target.id); a && a.classList.add('on'); } }), { rootMargin: '-15% 0px -75% 0px' }); $$('.doc h2[id]').forEach(h => io.observe(h)); }

({ app: appPage, rings: () => { liveRing(); setInterval(liveRing, 30000); }, scan: scanPage, docs: docsPage })[PAGE]?.();
