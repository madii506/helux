// frames of the intro: wake, assembly, the wordmark, then enter and the glide into the site
const { chromium } = require('playwright');
(async () => {
  const W = +process.env.W || 1400, H = +process.env.H || 900, OUT = '/tmp/pol';
  const b = await chromium.launch({ args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: W, height: H } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 140)); });
  const t0 = Date.now(); await p.goto('http://localhost:8961/?intro', { waitUntil: 'load' });
  const shot = async n => { await p.screenshot({ path: `${OUT}/in-${W}-${n}.jpg`, type: 'jpeg', quality: 78 }); };
  const st = () => p.evaluate(() => document.documentElement.className + ' | intro=' + document.getElementById('intro').className);
  const marks = [];
  for (const [ms, n] of [[900, 'a'], [2600, 'b'], [4600, 'c'], [7000, 'd']]) { const w = ms - (Date.now() - t0); if (w > 0) await p.waitForTimeout(w); await shot(n); marks.push(n + ':' + (await st())); }
  await p.waitForFunction(() => document.getElementById('intro').classList.contains('show'), null, { timeout: 30000 }).catch(() => marks.push('no show'));
  await shot('e'); marks.push('e:' + (await st()));
  await p.evaluate(() => document.getElementById('ienter').click()); const tc = Date.now();
  for (const [ms, n] of [[700, 'f'], [1500, 'g'], [3200, 'h']]) { const w = ms - (Date.now() - tc); if (w > 0) await p.waitForTimeout(w); await shot(n); marks.push(n + ':' + (await st())); }
  await p.waitForTimeout(2500); await shot('i'); marks.push('i:' + (await st()));
  const sc = await p.evaluate(() => { scrollTo(0, 400); return scrollY; });
  console.log(JSON.stringify({ marks, scrolled: sc, errs: errs.slice(0, 5) }, null, 1)); await b.close();
})();
