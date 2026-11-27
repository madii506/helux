# Writes every page of HELUX: one head, one header, a body per page, its script.
import os
SITE = '/home/claude/helux/site'
HEAD = '''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>HELUX</title>
<meta name="description" content="{desc}">
<meta name="theme-color" content="#0b0916">
<meta property="og:title" content="HELUX">
<meta property="og:description" content="{desc}">
<meta property="og:image" content="/assets/img/og.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/png" sizes="32x32" href="/assets/img/fav-32.png">
<link rel="icon" type="image/png" sizes="64x64" href="/assets/img/fav-64.png">
<link rel="icon" type="image/png" sizes="192x192" href="/assets/img/fav-192.png">
<link rel="apple-touch-icon" href="/assets/img/touch-180.png">
<link rel="preload" href="/assets/fonts/disp-600.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/css/h.css?v=1">
</head>
<body data-page="{page}">
<div class="prog"></div><canvas id="field" aria-hidden="true"></canvas><div class="grain" aria-hidden="true"></div>
<header class="top">
  <a class="brand" href="/" aria-label="HELUX home"><img src="/assets/img/fav-64.png" alt="">HELUX</a>
  <nav class="nav" aria-label="Main"><a href="/app">app</a><a href="/rings">the ring</a><a href="/scan">scan</a><a href="/#ring">how it works</a><a href="/docs">docs</a></nav>
  <div class="tr"><button class="uvtog" type="button" aria-pressed="false" title="Reveal every redacted value on this page"><i></i><span class="uvt-l">reveal</span></button><a class="btn btn-p btn-s hcta" href="/app">open the app</a><button class="wbtn" id="wbtn" type="button"><i></i><span class="t">connect</span></button><button class="menu" type="button" aria-label="Open the menu"><span></span></button></div>
</header>
<div class="sheet"><button class="x" type="button" aria-label="Close the menu">×</button><a href="/">home</a><a href="/app">the app</a><a href="/rings">the ring</a><a href="/scan">scan a wallet</a><a href="/#ring">how it works</a><a href="/docs">docs</a></div>
<main{mainattr}>
{body}
</main>
<script type="module" src="/assets/js/{script}?v=1"></script>
</body>
</html>
'''
def page(name, desc, body, script='app.js', mainattr=' class="page"', wrap=True):
    b = f'<div class="wrap">\n{body.strip()}\n</div>' if wrap else body.strip()
    out = HEAD.replace('{desc}', desc).replace('{page}', name).replace('{script}', script).replace('{mainattr}', mainattr).replace('{body}', b)
    open(os.path.join(SITE, name + '.html'), 'w').write(out); print('wrote', name)

R = lambda t: f'<span class="red">{t}</span>'
HOME = f'''
<div id="intro" aria-hidden="true"><div class="icov"></div><div class="ifoot"><img class="imark" src="/assets/img/mark-480.png" alt=""><div class="iword">HELUX</div><button class="ienter" id="ienter" type="button">enter</button></div></div>
<section class="hero" id="top">
 <div class="hstick">
  <canvas id="world" aria-hidden="true"></canvas><div class="veil"></div><div class="dive" id="dive"></div>
  <div class="wrap" id="hcopy">
    <div class="kick rv"><i></i>on solana privacy rings</div>
    <h1 id="h1">The onchain <span class="hw">privacy</span> layer.</h1>
    <p class="sub rv d1">Your wallet stays public. Your amounts don't. Shield any coin into a Privacy Ring, send it sealed, and stash SOL that keeps earning. Only your viewing key reads the numbers.</p>
    <div class="cta rv d2"><a class="btn btn-p" href="/app">Open the app</a><a class="btn btn-g" href="#see">See what's hidden</a></div>
    <div class="facts rv d3"><span>✕ <b>amounts</b>&nbsp;encrypted onchain</span><span>✕ <b>keys</b>&nbsp;made in this tab</span><span>✕ <b>any coin</b>&nbsp;SOL, SPL, Token-2022</span></div>
  </div>
  <div class="cue" aria-hidden="true"></div>
 </div>
</section>

<div class="marq" aria-hidden="true"><div id="marq"><span>shield <b>any coin</b></span><span>seal <b>a payment</b></span><span>stash <b>SOL that earns</b></span><span><b>wallets</b> stay public</span><span><b>amounts</b> don't</span><span>on <b>solana privacy rings</b></span><span>your keys are <b>made in</b> this browser</span></div></div>

<section class="band" id="see">
  <div class="wrap">
    <div class="eye rv"><b>01</b> what the chain sees</div>
    <h2><span class="sw"><span>The chain sees who.</span></span> <em><span class="sw"><span>Not how much.</span></span></em></h2>
    <p class="lead rv">A normal Solana transfer prints everything: who sent it, who got it, which coin, how much, and both balances after. Through a Privacy Ring the two wallets stay visible, and the rest turns to ciphertext.</p>
    <div class="rcpts">
      <div class="rcpt rv" id="rcA">
        <div class="rh"><span>a normal transfer</span><b>what solana prints</b></div>
        <div class="rl"><span>from</span><i></i><b>your wallet</b></div><div class="rl"><span>to</span><i></i><b>their wallet</b></div><div class="rl"><span>coin</span><i></i><b>SOL</b></div><div class="rl"><span>amount</span><i></i><b>2.5 SOL</b></div><div class="rl"><span>you after</span><i></i><b>41.2 SOL</b></div><div class="rl"><span>them after</span><i></i><b>3.9 SOL</b></div>
        <div class="rf"><span class="pub">public</span>every line, forever</div>
      </div>
      <div class="rmid rv d1" aria-hidden="true"><img src="/assets/img/mark-480.png" alt=""><span>through a ring</span></div>
      <div class="rcpt h rv d2" id="rcH">
        <div class="rh"><span>the same transfer</span><b>what helux prints</b></div>
        <div class="rl"><span>from</span><i></i><b>your wallet</b></div><div class="rl"><span>to</span><i></i><b>their wallet</b></div><div class="rl x" data-h><span>coin</span><i></i><b>SOL</b></div><div class="rl x" data-h><span>amount</span><i></i><b>2.5 SOL</b></div><div class="rl x" data-h><span>you after</span><i></i><b>41.2 SOL</b></div><div class="rl x" data-h><span>them after</span><i></i><b>3.9 SOL</b></div>
        <div class="rf"><span class="hid">ciphertext</span>two wallets public, the rest sealed</div>
      </div>
    </div>
  </div>
</section>

<section class="band tint" id="tools">
  <div class="wrap">
    <div class="eye rv"><b>02</b> three tools</div>
    <h2><span class="sw"><span>Shield. Seal.</span></span> <em><span class="sw"><span>Stash.</span></span></em></h2>
    <div class="tstage rv">
      <div class="tcv"><canvas id="toolCv" aria-hidden="true"></canvas></div>
      <div class="tlist" id="tlist"><button class="ti on" type="button" data-k="shield"><span class="n">01</span><b>Shield</b><span class="d"><span><p>Move any coin into the ring: SOL, SPL tokens and Token-2022. From then on your balance is ciphertext.</p><small>public: the deposit going in</small></span></span><i class="pr"></i></button><button class="ti" type="button" data-k="seal"><span class="n">02</span><b>Seal</b><span class="d"><span><p>Send privately to any wallet that has a private wallet. The chain sees two wallets, not what or how much.</p><small>the receiver makes theirs with one signature</small></span></span><i class="pr"></i></button><button class="ti" type="button" data-k="stash"><span class="n">03</span><b>Stash</b><span class="d"><span><p>Turn SOL into hSOL, Helius's staking token, and shield it. It keeps earning while the balance stays encrypted.</p><small>unshield to any wallet, any time</small></span></span><i class="pr"></i></button></div>
    </div>
  </div>
</section>

<section class="band" id="key">
  <div class="wrap">
    <div class="eye rv"><b>03</b> the viewing key</div>
    <h2><span class="sw"><span>Only your key</span></span> <em><span class="sw"><span>reads the numbers.</span></span></em></h2>
    <p class="lead rv">Your private wallet comes from one signature in your own wallet, made inside this tab. It holds a viewing key, the only thing that turns ring ciphertext back into amounts. Here, your cursor is the key.</p>
    <div class="uvbox rv" id="uvbox"><div class="ledger" id="ledA"></div><div class="lit"><div class="ledger" id="ledB"></div></div><div class="torch"><span>viewing key</span></div><div class="hint">move your cursor over the ledger</div></div>
  </div>
</section>

<section class="band tint" id="ring">
  <div class="wrap">
    <div class="eye rv"><b>04</b> how a ring works</div>
    <h2><span class="sw"><span>In public, through the ring,</span></span> <em><span class="sw"><span>out in public.</span></span></em></h2>
    <div class="ringwrap">
      <canvas id="ringCv" aria-hidden="true"></canvas>
      <div class="steps" id="steps">
        <div class="step on"><b><span>01</span>shield <em class="pub">public</em></b><p>Your coin goes into the ring. The chain sees your wallet, the coin and the amount going in.</p></div>
        <div class="step"><b><span>02</span>encrypt <em class="hid">hidden</em></b><p>Inside, your balance becomes notes only your viewing key can open.</p></div>
        <div class="step"><b><span>03</span>seal <em class="hid">amount hidden</em></b><p>A zero-knowledge proof moves value to another private wallet. The chain checks the proof, not the numbers.</p></div>
        <div class="step"><b><span>04</span>unshield <em class="pub">public</em></b><p>Take it back out to any wallet. Leaving is public again, so the amount out is visible.</p></div>
      </div>
    </div>
  </div>
</section>

<section class="band" id="live">
  <div class="wrap">
    <div class="eye rv"><b>05</b> live</div>
    <h2><span class="sw"><span>The ring,</span></span> <em><span class="sw"><span>right now.</span></span></em></h2>
    <p class="lead rv">Read straight from Solana: every transaction that touched the Privacy Rings program. Nothing here decrypts anything.</p>
    <div class="live">
      <div class="cell rv"><span>last hour</span><b id="lH">…</b><small>ring transactions</small></div>
      <div class="cell rv d1"><span>last 24 hours</span><b id="lD">…</b><small id="lDs">ring transactions</small></div>
      <div class="cell rv d2"><span>solana slot</span><b id="lS">…</b><small id="lT">reading…</small></div>
      <div class="cell rv d3"><span>SOL</span><b id="lP">…</b><small>from Jupiter</small></div>
    </div>
    <div class="bars rv" id="bars"><div class="btip" id="btip"></div><div class="ch" id="ch"></div><div class="ax"><span>24 hours ago</span><span>ring transactions per hour</span><span>now</span></div></div>
    <div class="feed rv"><div class="fh"><span><i></i>latest ring transactions</span><span>on solscan</span></div><div class="sigs" id="sigs"><a><span class="faint">reading the chain…</span></a></div></div>
  </div>
</section>

<section class="band tint" id="public">
  <div class="wrap">
    <div class="eye rv"><b>06</b> public and private</div>
    <h2><span class="sw"><span>Exactly what</span></span> <em><span class="sw"><span>stays visible.</span></span></em></h2>
    <div class="vis rv">
      <div class="r h"><div></div><div>a normal transfer</div><div>through helux</div></div>
      <div class="r"><div>who sent it</div><div class="y">visible</div><div class="y">visible</div></div>
      <div class="r"><div>who got it</div><div class="y">visible</div><div class="y">visible</div></div>
      <div class="r"><div>which coin</div><div class="y">visible</div><div class="n"><span class="rb"></span><small>hidden</small></div></div>
      <div class="r"><div>how much</div><div class="y">visible</div><div class="n"><span class="rb"></span><small>hidden</small></div></div>
      <div class="r"><div>balances inside the ring</div><div class="faint">n/a</div><div class="n"><span class="rb"></span><small>hidden</small></div></div>
      <div class="r"><div>going in, coming out</div><div class="faint">n/a</div><div class="y">visible</div></div>
    </div>
  </div>
</section>

<section class="band" id="limits">
  <div class="wrap">
    <div class="eye rv"><b>07</b> limits</div>
    <h2><span class="sw"><span>What it can't do,</span></span> <em><span class="sw"><span>and what it does instead.</span></span></em></h2>
    <div class="cant rv">
      <div class="r h"><div>it can't</div><div>so it</div></div>
      <div class="r"><div>hide who you are. wallets stay public.</div><div><b>hides the coin and the amount</b>, and says so before you sign anything.</div></div>
      <div class="r"><div>make deposits and withdrawals private.</div><div><b>labels every action</b> public or private, right on the button.</div></div>
      <div class="r"><div>seal to a wallet without a private wallet.</div><div><b>offers a public send instead</b>, and tells you it's public.</div></div>
      <div class="r"><div>hold your keys. ever.</div><div><b>derives them in this tab</b> from your own signature. HELUX's server never sees them.</div></div>
      <div class="r"><div>promise a finished protocol.</div><div><b>points at the facts:</b> Privacy Rings is in beta, audited by Certora, OtterSec and ZK Security, formal verification due by the end of 2026.</div></div>
    </div>
  </div>
</section>

<section class="band tint" id="faq">
  <div class="wrap">
    <div class="eye rv"><b>08</b> questions</div>
    <h2><span class="sw"><span>Asked</span></span> <em><span class="sw"><span>before you ask.</span></span></em></h2>
    <div class="faq" id="faqs"></div>
  </div>
</section>

<section class="closing">
  <canvas id="endCv" aria-hidden="true"></canvas>
  <div class="in2"><img src="/assets/img/mark-480.png" alt=""><div class="word">HELUX</div><p class="rv">Your wallet stays public. Your amounts don't.</p><div class="rv" style="margin-top:26px"><a class="btn btn-p" href="/app">Open the app</a></div></div>
</section>
'''

APP = '''
<div class="phead">
  <div class="eye rv"><b>the</b> app</div>
  <h1 class="rv">Your private <em>wallet.</em></h1>
  <p class="rv d1">One signature makes it, inside this tab. Shield, seal and unshield any coin through Solana Privacy Rings. HELUX never sees a key.</p>
</div>
<div class="lay">
  <div class="stack">
    <div class="card pane rv" id="setup">
      <h3>set up</h3><p class="sub">three steps, once per wallet.</p>
      <div class="pstep" id="s1"><span class="n">1</span><div><b>connect your wallet</b><p id="s1p">Phantom, Solflare or Backpack.</p></div><button class="btn btn-g btn-s" id="b1" type="button">connect</button></div>
      <div class="pstep" id="s2"><span class="n">2</span><div><b>make your private wallet</b><p id="s2p">sign one message. the keys are derived here, in this tab.</p></div><button class="btn btn-g btn-s" id="b2" type="button">sign</button></div>
      <div class="pstep" id="s3"><span class="n">3</span><div><b>register it</b><p id="s3p">one transaction, so others can seal to you. public: it links your wallet to its private address.</p></div><button class="btn btn-g btn-s" id="b3" type="button">register</button></div>
    </div>
    <div class="card pane rv d1" id="act">
      <div class="tabs" id="aTabs"><button class="on" type="button" data-a="shield">shield</button><button type="button" data-a="seal">seal</button><button type="button" data-a="unshield">unshield</button><button type="button" data-a="stash">stash</button></div>
      <p class="sub" id="aSub" style="margin-top:16px"></p>
      <div class="fgrid">
        <div class="field"><label for="fAsset">coin</label><div class="inp"><select id="fAsset"><option value="SOL">SOL</option></select></div></div>
        <div class="field"><label for="fAmt">amount</label><div class="inp"><input id="fAmt" inputmode="decimal" placeholder="0.0" autocomplete="off"><span id="fMax" style="cursor:pointer">max</span></div></div>
        <div class="field full" id="fToW"><label for="fTo">to</label><div class="inp"><input id="fTo" placeholder="a Solana wallet address" autocomplete="off" spellcheck="false"></div></div>
      </div>
      <div class="sumbox" id="fSum" style="margin-top:16px"></div>
      <div style="display:flex;gap:10px;margin-top:18px;flex-wrap:wrap"><button class="btn btn-p" id="fGo" type="button">shield</button></div>
      <div class="msg" id="fMsg" style="margin-top:12px" aria-live="polite"></div>
    </div>
  </div>
  <div class="stick2">
    <div class="card pane rv d1">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><h3>private balances</h3><button class="btn btn-g btn-s" id="bSync" type="button">sync</button></div>
      <p class="sub">decrypted here with your viewing key. redacted until you reveal them.</p>
      <div class="bal" id="bal"><div class="empty"><b>no private wallet yet.</b>make one in step 2.</div></div>
      <div style="margin-top:14px"><button class="btn btn-g btn-s" id="bReveal" type="button" disabled>reveal amounts</button></div>
    </div>
    <div class="card pane rv d2">
      <h3>your seal link</h3><p class="sub">share it and anyone can seal to you in one click.</p>
      <div class="kv"><span>private address</span><b id="pAddr">—</b></div>
      <div style="margin-top:12px"><button class="btn btn-g btn-s" id="bLink" type="button" disabled>copy my seal link</button></div>
    </div>
    <div class="card pane rv d3">
      <h3>the ring</h3>
      <div class="kv"><span>status</span><b id="rS">reading…</b></div>
      <div class="kv"><span>last hour</span><b id="rH">…</b></div>
      <div class="kv"><span>network</span><b>solana mainnet</b></div>
    </div>
  </div>
</div>
'''

RINGS = '''
<div class="phead">
  <div class="eye rv"><b>the</b> ring</div>
  <h1 class="rv">The ring, <em>live.</em></h1>
  <p class="rv d1">Every transaction that touches the Solana Privacy Rings program, read from the chain. Wallets show. Amounts don't, and nothing on this page decrypts anything.</p>
</div>
<div class="live" style="margin-top:36px">
  <div class="card rv"><span>last hour</span><b id="lH">…</b><small>ring transactions</small></div>
  <div class="card rv d1"><span>last 24 hours</span><b id="lD">…</b><small id="lDs">ring transactions</small></div>
  <div class="card rv d2"><span>solana slot</span><b id="lS">…</b><small id="lT">reading…</small></div>
  <div class="card rv d3"><span>SOL</span><b id="lP">…</b><small>from Jupiter</small></div>
</div>
<div class="card bars rv" id="bars"><div class="ch" id="ch"></div><div class="ax"><span>24 hours ago</span><span>ring transactions per hour</span><span>now</span></div></div>
<div class="lay" style="margin-top:22px">
  <div class="card pane rv"><h3>latest ring transactions</h3><p class="sub">each one opens on Solscan. you'll see the wallets and the proof, never the amount.</p><div class="sigs" id="sigs"><a><span class="faint">reading the chain…</span></a></div></div>
  <div class="card pane rv d1"><h3>the program</h3><p class="sub">the onchain address every ring transaction touches.</p><div class="kv"><span>program</span><b id="prog">—</b></div><div class="kv"><span>read from</span><b>solana mainnet</b></div><div class="kv"><span>refreshes</span><b>every 30 seconds</b></div><div style="margin-top:14px"><a class="btn btn-g btn-s" id="progL" href="#" target="_blank" rel="noopener">open on solscan ↗</a></div></div>
</div>
'''

SCAN = '''
<div class="phead">
  <div class="eye rv"><b>scan</b> a wallet</div>
  <h1 class="rv">What the chain <em>says about you.</em></h1>
  <p class="rv d1">Paste any wallet. This is what anyone can read about it right now, and the part HELUX would turn into ciphertext.</p>
</div>
<div class="card pane rv" style="margin-top:32px"><div style="display:flex;gap:12px;flex-wrap:wrap"><div class="inp" style="flex:1 1 320px"><input id="sIn" placeholder="a Solana wallet address" autocomplete="off" spellcheck="false"></div><button class="btn btn-p" id="sGo" type="button">scan</button><button class="btn btn-g" id="sMe" type="button">scan my wallet</button></div><div class="msg" id="sMsg" style="margin-top:10px"></div></div>
<div id="sOut"></div>
'''

DOCS = '''
<div class="phead">
  <div class="eye rv"><b>the</b> docs</div>
  <h1 class="rv">How HELUX <em>works.</em></h1>
  <p class="rv d1">What you sign, what the chain sees, where your keys live, and what isn't proven yet.</p>
</div>
<div class="docs">
  <nav class="toc" aria-label="On this page"><a href="#what">what it is</a><a href="#see">what's visible</a><a href="#keys">your keys</a><a href="#shield">shield</a><a href="#seal">seal</a><a href="#unshield">unshield</a><a href="#stash">stash</a><a href="#ring">the ring</a><a href="#limits">limits</a><a href="#unproven">not proven yet</a><a href="#builders">for builders</a></nav>
  <div class="doc">
    <h2 id="what">what it is</h2>
    <p>HELUX is a front end for <b>Solana Privacy Rings</b>, the shielded pool Helius put live on mainnet on 10 November 2026. It lets you shield any coin into a ring, send it privately, and take it back out. Your wallet stays public. Your amounts don't.</p>
    <h2 id="see">what's visible</h2>
    <ul><li><b>visible:</b> both wallets in a transfer, the fact that a ring transfer happened, and every deposit into the ring or withdrawal out of it, with its amount.</li><li><b>hidden:</b> which coin moved inside the ring, how much, and every balance held inside it.</li><li><b>not yet:</b> anonymous rings that hide who paid whom. Helius has them under audit; they aren't live.</li></ul>
    <h2 id="keys">your keys</h2>
    <p>Your private wallet is derived from <b>one signature</b> your own wallet makes over a fixed message, inside this browser tab. That signature is secret key material: HELUX keeps it in memory, never sends it anywhere, and forgets it when you close the tab. Your Solana wallet still signs every transaction itself.</p>
    <p><b>proofs:</b> to seal or unshield, the SDK completes the proof inputs with a secret from your keys and sends them, encrypted, to the ring's prover. The prover first has to prove it runs inside an attested secure enclave (a TEE), or nothing is sent. Browsers can't reach the prover directly, so the request passes through HELUX's server, which can't read it: it's encrypted end to end to the enclave.</p>
    <p><b>sync:</b> your tab asks the ring's indexer for the encrypted notes that belong to your keys, then decrypts them right here. Those lookups also pass through HELUX's server, because browsers can't call the indexer directly. Nothing is stored or logged.</p>
    <p><b>registration</b> is one public transaction that links your Solana address to your private address, so others can seal to you. It doesn't reveal any balance.</p>
    <h2 id="shield">shield</h2>
    <p>A deposit into the ring. SOL, SPL tokens and Token-2022 tokens all work. The deposit is public: anyone sees your wallet, the coin and the amount going in. From then on, what you hold inside is ciphertext.</p>
    <h2 id="seal">seal</h2>
    <p>A private transfer to another registered wallet. A zero-knowledge proof moves the value; the chain checks the proof, never the numbers. If the receiver isn't registered, a seal can't reach them, so the app offers a public unshield to them instead and says it's public.</p>
    <h2 id="unshield">unshield</h2>
    <p>A withdrawal to any public address. Leaving the ring is public again, so the amount out is visible.</p>
    <h2 id="stash">stash</h2>
    <p>Two steps in one place: swap SOL for hSOL, Helius's staking token, then shield the hSOL. Staking yield accrues inside the token's price, so the stash keeps earning while the balance stays encrypted.</p>
    <h2 id="ring">the ring</h2>
    <p>The ring is a program on Solana: <code id="dProg">ring1GaLCuJnkUMVkX2JeZLTTX17wKsV4fZmPVzXANW</code>. The live page reads every transaction that touches it. A ring transfer costs about 140,000 compute units, and one ring tree handles roughly 86 private transfers per block.</p>
    <h2 id="limits">limits</h2>
    <ul><li>Wallets stay public. HELUX hides coins and amounts, not counterparties.</li><li>Deposits and withdrawals are public by design.</li><li>A seal needs a registered receiver.</li><li>Privacy Rings is in beta. Audits: Certora, OtterSec, ZK Security. Formal verification is due by the end of 2026.</li><li>Your wallet must be able to sign Solana's newer version-1 transactions, which proof-carrying transfers need. If yours can't yet, the app says so before anything is sent.</li></ul>
    <h2 id="unproven">not proven yet</h2>
    <p>What's built and what's been seen working are different things. Today:</p>
    <ul><li>The private wallet derivation is the SDK's own, and it runs in the browser.</li><li>Shield, seal and unshield are built with the SDK against mainnet endpoints, but the first real transfer through this site is the first proof.</li><li>Stash needs a Jupiter swap to hSOL before the shield. Both halves are standard, but they haven't run together here yet.</li></ul>
    <h2 id="builders">for builders</h2>
    <p>Everything here is public: the ring reads come from Solana RPC, the shielded state from the Privacy Rings indexer, and proofs from Helius's attested prover. The SDK is <code>@heliuslabs/zolana</code>.</p>
  </div>
</div>
'''

NF = '''
<div class="nf"><div><img src="/assets/img/mark-480.png" alt=""><h1>404</h1><p>this page was x'd out.</p><div style="display:flex;gap:10px;justify-content:center;margin-top:26px"><a class="btn btn-p" href="/">home</a><a class="btn btn-g" href="/app">open the app</a></div></div></div>
'''

if __name__ == '__main__':
    page('index', 'The onchain privacy layer. Your wallet stays public, your amounts don\'t: shield, seal and stash any coin on Solana Privacy Rings.', HOME, script='home.js', mainattr='', wrap=False)
    page('app', 'Your private wallet: shield, seal and unshield any coin through Solana Privacy Rings.', APP)
    page('rings', 'Solana Privacy Rings, live: every ring transaction, read from the chain.', RINGS)
    page('scan', 'What the chain says about any wallet, and what HELUX would hide.', SCAN)
    page('docs', 'How HELUX works: what you sign, what the chain sees, where your keys live.', DOCS)
    page('404', 'This page was x\'d out.', NF, mainattr='', wrap=False)
