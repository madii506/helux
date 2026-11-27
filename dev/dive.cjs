// frames of the hero dive at given scroll fractions of the hero, plus a few section shots
const { chromium } = require('playwright');
(async () => {
  const W = +process.env.W || 1400, H = +process.env.H || 900, OUT = process.env.OUT || '/tmp/pol';
  const b = await chromium.launch({ args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: W, height: H } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 160)); });
  await p.goto('http://localhost:' + (process.env.PORT || 8961) + '/', { waitUntil: 'load' }); await p.waitForTimeout(7000);
  const fr = (process.env.FR || '0,.3,.55,.75,.88').split(',').map(Number);
  for (const f of fr) { await p.evaluate(f => { const h = document.getElementById('top'); scrollTo({ top: (h.offsetHeight - innerHeight) * f, behavior: 'instant' }); }, f); await p.waitForTimeout(2600); await p.screenshot({ path: `${OUT}/${W}-dive-${String(f).replace('.', '')}.jpg`, type: 'jpeg', quality: 80 }); }
  for (const s of (process.env.SEC || '').split(',').filter(Boolean)) { await p.evaluate(s => document.querySelector(s).scrollIntoView({ block: 'start', behavior: 'instant' }), s); await p.waitForTimeout(+process.env.SW || 2600); await p.screenshot({ path: `${OUT}/${W}-${s.replace(/[#.]/g, '')}.jpg`, type: 'jpeg', quality: 80 }); }
  console.log(JSON.stringify({ errs: errs.slice(0, 5) })); await b.close();
})();
