import test from 'node:test';import assert from 'node:assert';import fs from 'node:fs';
const html=fs.readFileSync('public/index.html','utf8');
test('share tags and their files exist',()=>{for(const t of['og:title','og:description','og:image','og:url','twitter:card','twitter:image'])assert.match(html,new RegExp(`"${t}" content="[^"]+"`));assert.ok(fs.existsSync('public/og-image.jpg'))});
test('every local file the page names exists',()=>{for(const [,p] of html.matchAll(/(?:src|href)="\/([\w./-]+\.\w+)"/g))assert.ok(fs.existsSync('public/'+p),p)});
test('all 33 games are listed',()=>assert.equal([...html.matchAll(/<li>/g)].length,33));
