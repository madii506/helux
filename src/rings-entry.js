// Privacy Rings in the browser, loaded only when the app needs it: derive the private wallet from one wallet signature,
// sync and decrypt it here, and build shield / seal / unshield / register transactions for the user's own wallet to sign.
import { LocalKeys, Wallet, syncWallet, getPrivateTokenBalances, buildDepositTransaction, buildRegistrationTransaction, buildTransferTransaction, buildWithdrawalTransaction, initializePoseidon } from '@heliuslabs/zolana';
import { ZolanaClient, SignedTeePolicy } from '@heliuslabs/zolana/client';
import { ed25519DerivationMessage } from '@heliuslabs/zolana/keypair';
import { SPL_TOKEN_2022_PROGRAM_ID } from '@heliuslabs/zolana/interface';
import { address, getBase64EncodedWireTransaction } from '@solana/kit';
const A = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz', T22 = 'TokenzQdBNbLqP5VEhdkAS6EPFLC1PE6TbtDAy3ByQSm';
export function b58(bytes) { let n = 0n; for (const b of bytes) n = n * 256n + BigInt(b); let s = ''; while (n > 0n) { s = A[Number(n % 58n)] + s; n /= 58n; } for (const b of bytes) { if (b === 0) s = '1' + s; else break; } return s; }
export function unb58(str) { let n = 0n; for (const c of str) { const i = A.indexOf(c); if (i < 0) throw new Error('bad base58'); n = n * 58n + BigInt(i); } const out = []; while (n > 0n) { out.unshift(Number(n % 256n)); n /= 256n; } for (const c of str) { if (c === '1') out.unshift(0); else break; } return new Uint8Array(out); }
const addrStr = sa => typeof sa === 'string' ? sa : sa && typeof sa.toBase58 === 'function' ? sa.toBase58() : sa && typeof sa.toBytes === 'function' ? b58(sa.toBytes()) : String(sa);
let client = null, keys = null, wallet = null, owner = null;
// browsers can't reach the ring's services directly (CORS), so every request to them goes through the site's relay
let HOSTS = {};
const relay = async (input, init = {}) => {
  const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
  let u; try { u = new URL(url, location.href); } catch (e) { return fetch(input, init); }
  const k = HOSTS[u.host]; if (!k) return fetch(input, init);
  if (typeof input !== 'string' && !(input instanceof URL)) { init = { method: input.method, headers: input.headers, body: input.method === 'GET' || input.method === 'HEAD' ? undefined : await input.arrayBuffer(), signal: input.signal, ...init }; }
  const h = new Headers(init.headers || {}); const ct = h.get('content-type'); if (ct) h.set('x-hx-ct', ct); if (init.body != null) h.set('content-type', 'application/octet-stream');
  return fetch('/api/hx?h=' + k + '&p=' + encodeURIComponent(u.pathname.replace(/^\/+/, '') + u.search), { ...init, headers: h });
};
export function setup(cfg) {
  HOSTS = {}; try { HOSTS[new URL(cfg.indexerUrl).host] = 'ix'; HOSTS[new URL(cfg.proverUrl).host] = 'pv'; } catch (e) { }
  HOSTS['d3gbdb0egjwcw9.cloudfront.net'] = 'tp';
  client = new ZolanaClient({ solanaRpcUrl: new URL('/api/rpc', location.origin).href, indexerUrl: cfg.indexerUrl, proverUrl: cfg.proverUrl, proverTee: SignedTeePolicy.forNetwork(cfg.network || 'mainnet'), fetch: relay });
  return true;
}
// a live check of the ring's services, used by the systems panel: indexer, prover attestation, the RPC
export async function checkProver() { const t0 = performance.now(); await client.attestProver(); return Math.round(performance.now() - t0); }
export function derivationMessage(pub) { return ed25519DerivationMessage(unb58(pub)); }
export async function derive(pub, signature) {
  await initializePoseidon(); owner = pub;
  keys = LocalKeys.fromDerivationSeed({ solanaPublicKey: address(pub), derivationSeed: signature }, client.proofService);
  wallet = new Wallet({ identity: keys.address() });
  return addrStr(keys.address());
}
export function ready() { return !!(keys && wallet); }
export function balances() { return wallet ? getPrivateTokenBalances(wallet).map(b => ({ mint: String(b.mint), amount: b.amount.toString() })) : []; }
export async function sync(slot) { await syncWallet({ client, wallet, keys, ...(slot ? { config: { requireSlot: BigInt(slot) } } : {}) }); return balances(); }
const wire = tx => getBase64EncodedWireTransaction(tx);
export async function buildRegister() { const tx = await buildRegistrationTransaction({ client, owner: address(owner), address: keys.address() }); return tx ? wire(tx) : null; }
export async function buildShield({ mint, amount, account, program }) {
  const p = { client, feePayer: address(owner), recipient: keys.address(), amount: BigInt(amount) };
  if (mint && mint !== 'SOL') { p.asset = address(mint); p.splTokenAccount = address(account); if (program === T22) p.splTokenProgram = SPL_TOKEN_2022_PROGRAM_ID; }
  return wire(await buildDepositTransaction(p));
}
export async function buildSeal({ to, mint, amount }) { const p = { client, wallet, keys, feePayer: address(owner), recipient: address(to), amount: BigInt(amount) }; if (mint && mint !== 'SOL') p.asset = address(mint); return wire(await buildTransferTransaction(p)); }
export async function buildUnshield({ to, mint, amount, program }) { const p = { client, wallet, keys, feePayer: address(owner), recipient: address(to), amount: BigInt(amount) }; if (mint && mint !== 'SOL') { p.asset = address(mint); if (program === T22) p.splTokenProgram = SPL_TOKEN_2022_PROGRAM_ID; } return wire(await buildWithdrawalTransaction(p)); }
export function forget() { keys = null; wallet = null; owner = null; }
