// node shot.cjs <path> <w> <h> <outprefix> [ids comma] -> screenshots of sections, plus errors and overflow
const { chromium } = require('playwright');
(async () => {
  const [path = '/', w = '1440', h = '900', pre = '/tmp/aura-shot', ids = ''] = process.argv.slice(2);
  const b = await chromium.launch({ args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 });
  const errs = []; p.on('pageerror', e => errs.push('pageerror: ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await p.goto('http://localhost:' + (process.env.PORT || 8950) + '' + path, { waitUntil: 'load' }); await p.waitForTimeout(1800);
  const shots = [];
  await p.screenshot({ path: `${pre}-top.jpg`, type: 'jpeg', quality: 80 }); shots.push('top');
  for (const id of ids.split(',').filter(Boolean)) {
    const [sel, off] = id.split('@');
    await p.evaluate(([s, o]) => { const el = document.querySelector(s); if (!el) return; const y = el.getBoundingClientRect().top + scrollY + (o ? +o * innerHeight : 0); window.scrollTo(0, y); }, [sel, off]);
    await p.waitForTimeout(1300);
    const n = sel.replace(/[^a-z0-9]/gi, '') + (off ? '-' + off.replace('.', '') : '');
    await p.screenshot({ path: `${pre}-${n}.jpg`, type: 'jpeg', quality: 80 }); shots.push(n);
  }
  const over = await p.evaluate(() => { const W = document.documentElement.clientWidth; const bad = []; document.querySelectorAll('body *').forEach(el => { const r = el.getBoundingClientRect(); if (r.width && (r.right > W + 1 || r.left < -1) && getComputedStyle(el).position !== 'fixed' && !el.closest('.marq,.hero,.closing,.grain')) bad.push(el.tagName + '.' + (el.className || '').toString().slice(0, 30) + ' ' + Math.round(r.left) + '..' + Math.round(r.right)); }); return { docW: document.documentElement.scrollWidth, W, bad: bad.slice(0, 8) }; });
  console.log(JSON.stringify({ shots, errs: errs.slice(0, 8), over }));
  await b.close();
})();
