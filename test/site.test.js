import test from 'node:test';import assert from 'node:assert';import fs from 'node:fs';import {GAMES} from '../arcade/games.js';
const html=fs.readFileSync('public/index.html','utf8');
test('share tags and their files exist',()=>{for(const t of['og:title','og:description','og:image','og:url','twitter:card','twitter:image'])assert.match(html,new RegExp(`"${t}" content="[^"]+"`));assert.ok(fs.existsSync('public/og-image.jpg'))});
test('every local file the page names exists',()=>{for(const [,p] of html.matchAll(/(?:src|href)="\/([\w./-]+\.\w+)"/g))assert.ok(fs.existsSync('public/'+p),p)});
test('all 25 games are listed',()=>{assert.equal(GAMES.length,25);for(const g of GAMES)assert.ok(html.includes(`<a href="${g.url}" data-g="${g.slug}">`),g.slug)});
test('every game has artwork and may load in the page',async()=>{const {default:w}=await import('../src/worker.js');const r=await w.fetch(new Request('https://x/'),{ASSETS:{fetch:async()=>new Response('')}}),c=r.headers.get('content-security-policy');for(const g of GAMES){assert.ok(fs.existsSync(`public/art/${g.slug}.webp`),g.slug);assert.ok(c.includes(new URL(g.url).origin),g.slug)}});
