import worker from '../src/worker.js';
import test from 'node:test';import assert from 'node:assert';import fs from 'node:fs';import {GAMES} from '../arcade/games.js';
const html=fs.readFileSync('public/index.html','utf8');
test('share tags and their files exist',()=>{for(const t of['og:title','og:description','og:image','og:url','twitter:card','twitter:image'])assert.match(html,new RegExp(`"${t}" content="[^"]+"`));assert.ok(fs.existsSync('public/og-image.jpg'))});
test('every local file the page names exists',()=>{for(const [,p] of html.matchAll(/(?:src|href)="\/([\w./-]+\.\w+)"/g))assert.ok(fs.existsSync('public/'+p),p)});
test('all 32 games are listed',()=>{assert.equal(GAMES.length,32);for(const g of GAMES)assert.ok(html.includes(`<a href="${g.page||g.url}" data-g="${g.slug}">`),g.slug)});
test('a game added after the first 31 says when, so it wears the New game tag',async()=>{const {ADDED,NEW_DAYS,isNew}=await import('../arcade/games.js');assert.equal(Object.keys(ADDED).length,GAMES.length-31,'add the new game to ADDED in arcade/games.js');
  for(const[g,d]of Object.entries(ADDED)){const t=Date.parse(d);assert.ok(GAMES.some(x=>x.slug===g),g);assert.ok(isNew(g,t)&&!isNew(g,t+NEW_DAYS*864e5),g);assert.match(html,new RegExp(`<em class="new" data-until="${new Date(t+NEW_DAYS*864e5).toISOString().slice(0,10)}">New game`))}});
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

test('a game made for the cabinet is served from here, with its sounds from the game it is based on', async () => {
  const { DEF } = await import('../arcade/machine.js'), run = DEF.hornetbay?.run; if (!run) return;
  const real = globalThis.fetch, asked = [], kept = GAMES.some((g) => g.slug === 'hornetbay'), at = (p, o) => worker.fetch(new Request('https://malcade.malgordon.com/g/' + run + p, o), { ASSETS: { fetch: async (r) => { const f = 'public' + new URL(r.url).pathname.replace(/\/$/, '/index.html'); return fs.existsSync(f) ? new Response(fs.readFileSync(f), { headers: { 'content-type': f.endsWith('html') ? 'text/html' : 'text/javascript' } }) : new Response('no', { status: 404 }); } } });
  globalThis.fetch = async (u) => { asked.push(String(u)); return new Response('sound', { headers: { 'content-type': 'audio/mpeg' } }); };
  try {
    if (!kept) return assert.equal((await at('/')).status, 404); // a copy without this machine
    const r = await at('/'), h = await r.text(); assert.equal(r.status, 200); assert.match(h, /src="\/bridge\.js" data-g="hornetbay-arcade"/); assert.equal(r.headers.get('x-robots-tag'), 'noindex'); assert.match(r.headers.get('content-security-policy'), /frame-ancestors 'self'/);
    assert.equal((await at('/game.js')).status, 200); assert.equal((await at('/nothing.js')).status, 404); assert.equal(asked.length, 0);
    assert.equal((await at('/music.mp3')).status, 200); assert.equal((await at('/sfx/boom.wav')).status, 200); assert.deepEqual(asked, ['https://www.hornetbay.com/audio/hornet-bay-anthem.mp3', 'https://www.hornetbay.com/sfx/boom.wav']);
    assert.ok([404, 405].includes((await at('/', { method: 'POST', body: '{}' })).status));
  } finally { globalThis.fetch = real; }
});

test('Fly Kai Tak Arcade is served from here, with its radio calls from flykaitak.com', async () => {
  const { DEF } = await import('../arcade/machine.js'), run = DEF.flykaitak?.run; if (!run) return;
  const real = globalThis.fetch, asked = [], kept = GAMES.some((g) => g.slug === 'flykaitak'), at = (p) => worker.fetch(new Request('https://malcade.malgordon.com/g/' + run + p), { ASSETS: { fetch: async (r) => { const f = 'public' + new URL(r.url).pathname.replace(/\/$/, '/index.html'); return fs.existsSync(f) ? new Response(fs.readFileSync(f), { headers: { 'content-type': f.endsWith('html') ? 'text/html' : 'text/javascript' } }) : new Response('no', { status: 404 }); } } });
  globalThis.fetch = async (u) => { asked.push(String(u)); return new Response('sound', { headers: { 'content-type': 'audio/mpeg' } }); };
  try {
    if (!kept) return assert.equal((await at('/')).status, 404);
    assert.equal((await at('/')).status, 200); for (const f of ['/game.js', '/files/city.bin', '/files/atlas.webp', '/files/aerial.webp']) assert.equal((await at(f)).status, 200, f);
    assert.equal((await at('/sfx/TWR-18bca76cdde6.mp3')).status, 200); assert.deepEqual(asked, ['https://flykaitak.com/assets/radio/TWR-18bca76cdde6.mp3']);
  } finally { globalThis.fetch = real; }
});

test('RAN Air Wing Arcade is served from here, with its music from ranairwing.com', async () => {
  const { DEF } = await import('../arcade/machine.js'), run = DEF.ranairwing?.run; if (!run) return;
  const real = globalThis.fetch, asked = [], kept = GAMES.some((g) => g.slug === 'ranairwing'), at = (p) => worker.fetch(new Request('https://malcade.malgordon.com/g/' + run + p), { ASSETS: { fetch: async (r) => { const f = 'public' + new URL(r.url).pathname.replace(/\/$/, '/index.html'); return fs.existsSync(f) ? new Response(fs.readFileSync(f), { headers: { 'content-type': f.endsWith('html') ? 'text/html' : 'text/javascript' } }) : new Response('no', { status: 404 }); } } });
  globalThis.fetch = async (u) => { asked.push(String(u)); return new Response('sound', { headers: { 'content-type': 'audio/mpeg' } }); };
  try {
    if (!kept) return assert.equal((await at('/')).status, 404);
    assert.equal((await at('/')).status, 200); for (const f of ['/game.js', '/files/deck.webp']) assert.equal((await at(f)).status, 200, f);
    assert.equal((await at('/music.mp3')).status, 200); assert.deepEqual(asked, ['https://ranairwing.com/assets/theme.mp3']);
  } finally { globalThis.fetch = real; }
});

test('volume slider: on the page, and wired into the games', () => {
  assert.match(html, /<label id="vol" hidden>.*<input type="range"/); assert.match(fs.readFileSync('public/bridge.js', 'utf8'), /__cabVol/);
});

test('every game is a working machine with a demo loop and a sound', async () => {
  const { DEF } = await import('../arcade/machine.js'), { PLAY } = await import('../src/play.js'), { loud } = await import('../arcade/floor.js');
  for (const { slug } of GAMES) { assert.ok(DEF[slug], slug); assert.ok(PLAY[slug], slug); for (const x of ['mp4', 'mp3']) assert.ok(fs.statSync(`public/attract/${slug}.${x}`).size > 9000, `${slug}.${x}`); }
  assert.equal(loud(1), 1); assert.equal(loud(12), 0); for (let d = 1; d < 11; d++) assert.ok(loud(d) > loud(d + 1), `louder at ${d} m`);
});

test('the preview address goes to the arcade', async () => {
  const r = await worker.fetch(new Request('https://malcade.malgordon.com/preview'), {}); assert.equal(r.status, 302); assert.equal(r.headers.get('location'), 'https://malcade.malgordon.com/');
});

test('every game has a permanent address with its own title and share picture', async () => {
  const env = { ASSETS: { fetch: async (r) => { assert.equal(new URL(r.url).pathname, '/'); return new Response(html, { headers: { 'content-type': 'text/html' } }); } } }, map = fs.readFileSync('public/sitemap.xml', 'utf8'), taken = fs.readdirSync('public').map((f) => f.replace(/\.html$/, ''));
  for (const g of GAMES) {
    const r = await worker.fetch(new Request(`https://malcade.malgordon.com/${g.slug}`), env), h = await r.text(), url = `https://malcade.malgordon.com/${g.slug}`;
    assert.equal(r.status, 200); assert.ok(h.includes(`<title>${g.name} at Malcade`), g.slug); for (const s of [`rel="canonical" href="${url}"`, `"og:url" content="${url}"`, `"og:image" content="https://malcade.malgordon.com/share/${g.slug}.jpg"`]) assert.ok(h.includes(s), s);
    assert.ok(fs.statSync(`public/share/${g.slug}.jpg`).size > 9000, g.slug); assert.ok(map.includes(`<loc>${url}</loc>`)); assert.ok(!taken.includes(g.slug), g.slug);
  }
  const r = await worker.fetch(new Request('https://malcade.malgordon.com/TypeRush/?a=1'), env); assert.equal(r.status, 301); assert.equal(r.headers.get('location'), 'https://malcade.malgordon.com/typerush?a=1');
});

test('the menu holds every game once, under a parent and a child, with its picture',async()=>{const {MENU,html:menu}=await import('../arcade/menu.mjs');const s=MENU.flatMap(p=>p[1].flatMap(c=>c[1]));assert.deepEqual([...s].sort(),GAMES.map(g=>g.slug).sort());assert.ok(html.includes(menu()),'run npm run build');const fs=await import('node:fs');for(const g of s)assert.ok(fs.existsSync(`public/thumb/${g}.webp`),g)});
test('the Donate links on the page match the one on the change machine',()=>{const url=fs.readFileSync('arcade/change.js','utf8').match(/MALS=\{url:'([^']+)'/)[1],on=[...html.matchAll(/data-give href="([^"]+)"/g)].map(m=>m[1]);assert.equal(on.length,3);for(const u of on)assert.equal(u,url)});
