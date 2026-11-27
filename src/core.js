// HELUX core: helpers, the ciphertext field behind every page, the reveal switch, Wallet Standard, reveals and tabs.
export const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
export const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const short = (a, n = 4) => a ? a.slice(0, n) + '…' + a.slice(-n) : '';
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const num = (x, d = 2) => x == null || !isFinite(x) ? '—' : (+x).toLocaleString('en-US', { maximumFractionDigits: d });
export const usd = x => x == null || !isFinite(x) ? '—' : '$' + (+x).toLocaleString('en-US', { maximumFractionDigits: x >= 100 ? 0 : 2 });
export const ago = t => { if (!t) return '—'; const s = Date.now() / 1000 - t; return s < 60 ? Math.max(1, Math.floor(s)) + 's ago' : s < 3600 ? Math.floor(s / 60) + 'm ago' : s < 86400 ? Math.floor(s / 3600) + 'h ago' : Math.floor(s / 86400) + 'd ago'; };
export const solscan = (x, kind = 'tx') => `https://solscan.io/${kind}/${x}`;
export const B58 = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
export async function api(path, ms = 15000) { const r = await fetch('/api/' + path, { signal: AbortSignal.timeout(ms) }); const j = await r.json().catch(() => ({ error: 'the server sent something unreadable' })); if (!r.ok || j.error) throw new Error(j.error || r.statusText); return j; }
export function toast(m) { let t = $('#toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; document.body.append(t); } t.innerHTML = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 4800); }
export function copy(text, what = 'copied') { navigator.clipboard.writeText(text).then(() => toast(what)).catch(() => toast('copy failed')); }

// ---------------------------------------------------------------- the field: faint columns of base58 ciphertext drifting down, a few runs redacted
function field() {
  const c = $('#field'); if (!c) return; const g = c.getContext('2d'); const dpr = Math.min(1.5, devicePixelRatio || 1); let w, h, cols = [];
  const A = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz', FS = 13, CW = 26;
  const size = () => { w = innerWidth; h = innerHeight; c.width = w * dpr; c.height = h * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); cols = Array.from({ length: Math.ceil(w / CW) }, (_, i) => ({ x: i * CW + 6, y: Math.random() * h, v: 10 + Math.random() * 26, len: 6 + Math.floor(Math.random() * 16), s: Array.from({ length: 24 }, () => A[Math.floor(Math.random() * 58)]), bar: Math.random() < .16, a: .04 + Math.random() * .06 })); };
  size(); addEventListener('resize', size);
  let last = 0, prev = performance.now();
  const frame = now => {
    requestAnimationFrame(frame); if (document.hidden || now - last < 42) return; const dt = Math.min(.1, (now - prev) / 1000); prev = now; last = now;
    g.clearRect(0, 0, w, h); g.font = `500 ${FS}px JB, monospace`;
    for (const col of cols) {
      if (!RM) col.y += col.v * dt; if (col.y - col.len * FS > h) { col.y = -10; col.bar = Math.random() < .16; }
      if (Math.random() < .08) col.s[Math.floor(Math.random() * col.s.length)] = A[Math.floor(Math.random() * 58)];
      for (let k = 0; k < col.len; k++) {
        const y = col.y - k * FS; if (y < -FS || y > h + FS) continue; const fade = 1 - k / col.len;
        if (col.bar && k > 2 && k < col.len - 2) { g.fillStyle = `rgba(255,106,20,${(col.a * .8 * fade).toFixed(3)})`; g.fillRect(col.x - 2, y - FS + 3, 12, FS - 1); continue; }
        g.fillStyle = k === 0 ? `rgba(255,190,150,${(col.a * 3).toFixed(3)})` : `rgba(247,241,234,${(col.a * fade).toFixed(3)})`; g.fillText(col.s[k % col.s.length], col.x, y);
      }
    }
  };
  requestAnimationFrame(frame);
}

// ---------------------------------------------------------------- reveal: every .red on the page opens, like holding a viewing key
function revealSwitch() {
  const b = $('.uvtog'); if (!b) return; let on = false; try { on = localStorage.getItem('helux:uv') === '1'; } catch (e) { }
  const set = v => { on = v; document.body.classList.toggle('uv', v); b.setAttribute('aria-pressed', v); try { localStorage.setItem('helux:uv', v ? '1' : '0'); } catch (e) { } };
  set(on); b.addEventListener('click', () => { set(!on); toast(on ? 'revealed: this is what your viewing key sees' : 'redacted again'); });
}

// ---------------------------------------------------------------- Wallet Standard: connect, sign a message, sign raw transaction bytes
const wallets = new Map(), subs = new Set();
const reg = { register(...ws) { for (const w of ws) { if (w && w.features && w.features['standard:connect'] && (w.chains || []).some(c => String(c).startsWith('solana:'))) wallets.set(w.name, w); } subs.forEach(f => f()); return () => { }; } };
try { addEventListener('wallet-standard:register-wallet', ({ detail: cb }) => { try { cb(reg); } catch (e) { } }); dispatchEvent(new CustomEvent('wallet-standard:app-ready', { detail: reg })); } catch (e) { }
export const W = { w: null, acc: null, get addr() { return this.acc ? this.acc.address : null; } };
const wsubs = new Set(); export const onWallet = f => { wsubs.add(f); f(W.addr); };
const emit = () => { wsubs.forEach(f => { try { f(W.addr); } catch (e) { } }); paintW(); };
export async function connectTo(name, silent) {
  const w = wallets.get(name); if (!w) throw new Error(name + ' is not installed');
  const r = await w.features['standard:connect'].connect(silent ? { silent: true } : undefined);
  const acc = (r && r.accounts && r.accounts[0]) || (w.accounts && w.accounts[0]); if (!acc) throw new Error('the wallet returned no account');
  W.w = w; W.acc = acc; try { localStorage.setItem('helux:w', name); } catch (e) { }
  const ev = w.features['standard:events']; if (ev) ev.on('change', ({ accounts }) => { if (accounts) { W.acc = accounts[0] || null; if (!W.acc) W.w = null; emit(); } });
  emit(); return acc.address;
}
export async function disconnect() { try { const f = W.w && W.w.features['standard:disconnect']; if (f) await f.disconnect(); } catch (e) { } W.w = null; W.acc = null; try { localStorage.removeItem('helux:w'); } catch (e) { } emit(); }
export async function signMessage(bytes) { if (!W.w) throw new Error('connect a wallet first'); const f = W.w.features['solana:signMessage']; if (!f) throw new Error(W.w.name + " can't sign messages"); const [o] = await f.signMessage({ account: W.acc, message: bytes }); return o.signature; }
export async function signTx(bytes) {
  if (!W.w) throw new Error('connect a wallet first'); const f = W.w.features['solana:signTransaction'];
  if (!f) throw new Error(W.w.name + " can't sign transactions here");
  try { const [o] = await f.signTransaction({ account: W.acc, transaction: bytes, chain: 'solana:mainnet' }); return o.signedTransaction; }
  catch (e) { const m = String(e && e.message || e); if (/version|unsupported|deserial|invalid transaction|parse/i.test(m)) throw new Error(W.w.name + " can't sign Solana's version-1 transactions yet, which private transfers need. nothing was sent."); throw e; }
}
const KNOWN = [['Phantom', 'https://phantom.app/download'], ['Solflare', 'https://solflare.com/download'], ['Backpack', 'https://backpack.app/download']];
export function openPicker() {
  let m = $('#wmodal'); if (!m) { m = document.createElement('div'); m.className = 'modal'; m.id = 'wmodal'; document.body.append(m); m.addEventListener('click', async e => { if (e.target === m || e.target.closest('[data-close]')) return m.classList.remove('on'); const b = e.target.closest('button[data-w],button[data-url]'); if (!b) return; if (b.dataset.url) return open(b.dataset.url, '_blank', 'noopener'); try { await connectTo(b.dataset.w); m.classList.remove('on'); toast('connected ' + short(W.addr)); } catch (er) { toast('not connected: ' + esc(er.message || 'refused')); } }); }
  const have = [...wallets.values()], names = new Set(have.map(w => w.name));
  m.innerHTML = `<div class="box"><h3>connect a wallet</h3><p class="dim" style="margin-top:6px;font-size:14.5px">it signs your transactions. HELUX never sees a key.</p><div class="wl">${have.map(w => `<button type="button" data-w="${esc(w.name)}">${w.icon ? `<img src="${esc(w.icon)}" alt="">` : `<b>${esc(w.name[0])}</b>`}${esc(w.name)}<small>detected</small></button>`).join('')}${KNOWN.filter(([n]) => !names.has(n)).map(([n, u]) => `<button type="button" data-url="${u}"><b>${n[0]}</b>${n}<small>install</small></button>`).join('')}</div><button class="btn btn-g btn-s" style="margin-top:16px;width:100%" type="button" data-close>not now</button></div>`;
  m.classList.add('on');
}
function paintW() { const b = $('#wbtn'); if (!b) return; b.classList.toggle('on', !!W.addr); $('.t', b).textContent = W.addr ? short(W.addr) : 'connect'; }
function walletInit() {
  const b = $('#wbtn'); let armed = 0;
  if (b) b.addEventListener('click', () => { if (!W.addr) return openPicker(); if (Date.now() - armed < 3000) { disconnect(); toast('disconnected'); return; } armed = Date.now(); toast('tap again to disconnect ' + short(W.addr)); });
  let pref = null; try { pref = localStorage.getItem('helux:w'); } catch (e) { }
  if (pref) (async () => { for (let i = 0; i < 12 && !wallets.has(pref); i++) await new Promise(r => setTimeout(r, 200)); if (wallets.has(pref)) connectTo(pref, true).catch(() => { }); })();
  paintW();
}

// ---------------------------------------------------------------- motion helpers
export function reveals(root = document) {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.rv,.sw,.bars', root).forEach(el => io.observe(el));
}
export function spots(root = document) { $$('.spot', root).forEach(el => { if (el.dataset.sp) return; el.dataset.sp = 1; el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); el.style.setProperty('--mx', (e.clientX - r.left) + 'px'); el.style.setProperty('--my', (e.clientY - r.top) + 'px'); }); }); }
export function tabs(el, onPick) {
  if (!el) return; let ind = $('.ind', el); if (!ind) { ind = document.createElement('i'); ind.className = 'ind'; el.prepend(ind); }
  const place = () => { const b = $('button.on', el); if (!b) return; ind.style.left = b.offsetLeft + 'px'; ind.style.top = b.offsetTop + 'px'; ind.style.bottom = 'auto'; ind.style.height = b.offsetHeight + 'px'; ind.style.width = b.offsetWidth + 'px'; };
  el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; $$('button', el).forEach(x => x.classList.toggle('on', x === b)); place(); onPick && onPick(b); });
  addEventListener('resize', place); requestAnimationFrame(place); setTimeout(place, 300); return place;
}
export function countTo(el, to, fmt = v => num(v, 0), ms = 1300) { if (!el) return; if (to == null || !isFinite(to)) { el.textContent = '—'; return; } if (RM) { el.textContent = fmt(to); return; } const from = +(el.dataset.v || 0), t0 = performance.now(); el.dataset.v = to; const st = now => { const u = clamp((now - t0) / ms), e = 1 - Math.pow(1 - u, 3); el.textContent = fmt(from + (to - from) * e); if (u < 1) requestAnimationFrame(st); }; requestAnimationFrame(st); }
export function boot() {
  field(); revealSwitch(); walletInit(); reveals(); spots();
  const top = $('.top'), prog = $('.prog'); const onS = () => { top && top.classList.toggle('solid', scrollY > 20); prog && prog.style.setProperty('--p', clamp(scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)).toFixed(4)); };
  addEventListener('scroll', onS, { passive: true }); onS();
  const path = location.pathname.replace(/\.html$/, '').replace(/\/$/, '') || '/'; $$('.nav a,.sheet a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === path));
  const sh = $('.sheet'), mb = $('.menu'); if (mb && sh) { mb.addEventListener('click', () => sh.classList.add('on')); $('.x', sh).addEventListener('click', () => sh.classList.remove('on')); $$('a', sh).forEach(a => a.addEventListener('click', () => sh.classList.remove('on'))); }
  document.addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (b) copy(b.dataset.c, 'copied'); });
}

// ---------------------------------------------------------------- the ring's live numbers, used by the home page, the ring page and the app
const SEEN = new Set();
export async function liveRing(opts = {}) {
  const set = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
  try {
    const r = await api('ring');
    countTo(document.getElementById('lH'), r.hour); countTo(document.getElementById('lD'), r.day); set('lDs', r.capped ? 'at least, read capped' : 'ring transactions');
    const ch = document.getElementById('ch');
    if (ch) { const max = Math.max(1, ...r.perHour.filter(v => v != null)); ch.innerHTML = r.perHour.map((v, i) => v == null ? `<i class="na" data-n="" style="height:30%;transition-delay:${i * 25}ms"></i>` : `<i data-n="${v}" style="height:${Math.max(2, v / max * 100).toFixed(1)}%;transition-delay:${i * 25}ms"></i>`).join(''); }
    const s = document.getElementById('sigs'); if (s) { s.innerHTML = r.last.length ? r.last.map(x => `<a class="${SEEN.size && !SEEN.has(x.sig) ? 'new' : ''}" href="${solscan(x.sig)}" target="_blank" rel="noopener" title="${esc(x.sig)}"><span>${esc(short(x.sig, 10))}</span><span class="sl">${x.slot ? 'slot ' + num(x.slot, 0) : ''}</span><span class="faint">${ago(x.t)}</span><span class="uv">↗</span></a>`).join('') : '<a><span class="faint">no ring transactions in the window read</span></a>'; r.last.forEach(x => SEEN.add(x.sig)); }
    set('prog', short(r.program, 6)); const pl = document.getElementById('progL'); if (pl) pl.href = solscan(r.program, 'account');
    opts.onRing && opts.onRing(r);
  } catch (e) {
    set('lH', '—'); set('lD', '—'); const s = document.getElementById('sigs'); if (s) s.innerHTML = `<a><span class="faint">the chain isn't answering right now. it retries on its own.</span></a>`;
    opts.onRing && opts.onRing(null, e);
  }
  try { const n = await api('net'); set('lS', num(n.slot, 0)); set('lT', n.tps ? num(n.tps, 0) + ' transactions / s' : 'live'); set('lP', n.sol ? '$' + num(n.sol, 2) : '—'); } catch (e) { set('lS', '—'); set('lT', 'not answering'); set('lP', '—'); }
}
