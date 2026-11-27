const { chromium } = require('playwright');
(async () => {
  const W = +process.env.W || 1400, H = +process.env.H || 900;
  const b = await chromium.launch({ args: ['--no-sandbox'] }); const p = await b.newPage({ viewport: { width: W, height: H } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8961/', { waitUntil: 'load' }); await p.waitForTimeout(1500);
  await p.evaluate(() => document.querySelector('#tools').scrollIntoView({ block: 'start', behavior: 'instant' })); await p.waitForTimeout(1200);
  const items = await p.$$('#tlist .ti');
  for (let i = 0; i < items.length; i++) { await items[i].click(); for (const t of [900, 1700]) { await p.waitForTimeout(t === 900 ? 900 : 800); await (await p.$('.tstage')).screenshot({ path: `/tmp/pol/tool-${W}-${i}-${t}.jpg`, type: 'jpeg', quality: 80 }); } }
  await p.evaluate(() => document.querySelector('#public').scrollIntoView({ block: 'start', behavior: 'instant' })); await p.waitForTimeout(1800); await p.screenshot({ path: `/tmp/pol/${W}-public2.jpg`, type: 'jpeg', quality: 80 });
  await p.evaluate(() => { const f = document.querySelector('.feed'); f.scrollIntoView({ block: 'center', behavior: 'instant' }); }); await p.waitForTimeout(1500);
  const bx = await (await p.$('#ch')).boundingBox(); await p.mouse.move(bx.x + bx.width * .8, bx.y + bx.height * .7); await p.waitForTimeout(500);
  await p.screenshot({ path: `/tmp/pol/${W}-feed.jpg`, type: 'jpeg', quality: 80 });
  console.log(JSON.stringify({ errs })); await b.close();
})();
