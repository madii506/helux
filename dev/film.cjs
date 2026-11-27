// the HELUX 15 s video, frame by frame under a virtual clock: the hero world, the dive through the ring, the two receipts
// being sealed, the tool stage, the viewing-key lens over the ledger, then a fade to black (the end card is the PFP alone).
// No text is added on top: everything on screen is the site itself.
const { chromium } = require('playwright');
const W = 1600, H = 900, FPS = 30, END = 13.4, OUT = process.env.OUT || '/tmp/helux-film';
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean).map(Number);   // test: only these seconds
const pad = n => String(n).padStart(4, '0');
const ease = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
const sm = u => u * u * (3 - 2 * u);
const lerp = (a, b, u) => a + (b - a) * u;
(async () => {
  require('fs').mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch({ args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1.2 });   // 1920x1080 frames, crisp type
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.clock.install({ time: new Date('2026-11-27T18:00:00Z') }); await p.clock.pauseAt(new Date('2026-11-27T18:00:01Z'));
  await p.goto('http://localhost:8961/', { waitUntil: 'load' });
  await p.addStyleTag({ content: 'html{scroll-behavior:auto!important}#fade{position:fixed;inset:0;z-index:500;background:#000;opacity:0;pointer-events:none}' });
  await p.evaluate(() => { const f = document.createElement('div'); f.id = 'fade'; document.body.append(f); });
  await p.evaluate(() => document.fonts.ready);
  const Y = await p.evaluate(() => { const top = s => document.querySelector(s).getBoundingClientRect().top + scrollY, h = document.getElementById('top');
    return { dive: h.offsetHeight - innerHeight, see: top('#see') + 40, tools: top('#tools') + 60, key: top('#key') + 40 }; });
  console.log(JSON.stringify(Y));
  const y = u => u < 2.3 ? 0 : u < 4.8 ? lerp(0, Y.dive, sm((u - 2.3) / 2.5)) : u < 5.3 ? lerp(Y.dive, Y.see, ease((u - 4.8) / .5)) : u < 7.8 ? Y.see
    : u < 8.4 ? lerp(Y.see, Y.tools, ease((u - 7.8) / .6)) : u < 10.3 ? Y.tools : u < 10.9 ? lerp(Y.tools, Y.key, ease((u - 10.3) / .6)) : Y.key;
  let box = null, prev = 0;
  const N = Math.round(END * FPS);
  for (let k = 0; k < N; k++) {
    const u = k / FPS, vt = Math.round(u * 1000);
    if (vt > prev) { await p.clock.runFor(vt - prev); prev = vt; }
    const yy = Math.round(y(u));
    await p.evaluate(({ vt, yy, fo }) => {
      window.scrollTo({ top: yy, behavior: 'instant' }); document.getElementById('fade').style.opacity = fo;
      for (const an of document.getAnimations()) { if (an.__t0 === undefined) an.__t0 = vt; an.pause(); an.currentTime = vt - an.__t0; }
    }, { vt, yy, fo: u < 13.05 ? 0 : Math.min(1, (u - 13.05) / .3) });
    // the hand: a slow drift over the hero, parked during the middle, then a sweep down the ledger's amounts
    if (u < 4.8) await p.mouse.move(lerp(W * .56, W * .64, sm(Math.min(1, u / 4.8))), lerp(H * .52, H * .44, sm(Math.min(1, u / 4.8))));
    else if (u < 10.9) await p.mouse.move(20, H * .5);
    else { if (!box) box = await p.evaluate(() => { const r = document.getElementById('uvbox').getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom }; });
      const v = Math.min(1, (u - 10.9) / 2.1); await p.mouse.move(lerp(box.r - 190, box.r - 95, Math.sin(v * Math.PI * 1.5) * .5 + .5), lerp(box.t + 110, box.b - 70, sm(v))); }
    if (ONLY.length && !ONLY.some(s => Math.abs(s - u) < .5 / FPS)) continue;
    await p.screenshot({ path: `${OUT}/f${pad(k)}.jpg`, type: 'jpeg', quality: 92 });
    if (k % 30 === 0) console.log('frame', k, (u).toFixed(1));
  }
  console.log(JSON.stringify({ errs: errs.slice(0, 5) })); await b.close();
})();
