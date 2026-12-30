import worker from '../src/worker.js';
import test from 'node:test';import assert from 'node:assert';import fs from 'node:fs';import {GAMES} from '../arcade/games.js';
const html=fs.readFileSync('public/index.html','utf8');
test('share tags and their files exist',()=>{for(const t of['og:title','og:description','og:image','og:url','twitter:card','twitter:image'])assert.match(html,new RegExp(`"${t}" content="[^"]+"`));assert.ok(fs.existsSync('public/og-image.jpg'))});
test('every local file the page names exists',()=>{for(const [,p] of html.matchAll(/(?:src|href)="\/([\w./-]+\.\w+)"/g))assert.ok(fs.existsSync('public/'+p),p)});
test('all 25 games are listed',()=>{assert.equal(GAMES.length,25);for(const g of GAMES)assert.ok(html.includes(`<a href="${g.url}" data-g="${g.slug}">`),g.slug)});
test('every game has artwork and may load in the page',async()=>{const {default:w}=await import('../src/worker.js');const r=await w.fetch(new Request('https://x/'),{ASSETS:{fetch:async()=>new Response('')}}),c=r.headers.get('content-security-policy');for(const g of GAMES){assert.ok(fs.existsSync(`public/art/${g.slug}.webp`),g.slug);assert.ok(c.includes(new URL(g.url).origin),g.slug)}});

test('working machines: games are served read-only under /g/, with their controls hooked up', async () => {
  const real = globalThis.fetch, asked = [];
  globalThis.fetch = async (u) => { asked.push(String(u)); return new Response('<html><head><title>x</title></head><body><script src="https://www.googletagmanager.com/gtag/js?id=G-1"></script><img src="/a.png"><script>$(\'play\').onclick=1</script></body></html>', { headers: { 'content-type': 'text/html', 'set-cookie': 'a=b' } }); };
  try {
    const r = await worker.fetch(new Request('https://malcade.malgordon.com/g/bubblebauble/'), {}), h = await r.text();
    assert.equal(asked[0], 'https://bubblebauble.com/');
    assert.match(h, /src="\/bridge\.js" data-g="bubblebauble"/); assert.match(h, /src="\/g\/bubblebauble\/a\.png"/); assert.match(h, /window\.__cab=/); assert.doesNotMatch(h, /googletagmanager/);
    assert.equal(r.headers.get('set-cookie'), null); assert.equal(r.headers.get('x-robots-tag'), 'noindex'); assert.match(r.headers.get('content-security-policy'), /frame-ancestors 'self'/);
    assert.equal((await worker.fetch(new Request('https://malcade.malgordon.com/g/bubblebauble/api/score', { method: 'POST', body: '{}' }), {})).status, 405);
    assert.equal((await worker.fetch(new Request('https://malcade.malgordon.com/g/somewhere-else/'), {})).status, 404);
    assert.equal(asked.length, 1);
  } finally { globalThis.fetch = real; }
});

test('volume slider: on the page, and wired into the games', () => {
  assert.match(html, /<label id="vol" hidden>.*<input type="range"/); assert.match(fs.readFileSync('public/bridge.js', 'utf8'), /__cabVol/);
});
