// HELUX home: the live world, the redacted word that opens, the inspector, three tool animations, the viewing-key
// ledger, the ring diagram in step with its four steps, the ring's live numbers, questions, and the closing mark.
import { $, $$, RM, esc, clamp, num, boot, liveRing } from './core.js';
import { startWorld } from './world.js';

boot();
const DPR = Math.min(2, devicePixelRatio || 1);
function stage(cv, draw, ms = 16) {
  if (!cv) return; const g = cv.getContext('2d'); let w = 0, h = 0, on = false, t0 = performance.now(), last = 0;
  const size = () => { const r = cv.getBoundingClientRect(); w = r.width; h = r.height; cv.width = Math.max(1, w * DPR); cv.height = Math.max(1, h * DPR); g.setTransform(DPR, 0, 0, DPR, 0, 0); };
  size(); addEventListener('resize', size); new IntersectionObserver(es => es.forEach(e => on = e.isIntersecting), { rootMargin: '80px' }).observe(cv);
  const fr = now => { requestAnimationFrame(fr); if (!on || document.hidden || now - last < ms) return; last = now; g.clearRect(0, 0, w, h); draw(g, w, h, RM ? 1.2 : (now - t0) / 1000); };
  requestAnimationFrame(fr);
}
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const ease = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
const OR = '#ff6a14', OR2 = '#ffc39b', INK = '#f7f1ea', FA = '#8b8193';
const redbar = (g, x, y, w, h) => { g.fillStyle = '#22161f'; rr(g, x, y, w, h, 3); g.fill(); g.strokeStyle = 'rgba(255,106,20,.45)'; g.lineWidth = 1; g.stroke(); g.save(); rr(g, x, y, w, h, 3); g.clip(); g.strokeStyle = 'rgba(255,106,20,.14)'; for (let i = -h; i < w; i += 6) { g.beginPath(); g.moveTo(x + i, y + h); g.lineTo(x + i + h, y); g.stroke(); } g.restore(); };

// ---------------------------------------------------------------- intro + hero: the world wakes, the X assembles, enter glides into the site
{
  const cv = $('#world'), html = document.documentElement, intro = $('#intro'); let ok = false, world = null;
  try { const gl = cv.getContext('webgl2') || cv.getContext('webgl'); ok = !!gl; } catch (e) { }
  let seen = false; try { seen = sessionStorage.getItem('helux:intro') === '1'; } catch (e) { }
  const play = !!(ok && !RM && intro && (/[?&]intro\b/.test(location.search) || (!seen && scrollY < 40 && !location.hash)));
  let entered = false, locked = false, readyAt = 0;
  const h1 = $('#h1'), copy = $('#hcopy');
  const heroIn = () => {
    $$('#hcopy .rv').forEach(e => { e.classList.remove('in'); void e.offsetWidth; e.classList.add('in'); });
    if (RM) return; h1.style.transition = 'none'; h1.style.opacity = 0; h1.style.transform = 'translateY(22px)'; void h1.offsetWidth;
    h1.style.transition = 'opacity 1.1s cubic-bezier(.2,.8,.2,1),transform 1.2s cubic-bezier(.2,.8,.2,1)'; h1.style.opacity = 1; h1.style.transform = 'none';
  };
  const reveal = () => { html.classList.add('hx-enter'); html.classList.remove('hx-intro'); heroIn(); setTimeout(() => html.classList.remove('hx-enter'), 1500); };
  const finish = () => { intro.classList.add('gone'); html.classList.remove('hx-intro'); };
  const enter = () => {
    if (entered || !play) return; entered = true; try { sessionStorage.setItem('helux:intro', '1'); } catch (e) { }
    intro.classList.add('out'); world && world.enter(); if (locked) setTimeout(reveal, 650);
  };
  if (play) {
    html.classList.add('hx-intro');
    $('#ienter').addEventListener('click', e => { e.stopPropagation(); enter(); });
    intro.addEventListener('click', enter);
    addEventListener('keydown', e => { if (html.classList.contains('hx-intro') && /^(Enter| |Escape)$/.test(e.key)) { e.preventDefault(); enter(); } });
    addEventListener('wheel', () => { if (html.classList.contains('hx-intro')) enter(); }, { passive: true });
    addEventListener('touchmove', () => { if (html.classList.contains('hx-intro')) enter(); }, { passive: true });
    setTimeout(() => { if (!readyAt) intro.classList.add('lit'); }, 2600);
    setTimeout(() => { if (!locked) { locked = true; entered = true; intro.classList.add('out'); reveal(); setTimeout(finish, 700); } }, 12000);
  } else if (intro) { intro.classList.add('lit', 'quick'); setTimeout(() => intro.classList.add('gone'), 450); }
  if (ok) { try { world = startWorld(cv, { reduced: RM, intro: play,
    onReady: () => { readyAt = performance.now(); intro && intro.classList.add('lit'); },
    onLock: () => { locked = true; if (entered) setTimeout(reveal, 650); else intro.classList.add('show'); },
    onDone: finish }); } catch (e) { cv.style.display = 'none'; if (play) { reveal(); finish(); } } } else cv.style.display = 'none';
  if (!play && !RM) { h1.style.opacity = 0; h1.style.transform = 'translateY(18px)'; h1.style.transition = 'opacity 1s cubic-bezier(.2,.8,.2,1),transform 1.1s cubic-bezier(.2,.8,.2,1)'; requestAnimationFrame(() => setTimeout(() => { h1.style.opacity = 1; h1.style.transform = 'none'; }, 150)); }
  const mq = $('#marq'); mq.innerHTML += mq.innerHTML;
  const hero = $('#top'), dv = $('#dive'), cue = $('.hero .cue');
  const onScroll = () => {
    if (RM) return; const span = hero.offsetHeight - innerHeight, p = span > 0 ? clamp(-hero.getBoundingClientRect().top / span) : 0;
    world && world.dive && world.dive(p);
    const a = clamp(p / .3); copy.style.opacity = (1 - a).toFixed(3); copy.style.transform = a ? `translateY(${(-a * 70).toFixed(1)}px)` : '';
    copy.style.pointerEvents = a > .6 ? 'none' : ''; dv.style.opacity = clamp((p - .84) / .16).toFixed(3); if (cue) cue.style.opacity = (1 - clamp(p / .08)).toFixed(3);
  };
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); onScroll();
}

// ---------------------------------------------------------------- 01 two receipts: static, the private lines are sealed in the markup

// ---------------------------------------------------------------- 02 the tool stage: one big machine at a time, cycling, or the one you pick
const coin = (g, x, y, r, t, c1 = '#ffcf7a', c2 = '#b86a16', tx = '#5a3000') => { g.fillStyle = c2; g.beginPath(); g.arc(x, y + r * .12, r, 0, 6.29); g.fill(); g.fillStyle = c1; g.beginPath(); g.arc(x, y, r, 0, 6.29); g.fill(); g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, r * .74, 0, 6.29); g.stroke(); g.fillStyle = tx; g.font = `700 ${Math.round(r * .52)}px JB`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x, y + 1); g.textBaseline = 'alphabetic'; };
const chip = (g, x, y, t, col, bg = 'rgba(11,9,22,.85)') => { g.font = F(12, 500, 'JB'); const w = g.measureText(t).width + 18; g.fillStyle = bg; rr(g, x - w / 2, y - 11 * LF, w, 22 * LF, 6); g.fill(); g.strokeStyle = col; g.globalAlpha *= .55; g.lineWidth = 1; g.stroke(); g.globalAlpha /= .55; g.fillStyle = col; g.textAlign = 'center'; g.fillText(t, x, y + 4 * LF); };
const WARN = '#ffd27a'; let LF = 1, NW = false, HW = 350; const F = (n, w = 500, f = 'JB') => `${w} ${Math.round(n * LF)}px ${f}`;
function portal(g, cy, rx, ry, a0, a1, t) {
  g.save(); g.strokeStyle = 'rgba(255,106,20,.22)'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(0, cy, rx + 30, ry + 9, 0, a0, a1); g.stroke();
  g.strokeStyle = OR; g.lineWidth = 4; g.shadowColor = 'rgba(255,106,20,.85)'; g.shadowBlur = 24; g.beginPath(); g.ellipse(0, cy, rx, ry, 0, a0, a1); g.stroke(); g.shadowBlur = 0;
  for (let i = 0; i < 22; i++) { const a = ((i / 22 * 6.283 + t * .5) % 6.283 + 6.283) % 6.283; if (a < a0 || a > a1) continue; g.fillStyle = `rgba(255,196,140,${(.45 + .45 * Math.sin(t * 3 + i)).toFixed(2)})`; g.fillRect(Math.cos(a) * rx - 2.5, cy + Math.sin(a) * ry - 2.5, 5, 5); }
  g.restore();
}
function drawShield(g, lt, t) {
  const T = 2.3, n = Math.floor(lt / T), u = (lt % T) / T, cy = 0, k = n % 5, PR = NW ? 170 : 210;
  for (let i = 0; i < k; i++) redbar(g, -80, 168 - i * 20, 160, 14);
  g.fillStyle = FA; g.font = F(13, 500, 'JB'); g.textAlign = 'center'; g.fillText('your balance, as ciphertext', 0, 212);
  { const hg = g.createRadialGradient(0, cy, 4, 0, cy, 210); hg.addColorStop(0, 'rgba(255,120,40,.34)'); hg.addColorStop(.55, 'rgba(120,30,10,.22)'); hg.addColorStop(1, 'rgba(10,6,14,.0)'); g.fillStyle = hg; g.beginPath(); g.ellipse(0, cy, PR - 2, 54, 0, 0, 6.29); g.fill(); }
  portal(g, cy, PR, 56, Math.PI, Math.PI * 2, t);
  if (u < .52) { const e = Math.pow(u / .52, 1.8), y = -205 + (cy + 205) * e, a = 1 - clamp((u - .4) / .12); if (e > .15) { g.strokeStyle = 'rgba(255,207,122,.35)'; g.lineWidth = 2; for (const dx of [-22, 0, 22]) { g.beginPath(); g.moveTo(dx, y - 48 - e * 40); g.lineTo(dx, y - 44); g.stroke(); } } coin(g, 0, y, 38, 'SOL'); g.globalAlpha = a; g.fillStyle = INK; g.font = F(17, 600, 'Disp'); g.textAlign = 'left'; g.fillText('2.5 SOL', 54, y - 2); chip(g, 88, y + 22, 'public', WARN); g.globalAlpha = 1; }
  else { const e = ease((u - .52) / .48), y = cy + 14 + (168 - k * 20 - cy - 14) * e, wd = 64 + 96 * e; g.globalAlpha = clamp((u - .52) * 9); redbar(g, -wd / 2, y, wd, 14); g.globalAlpha = 1; }
  if (u > .44 && u < .66) { const a = 1 - Math.abs(u - .52) / .14; g.fillStyle = `rgba(255,150,70,${(a * .28).toFixed(3)})`; g.beginPath(); g.ellipse(0, cy, PR - 10, 52, 0, 0, 6.29); g.fill(); }
  portal(g, cy, PR, 56, 0, Math.PI, t);
  if (NW) return;
  g.fillStyle = WARN; g.font = F(12, 500, 'JB'); g.textAlign = 'left'; g.fillText('in: public', 236, cy - 30); g.fillStyle = OR2; g.fillText('inside: hidden', 236, cy + 44);
}
function wallet(g, x, y, who, addr, glow) {
  g.fillStyle = '#171220'; rr(g, x - 72, y - 52, 144, 104, 16); g.fill(); g.strokeStyle = glow ? `rgba(255,106,20,${(.4 + glow * .6).toFixed(2)})` : 'rgba(247,241,234,.22)'; g.lineWidth = 1.5; g.stroke();
  g.fillStyle = 'rgba(247,241,234,.85)'; rr(g, x - 26, y - 30, 52, 34, 6); g.fill(); g.fillStyle = '#171220'; rr(g, x + 6, y - 20, 24, 14, 4); g.fill(); g.fillStyle = OR; g.beginPath(); g.arc(x + 16, y - 13, 3, 0, 6.29); g.fill();
  redbar(g, x - 40, y + 18, 80, 12);
  g.fillStyle = INK; g.font = F(17, 600, 'Disp'); g.textAlign = 'center'; g.fillText(who, x, y + 82);
  chip(g, x, y - 76, addr, WARN);
}
function drawSeal(g, lt, t) {
  const T = 2.8, u = (lt % T) / T, R = NW ? HW - 80 : 230, L = -R, y0 = 40;
  g.setLineDash([5, 8]); g.lineDashOffset = -t * 30; g.strokeStyle = 'rgba(255,106,20,.4)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(L + 76, y0 - 16); g.quadraticCurveTo(0, -190, R - 76, y0 - 16); g.stroke(); g.setLineDash([]);
  const arr = u > .8 ? 1 - (u - .8) / .2 : 0;
  wallet(g, L, y0, 'you', '7xQf…3fKd', 0); wallet(g, R, y0, 'them', 'Bn4R…qP8w', arr);
  const e = ease(clamp(u / .8)), q = 1 - e, bx = q * q * (L + 76) + e * e * (R - 76), by = q * q * (y0 - 16) + 2 * q * e * -190 + e * e * (y0 - 16);
  if (u < .82) { g.save(); g.translate(bx, by); g.rotate(Math.sin(t * 6) * .07); g.fillStyle = '#f2e6d8'; rr(g, -30, -19, 60, 38, 5); g.fill(); g.strokeStyle = '#c9b8a6'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-30, -19); g.lineTo(0, 3); g.lineTo(30, -19); g.stroke(); g.fillStyle = OR; g.beginPath(); g.arc(0, 4, 8, 0, 6.29); g.fill(); g.restore(); g.globalAlpha = 1 - clamp((u - .62) / .14); redbar(g, bx - 34, by - 50, 68, 14); g.globalAlpha = 1; }
  if (u > .8) { const a = (u - .8) / .2; g.strokeStyle = `rgba(255,106,20,${(1 - a).toFixed(2)})`; g.lineWidth = 2.5; rr(g, R - 72 - a * 26, y0 - 52 - a * 26, 144 + a * 52, 104 + a * 52, 16 + a * 10); g.stroke(); }
  g.fillStyle = OR2; g.font = F(12, 500, 'JB'); g.textAlign = 'center'; g.fillText('hidden: which coin, how much', 0, -150);
  g.fillStyle = FA; g.fillText('a proof the chain checks', 0, -132);
}
function drawStash(g, lt, t) {
  const T = 2.5, u = (lt % T) / T, jx = NW ? 140 : 170, jy = 26, jw = NW ? 130 : 150, jh = 220, lvl = .22 + .58 * ((lt / 40) % 1), SX = NW ? -HW + 44 : -250;
  for (let i = 0; i < 3; i++) coin(g, SX, 84 - i * 12, 30, i === 2 ? 'SOL' : '');
  g.fillStyle = FA; g.font = F(12, 500, 'JB'); g.textAlign = 'center'; g.fillText('SOL', SX, 140);
  g.strokeStyle = 'rgba(247,241,234,.25)'; g.setLineDash([4, 6]); g.lineWidth = 1.5; g.beginPath(); g.moveTo(SX + 45, 40); g.lineTo(jx - jw / 2 - 30, 40); g.stroke(); g.setLineDash([]);
  g.fillStyle = FA; g.fillText(NW ? 'swap + shield' : 'swap, then shield', (SX + 45 + jx - jw / 2 - 30) / 2, 24);
  const e = ease(clamp(u / .75)), sw = e > .45;
  if (u < .82) { const x = SX + (jx - SX) * e, y = 40 - Math.sin(e * Math.PI) * 120 + (e > .7 ? (e - .7) / .3 * (jy - jh / 2 + 30 - 40) : 0); g.globalAlpha = 1 - clamp((e - .9) / .1); if (sw) coin(g, x, y, 24, 'h', '#ff8a3d', '#a33a00', '#2a0e00'); else coin(g, x, y, 24, 'SOL'); g.globalAlpha = 1; }
  g.strokeStyle = OR; g.lineWidth = 3; rr(g, jx - jw / 2, jy - jh / 2, jw, jh, 22); g.stroke();
  g.save(); rr(g, jx - jw / 2, jy - jh / 2, jw, jh, 22); g.clip(); const fy = jy + jh / 2 - jh * lvl; const gr = g.createLinearGradient(0, fy, 0, jy + jh / 2); gr.addColorStop(0, 'rgba(255,128,48,.9)'); gr.addColorStop(1, 'rgba(190,64,0,.95)'); g.fillStyle = gr; g.beginPath(); g.moveTo(jx - jw / 2, jy + jh / 2); for (let x = jx - jw / 2; x <= jx + jw / 2; x += 4) g.lineTo(x, fy + Math.sin(x * .07 + t * 2.4) * 4); g.lineTo(jx + jw / 2, jy + jh / 2); g.fill();
  for (let i = 0; i < 9; i++) { const v = (t * .32 + i / 9) % 1; g.fillStyle = `rgba(255,214,140,${((1 - v) * .9).toFixed(2)})`; g.fillRect(jx - jw / 2 + 14 + (i * 23) % (jw - 28), jy + jh / 2 - 10 - v * jh * lvl, 4, 4); }
  g.restore();
  g.fillStyle = '#15111b'; rr(g, jx - 56, jy - 34, 112, 60, 10); g.fill(); g.strokeStyle = 'rgba(255,106,20,.35)'; g.lineWidth = 1; g.stroke(); redbar(g, jx - 40, jy, 80, 14);
  g.fillStyle = INK; g.font = F(15, 700, 'JB'); g.textAlign = 'center'; g.fillText('hSOL', jx, jy - 10);
  g.fillStyle = OR2; g.font = F(12, 500, 'JB'); g.fillText('earning, encrypted', jx, jy + jh / 2 + 26);
}
{
  const cv = $('#toolCv'), items = $$('#tlist .ti'), DRAW = { shield: drawShield, seal: drawSeal, stash: drawStash };
  let cur = 0, el = 0, hold = 0, vis = false, lastNow = performance.now();
  const DUR = 6400;
  const pick = (i, user) => { cur = i; el = 0; items.forEach((b, j) => { b.classList.toggle('on', j === i); $('.pr', b).style.transform = 'scaleX(0)'; }); if (user) hold = performance.now() + 16000; };
  items.forEach((b, i) => b.addEventListener('click', () => pick(i, true)));
  new IntersectionObserver(es => es.forEach(e => vis = e.isIntersecting), { rootMargin: '60px' }).observe(cv);
  const loop = now => { requestAnimationFrame(loop); const dt = Math.min(100, now - lastNow); lastNow = now; if (!vis || document.hidden || RM) return; el += dt; const u = el / DUR; $('.pr', items[cur]).style.transform = `scaleX(${Math.min(1, u).toFixed(4)})`; if (u >= 1 && now > hold) pick((cur + 1) % items.length); };
  requestAnimationFrame(loop);
  stage(cv, (g, w, h, t) => { NW = w < 560; const DW = NW ? 540 : 700; HW = DW / 2; const S = Math.min(w / DW, h / 470); LF = Math.max(1, .9 / S); g.save(); g.translate(w / 2, h / 2 - 6 * S); g.scale(S, S); DRAW[items[cur].dataset.k](g, RM ? 1.2 : el / 1000, t); g.restore(); }, 16);
}

// ---------------------------------------------------------------- 03 the viewing key: the cursor is the key that reads the ledger
{
  const A = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz'; let sd = 7; const r = () => (sd = sd * 16807 % 2147483647) / 2147483647;
  const ad = () => { let s = ''; for (let i = 0; i < 4; i++) s += A[Math.floor(r() * 58)]; let e = ''; for (let i = 0; i < 4; i++) e += A[Math.floor(r() * 58)]; return s + '…' + e; };
  const coins = [['SOL', 2], ['USDC', 2], ['hSOL', 3], ['JUP', 0], ['BONK', 0]];
  const rows = Array.from({ length: 8 }, (_, i) => { const [c, d] = coins[i % 5]; const v = c === 'BONK' ? Math.floor(200000 + r() * 4e6) : c === 'JUP' ? Math.floor(20 + r() * 900) : +(0.4 + r() * (c === 'USDC' ? 2400 : 40)).toFixed(d); return { tm: `12:${String(10 + i * 4).padStart(2, '0')}:${String(Math.floor(r() * 60)).padStart(2, '0')}`, a: ad(), b: ad(), amt: v.toLocaleString('en-US', { maximumFractionDigits: d }) + ' ' + c, wd: 70 + Math.floor(r() * 60) }; });
  const head = '<div class="lr h"><span>time</span><span>from</span><span>to</span><span class="amt">amount</span></div>';
  $('#ledA').innerHTML = '<div class="lr h" style="border:0;padding-top:0"><span style="grid-column:1/-1;color:var(--uv)">an example ring ledger</span></div>' + head + rows.map(x => `<div class="lr"><span>${x.tm}</span><span>${x.a}</span><span>${x.b}</span><span class="amt"><span class="lamt" style="width:${x.wd}px"></span></span></div>`).join('');
  $('#ledB').innerHTML = '<div class="lr h" style="border:0;padding-top:0"><span style="grid-column:1/-1">an example ring ledger</span></div>' + head + rows.map(x => `<div class="lr"><span>${x.tm}</span><span>${x.a}</span><span>${x.b}</span><span class="amt"><b>${esc(x.amt)}</b></span></div>`).join('');
  const box = $('#uvbox'), lit = $('.lit', box), torch = $('.torch', box); let hover = false;
  const put = (x, y) => { lit.style.setProperty('--x', x + 'px'); lit.style.setProperty('--y', y + 'px'); torch.style.setProperty('--x', x + 'px'); torch.style.setProperty('--y', y + 'px'); };
  box.addEventListener('pointermove', e => { hover = true; const b = box.getBoundingClientRect(); put(e.clientX - b.left, e.clientY - b.top); });
  box.addEventListener('pointerleave', () => { hover = false; });
  let tl; box.addEventListener('touchmove', e => { const t = e.touches[0]; if (!t) return; hover = true; clearTimeout(tl); const b = box.getBoundingClientRect(); put(t.clientX - b.left, t.clientY - b.top); }, { passive: true });
  box.addEventListener('touchend', () => { clearTimeout(tl); tl = setTimeout(() => { hover = false; }, 1400); }, { passive: true });
  if (matchMedia('(pointer:coarse)').matches) { const h = $('.hint', box); if (h) h.textContent = 'drag your finger across the ledger'; }
  const t0 = performance.now(); const idle = now => { requestAnimationFrame(idle); if (hover) return; const b = box.getBoundingClientRect(); if (b.bottom < 0 || b.top > innerHeight) return; const t = (now - t0) / 1000; put(b.width * (.8 + .12 * Math.sin(t * .55)), b.height * (.55 + .3 * Math.sin(t * .9 + 1))); };
  requestAnimationFrame(idle);
}

// ---------------------------------------------------------------- 04 the ring, in four phases, in step with the list
{
  const steps = $$('#steps .step'); let phase = -1;
  const pts = Array.from({ length: 16 }, (_, i) => ({ a: i / 16 * 6.283, s: .25 + (i % 5) * .04, w: 18 + (i * 7) % 16 }));
  stage($('#ringCv'), (g, w, h, t) => {
    const cx = w / 2, cy = h / 2, R = Math.min(w, h) * .32, T = 2.6, u = (t % (T * 4)) / T, ph = Math.floor(u), k = u - ph;
    if (ph !== phase) { phase = ph; steps.forEach((s, i) => s.classList.toggle('on', i === ph)); }
    // the ring
    g.strokeStyle = 'rgba(255,106,20,.2)'; g.lineWidth = 26; g.beginPath(); g.arc(cx, cy, R, 0, 6.29); g.stroke();
    g.strokeStyle = OR; g.lineWidth = 3; g.shadowColor = 'rgba(255,106,20,.7)'; g.shadowBlur = 20; g.beginPath(); g.arc(cx, cy, R, 0, 6.29); g.stroke(); g.shadowBlur = 0;
    g.strokeStyle = 'rgba(255,150,80,.3)'; g.lineWidth = 1; g.setLineDash([2, 7]); g.beginPath(); g.arc(cx, cy, R + 26, 0, 6.29); g.stroke(); g.setLineDash([]);
    // notes riding the ring: redaction bars, always
    for (const p of pts) { const a = p.a + t * p.s; const x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R; g.save(); g.translate(x, y); g.rotate(a + Math.PI / 2); redbar(g, -p.w / 2, -5, p.w, 10); g.restore(); }
    g.font = '500 12px JB'; g.textAlign = 'center';
    // phase 0: a coin comes in from the left, public. phase 1: it becomes a note. phase 2: a note crosses the ring. phase 3: one leaves, public
    if (ph === 0) { const x = 20 + (cx - R - 20) * ease(k), y = cy; g.fillStyle = '#ffd27a'; g.beginPath(); g.arc(x, y, 11, 0, 6.29); g.fill(); g.fillStyle = INK; g.fillText('2.5 SOL', x, y - 20); g.fillStyle = '#ffd27a'; g.fillText('in · public', cx - R - 10, cy + R * .62); }
    if (ph === 1) { const a = Math.PI, x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R; g.globalAlpha = 1 - k; g.fillStyle = '#ffd27a'; g.beginPath(); g.arc(x, y, 11 * (1 - k), 0, 6.29); g.fill(); g.globalAlpha = 1; g.save(); g.translate(x, y); g.scale(1 + (1 - k) * .4, 1 + (1 - k) * .4); redbar(g, -16, -6, 32, 12); g.restore(); g.fillStyle = OR2; g.fillText('encrypted', cx, cy - 8); g.fillStyle = FA; g.fillText('only the viewing key reads it', cx, cy + 12); }
    if (ph === 2) { const a0 = Math.PI, a1 = 0, x = cx + Math.cos(a0) * R * (1 - ease(k)) + Math.cos(a1) * R * ease(k), y = cy - Math.sin(k * Math.PI) * R * .55; g.strokeStyle = 'rgba(255,106,20,.45)'; g.setLineDash([3, 5]); g.beginPath(); g.moveTo(cx - R, cy); g.quadraticCurveTo(cx, cy - R * 1.1, cx + R, cy); g.stroke(); g.setLineDash([]); redbar(g, x - 18, y - 7, 36, 14); g.fillStyle = OR2; g.fillText('a proof, not a number', cx, cy + 6); }
    if (ph === 3) { const x = cx + R + (w - 20 - cx - R) * ease(k), y = cy; g.fillStyle = '#ffd27a'; g.beginPath(); g.arc(x, y, 11, 0, 6.29); g.fill(); g.fillStyle = INK; g.fillText('1.0 SOL', x, y - 20); g.fillStyle = '#ffd27a'; g.fillText('out · public', cx + R + 10, cy + R * .62); }
  }, 16);
}

// ---------------------------------------------------------------- 05 live
liveRing(); setInterval(liveRing, 30000);
{
  const ch = $('#ch'), tip = $('#btip'), bars = $('#bars');
  const show = x => { const all = [...ch.children]; if (!all.length) return; const r = ch.getBoundingClientRect(), i = Math.min(all.length - 1, Math.max(0, Math.floor((x - r.left) / r.width * all.length))), b = all[i];
    ch.classList.add('hov'); all.forEach((e, j) => e.classList.toggle('hi', j === i)); const n = b.dataset.n, ago = all.length - 1 - i;
    tip.textContent = (n ? `${num(+n, 0)} ring transactions` : 'not read') + ' · ' + (ago ? ago + 'h ago' : 'this hour');
    const left = b.getBoundingClientRect().left - bars.getBoundingClientRect().left + b.offsetWidth / 2; tip.style.left = clamp(left, 90, bars.offsetWidth - 90) + 'px'; tip.classList.add('on'); };
  ch.addEventListener('pointermove', e => show(e.clientX)); ch.addEventListener('pointerleave', () => { tip.classList.remove('on'); ch.classList.remove('hov'); [...ch.children].forEach(e => e.classList.remove('hi')); });
}

// ---------------------------------------------------------------- 08 questions
const FAQ = [
  ['what does HELUX hide?', 'which coin moved inside a Privacy Ring and how much, plus every balance you hold in it. wallets stay public, and so do deposits into the ring and withdrawals out of it.'],
  ['who can see my amounts?', 'whoever holds your viewing key. HELUX derives it in your browser from one signature and never sends it anywhere. to make a proof, the inputs go encrypted to the ring\'s prover, which has to prove it runs inside a secure enclave first.'],
  ['is HELUX made by Helius?', 'no. it\'s built on Helius\'s public Privacy Rings SDK and endpoints. Helius doesn\'t run it.'],
  ['can someone seal to me?', 'once you register your private wallet, yes. registration is one public transaction that links your wallet to its private address. it shows no balance.'],
  ['what can go in?', 'SOL, SPL tokens and Token-2022 tokens. stash turns SOL into hSOL first, so it keeps earning inside the ring.'],
  ['what does it cost?', 'Solana network fees on each transaction, and the swap fee when you stash. HELUX adds nothing on top.'],
  ['is it safe?', 'Privacy Rings is in beta: audited by Certora, OtterSec and ZK Security, with formal verification due by the end of 2026. start small.'],
  ['which wallets work?', 'wallets that support the Wallet Standard and can sign Solana\'s newer version-1 transactions, which proof-carrying transfers need. if yours can\'t yet, the app tells you before anything is sent.'],
];
$('#faqs').innerHTML = FAQ.map(([q, a], i) => `<div class="q rv${i % 2 ? ' d1' : ''}"><button type="button">${esc(q)}<i></i></button><div class="a"><div><p>${esc(a)}</p></div></div></div>`).join('');
$('#faqs').addEventListener('click', e => { const b = e.target.closest('.q button'); if (b) b.parentElement.classList.toggle('on'); });
setTimeout(() => $$('#faqs .rv').forEach(x => x.classList.add('in')), 50);

// ---------------------------------------------------------------- closing: pixel squares spiralling into the mark
stage($('#endCv'), (g, w, h, t) => {
  const cx = w / 2, cy = h / 2 - 40;
  for (let i = 0; i < 90; i++) { const u = ((t * .08 + i / 90) % 1), a = i * 2.399 + t * .15, r = (1 - u) * Math.max(w, h) * .55 + 70, s = 3 + (1 - u) * 6; g.fillStyle = `rgba(255,106,20,${(u * .55).toFixed(3)})`; g.fillRect(cx + Math.cos(a) * r - s / 2, cy + Math.sin(a) * r * .7 - s / 2, s, s); }
}, 24);
