# HELUX: deploy notes

The onchain privacy layer, built on Helius Solana Privacy Rings. Independent, not affiliated with Helius.

## What's in this folder

- `index.html`, `app.html`, `rings.html`, `scan.html`, `docs.html`, `404.html`: the built pages.
- `assets/`: CSS, fonts, images and the built JS bundles. `rings.js` (about 5.4 MB, the Privacy Rings SDK) only loads on the app page.
- `api/`: Vercel functions (`ring`, `net`, `scan`, `holdings`, `rpc`, `config`). They have no npm dependencies.
- `vercel.json`: clean URLs, cache headers and a strict CSP.
- `src/`, `dev/`, `build.sh`: sources and local tools. `.vercelignore` keeps them off the live site.

## Deploy (about 5 minutes)

1. Create a new GitHub repo and upload everything in this folder. Leave out `node_modules` (it isn't in the zip).
2. On Vercel, go to Add New → Project and import the repo.
   - Framework preset: **Other**.
   - Leave the build command and output directory empty. The pages and bundles are already built.
3. Under Settings → Environment Variables, add these (they are all optional, but the first one matters):

| Variable | What it does |
|---|---|
| `HELIUS_API_KEY` | Recommended. The ring stats, scan, holdings and the transaction relay read mainnet through Helius. Without it they fall back to public RPCs, which rate-limit. |
| `RPC_URL` | Any mainnet RPC URL. It's tried first if set, and you can use it instead of the key. |
| `HELUX_CA` | The coin's contract address. Shown on the site only when set. |
| `HELUX_X` | X link. Shown only when set. |
| `HELUX_INDEXER_URL` / `HELUX_PROVER_URL` | Override the Privacy Rings mainnet indexer and prover. The defaults are Helius's published example endpoints. |
| `HELUX_RING_PROGRAM` | Override the ring program id (the default is `ring1GaLCuJnkUMVkX2JeZLTTX17wKsV4fZmPVzXANW`). |

4. Redeploy after adding variables, so the functions pick them up.
5. Send me the live URL afterwards. The share image (`og:image`) is a relative path until the domain is known, and X needs a full URL to show the card.

## Checked here

- All 6 pages run with no console errors or CSP violations. The local server sends the same CSP as `vercel.json`.
- Nothing overflows at 1440 px or 390 px.
- The real Privacy Rings SDK loads in the browser and derives a private wallet from a real Ed25519 wallet signature in about 0.6 s.
- The home hero is a scroll dive: the X blows apart and the camera flies through the ring. With reduced motion turned on, it stays a still hero.
- Every empty and error state is honest: "not synced yet", "couldn't reach the ring's indexer", and a dash where there's no number.

## Not proven yet

The sandbox can't reach mainnet RPC, the indexer or the prover, so none of these have run end to end:

- sync, register, shield, seal, unshield and stash on mainnet;
- whether each wallet (Phantom, Solflare, Backpack) can sign the ring's version-1 transactions. If one can't, the app says so instead of failing silently;
- the stash route (Jupiter SOL→hSOL, then shield).

Suggested first test once it's live: connect a wallet holding about 0.02 SOL, make the private wallet, press sync, shield 0.005 SOL, reveal it, then unshield it back.

## Local preview (optional)

```
npm install
npm run dev:sample   # http://localhost:8961 with sample numbers, screenshots only
npm run dev          # http://localhost:8960 with the real API handlers
npm run bundle       # rebuild the bundles and pages after editing src/ (needs python3)
```
