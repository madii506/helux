// drives the app with a simulated Wallet Standard wallet (real Ed25519 keys via WebCrypto): connect, then derive the private wallet with the real SDK
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--no-sandbox'] }); const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push('pageerror: ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 200)); });
  await p.addInitScript(() => {
    const A = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
    const b58 = bytes => { let n = 0n; for (const x of bytes) n = n * 256n + BigInt(x); let s = ''; while (n > 0n) { s = A[Number(n % 58n)] + s; n /= 58n; } for (const x of bytes) { if (x === 0) s = '1' + s; else break; } return s; };
    let kp = null, acc = null;
    const wallet = { version: '1.0.0', name: 'TestWallet', icon: 'data:image/svg+xml;base64,PHN2Zy8+', chains: ['solana:mainnet'], accounts: [],
      features: {
        'standard:connect': { version: '1.0.0', connect: async () => { kp = await crypto.subtle.generateKey({ name: 'Ed25519' }, false, ['sign', 'verify']); const pub = new Uint8Array(await crypto.subtle.exportKey('raw', kp.publicKey)); acc = { address: b58(pub), publicKey: pub, chains: ['solana:mainnet'], features: ['solana:signMessage'] }; wallet.accounts = [acc]; return { accounts: [acc] }; } },
        'solana:signMessage': { version: '1.0.0', signMessage: async ({ message }) => [{ signedMessage: message, signature: new Uint8Array(await crypto.subtle.sign({ name: 'Ed25519' }, kp.privateKey, message)) }] },
        'solana:signTransaction': { version: '1.0.0', supportedTransactionVersions: ['legacy', 0], signTransaction: async () => { throw new Error('test wallet does not sign transactions'); } },
      } };
    window.addEventListener('wallet-standard:app-ready', ({ detail }) => detail.register(wallet));
  });
  await p.goto('http://localhost:' + (process.env.PORT || 8961) + '/app', { waitUntil: 'load' }); await p.waitForTimeout(800);
  await p.click('#b1'); await p.waitForTimeout(300); await p.click('#wmodal button[data-w="TestWallet"]'); await p.waitForTimeout(700);
  const s1 = await p.textContent('#s1p');
  const t0 = Date.now(); await p.click('#b2');
  for (let i = 0; i < 60; i++) { await p.waitForTimeout(500); if ((await p.textContent('#pAddr')) !== '—') break; }
  const out = { s1, s2: await p.textContent('#s2p'), pAddr: await p.textContent('#pAddr'), ms: Date.now() - t0, toast: await p.evaluate(() => (document.getElementById('toast') || {}).textContent || ''), errs: errs.slice(0, 6) };
  await p.screenshot({ path: '/tmp/hx-app-derived.jpg', type: 'jpeg', quality: 80 });
  console.log(JSON.stringify(out, null, 1)); await b.close();
})();
