// Turns a copy of this repo into an arcade of your own games: `npm run mine`. Reads my-arcade.json (see OWN-ARCADE.md). Safe to run again after a change.
import fs from 'fs';import {pathToFileURL} from 'url';
import MY,{OWN,SITE,CABINETS,slugOf} from './own.js';import {GAMES,MALCADE,KEPT} from './games.js';import {html as menu,write} from './menu.mjs';import {DONATE} from './change.js';
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'),css=n=>'#'+n.toString(16).padStart(6,'0');
const TAKEN=['privacy','404','index','preview','arcade','art','attract','fonts','g','share','thumb'];
const web=u=>{try{return new URL(u).protocol==='https:'}catch{return false}};
// What is wrong with my-arcade.json, in words
export function problems(m){const p=[],seen=new Set;
  for(const k of['name','by'])if(!m[k])p.push(`"${k}" is missing.`);for(const k of['address','source'])if(!web(m[k]))p.push(`"${k}" must be a full address that starts with https://`);
  if(!GAMES.length)p.push('There are no games. Keep some of Malcade\'s, or add your own to "games".');const ours=new Set(MALCADE.map(g=>g.slug));for(const s of[...(Array.isArray(m.malcadeGames)?m.malcadeGames:[]),...(m.remove||[])])if(!ours.has(s))p.push(`"${s}" is not one of Malcade's games. Use the name in its address, such as "outbackrun".`);
  if(m.donate!==undefined&&m.donate!==false&&!web(m.donate?.url))p.push('"donate" must be false, or have a "url" that starts with https://');
  for(const g of m.games||[]){const n=g.name||'A game with no name',s=g.slug||slugOf(g.name||'');if(!g.name)p.push('A game has no "name".');else if(!/^[a-z0-9]+$/.test(s))p.push(`${n}: add a "slug" of small letters and numbers, for its address.`);
    if(TAKEN.includes(s))p.push(`${n}: its address, /${s}, is already used. Give it another "slug".`);if(ours.has(s))p.push(`${n}: /${s} belongs to one of Malcade's games. Give yours another "slug".`);if(seen.has(s))p.push(`${n}: two games share the address /${s}. Give one another "slug".`);seen.add(s);
    if(!web(g.url))p.push(`${n}: "url" must start with https://`);if(g.cabinet&&!CABINETS.includes(g.cabinet))p.push(`${n}: "cabinet" must be one of ${CABINETS.join(', ')}.`);
    if(g.asks&&!['camera','microphone'].includes(g.asks))p.push(`${n}: "asks" must be camera or microphone.`);if(g.picture&&!fs.existsSync(g.picture))p.push(`${n}: there is no picture at ${g.picture}.`)}
  return p}
// Will this page load inside the arcade? Sites say no with one of two headers
export function framed(headers,home){const c=(headers.get('content-security-policy')||'').split(/[;,]/).map(s=>s.trim()).filter(s=>/^frame-ancestors(\s|$)/i.test(s));
  if(c.length){const h=new URL(home);return c.every(d=>d.split(/\s+/).slice(1).some(a=>{a=a.toLowerCase().replace(/\/$/,'');if(a==='*'||a==='https:')return true;const b=a.replace(/^https:\/\//,'').replace(/:443$/,'');return b===h.host||b.startsWith('*.')&&h.host.endsWith(b.slice(1))}))}
  return!/deny|sameorigin/i.test(headers.get('x-frame-options')||'')}
const BADGE=/<a href="https:\/\/malgordon\.com"[^>]*><svg[\s\S]*?<\/svg><\/a>/;
// The licence asks every copy to show this when it opens: the badge, its link, the phrase and the copyright line
export const credit=badge=>`${badge}<span style="white-space:nowrap;line-height:1.3">Built with Malcade by Mal Gordon<br><small>© 2026 Malcolm Gordon</small></span>`;
// The opening page, with your name, words and games in place of Malcade's
export function page(t){const rep=(re,s)=>{if(!re.test(t))throw Error(`index.html no longer has ${re}. Update arcade/mine.mjs to match.`);t=t.replace(re,()=>s)},n=esc(SITE.name),d=esc(MY.tagline||`Walk around ${SITE.name}, a 3D arcade. Step up to a machine and play.`),alt=`The name ${n} in lights`;
  const badge=t.match(BADGE)?.[0];if(!badge)throw Error('The Mal Gordon badge is missing from index.html. The licence asks for it: put it back first.');
  for(const[k,v]of Object.entries({description:d,author:esc(MY.by),'application-name':n,'apple-mobile-web-app-title':n,'og:site_name':n,'og:url':SITE.address+'/','og:title':n,'og:description':d,'og:image':SITE.address+'/og-image.jpg','og:image:alt':alt,'twitter:title':n,'twitter:description':d,'twitter:image':SITE.address+'/og-image.jpg','twitter:image:alt':alt}))
    rep(new RegExp(`<meta (name|property)="${k}" content="[^"]*">`),`<meta ${/^og:/.test(k)?'property':'name'}="${k}" content="${v}">`);
  rep(/<title>[^<]*/,`<title>${n}`);rep(/<link rel="canonical" href="[^"]*">/,`<link rel="canonical" href="${SITE.address}/">`);
  rep(/<script type="application\/ld\+json">[\s\S]*?<\/script>/,`<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'WebSite',name:SITE.name,url:SITE.address+'/',author:{'@type':'Person',name:MY.by}}).replace(/</g,'\\u003c')}</script>`);
  rep(/<h1[^>]*>[^<]*/,`<h1${SITE.name.length>9?' style="font-size:clamp(34px,4.6vw,60px)"':''}>${n}`);rep(/<p class="lead">[^<]*/,`<p class="lead">${d}`);
  rep(/<footer[^>]*>[\s\S]*?<\/footer>/,`<footer style="flex-wrap:wrap;gap:12px 24px">${credit(badge)}<a href="/privacy">Privacy</a><a href="${esc(MY.source)}">Source code</a></footer>`);
  // the Donate buttons say who the money goes to. With "donate": false they stay in the page, hidden and with no link, so the setting can be changed back
  let gives=0;t=t.replace(/<a [^>]*data-give[^>]*>[^<]*<\/a>/g,a=>{const i=gives++,last=a.includes('id="give"');return`<a class="btn${last?' main':''}" data-give${DONATE?` href="${esc(DONATE.url)}" title="${esc(DONATE.label)}"`:''} target="_blank" rel="noopener"${last?' id="give"':''}${last||!DONATE?' hidden':''}>${i||!DONATE?'Donate':esc(DONATE.label.split(', ')[0])}</a>`});
  if(gives!==3)throw Error('index.html no longer has its three Donate buttons. Update arcade/mine.mjs to match.');
  rep(/<!-- menu -->[\s\S]*<!-- \/menu -->/,`<!-- menu -->\n${menu()}\n<!-- /menu -->`);return t}
const small=(t,title,d,path,body)=>{for(const[k,v]of Object.entries({description:d,author:esc(MY.by),'application-name':esc(SITE.name),'apple-mobile-web-app-title':esc(SITE.name),'og:site_name':esc(SITE.name),'og:url':SITE.address+path,'og:title':title,'og:description':d,'og:image':SITE.address+'/og-image.jpg','og:image:alt':`The name ${esc(SITE.name)} in lights`,'twitter:title':title,'twitter:description':d,'twitter:image':SITE.address+'/og-image.jpg','twitter:image:alt':`The name ${esc(SITE.name)} in lights`}))t=t.replace(new RegExp(`(<meta (?:name|property)="${k}" content=")[^"]*`),(m,a)=>a+v);
  return t.replace(/<title>[^<]*/,()=>`<title>${title}`).replace(/(<link rel="canonical" href=")[^"]*/,(m,a)=>a+SITE.address+path).replace(/<main[\s\S]*<\/main>/,()=>`<main class="in prose">${body}</main>`)};
// The pictures and sounds of Malcade's games may only be used to show those games (see LICENSING.md), so they go when a game does. Its films, design files and own share picture stay behind too
export const notYours=()=>[...MALCADE.filter(g=>!KEPT.includes(g)).flatMap(g=>[`public/art/${g.slug}.webp`,`public/thumb/${g.slug}.webp`,`public/share/${g.slug}.jpg`,`public/attract/${g.slug}.mp4`,`public/attract/${g.slug}.mp3`]),'design','graybox','promo','test/site.test.js','.github/FUNDING.yml'];
async function run(){
  if(!OWN){console.log('my-arcade.json is not filled in yet. Give it your "name", "by", "address" and "source" (my-arcade.example.json shows how), then run this again.');process.exitCode=1;return}
  const p=problems(MY);if(p.length){console.log('Fix these in my-arcade.json first:\n- '+p.join('\n- '));process.exitCode=1;return}
  const {default:sharp}=await import('sharp'),{build}=await import('./cabinets.js');
  const taken=new Set((MY.games||[]).map(g=>g.picture).filter(Boolean));for(const f of notYours())if(!taken.has(f))fs.rmSync(f,{recursive:true,force:true});
  for(const d of['art','share','thumb','attract'])fs.mkdirSync('public/'+d,{recursive:true});
  const words=(s,w,h,colour='#ffffff',font=['Rubik SemiBold','public/fonts/rubik-600.woff2'])=>sharp({text:{text:`<span foreground="${colour}">${esc(s)}</span>`,font:font[0],fontfile:font[1],rgba:true,width:Math.round(w),height:Math.round(h),align:'centre'}}).png().toBuffer();
  const plain=(w,h,c)=>sharp({create:{width:w,height:h,channels:3,background:c}});
  const sign=async(w,h)=>plain(w,h,'#150d2b').composite([{input:await words(SITE.name,w*.8,h*.4,'#ffc46b',['Pacifico','public/fonts/pacifico.woff2'])}]).png().toBuffer();
  // ---- a picture, name board, thumbnail and share picture for every game
  for(const g of GAMES.filter(g=>g.own)){const own=MY.games.find(m=>(m.slug||slugOf(m.name))===g.slug),W=640,b=build(g.slug).art.find(a=>a.k==='name'),H=Math.round(W*b.h/b.w);
    const pic=own.picture?await sharp(own.picture).resize(1200,630,{fit:'cover'}).flatten({background:css(g.body)}).png().toBuffer():await plain(1200,630,css(g.body)).composite([{input:await plain(1200,24,css(g.acc)).png().toBuffer(),left:0,top:606},{input:await words(g.name,g.cabinet==='tall'?330:560,300),gravity:'centre'}]).png().toBuffer();
    const board=await plain(W,H,css(g.body)).composite([{input:await words(g.name,W*.84,H*.6),gravity:'centre'}]).png().toBuffer();
    await plain(W,336+H,'#000000').composite([{input:await sharp(pic).resize(W,336,{fit:'fill'}).png().toBuffer(),left:0,top:0},{input:board,left:0,top:336}]).webp({quality:80}).toFile(`public/art/${g.slug}.webp`);
    await sharp(pic).jpeg({quality:82}).toFile(`public/share/${g.slug}.jpg`)}
  // ---- the site's own pictures
  await sharp(await sign(1200,630)).jpeg({quality:84}).toFile('public/og-image.jpg');await plain(1600,900,'#07050c').jpeg().toFile('public/room.jpg');
  const letter=await plain(512,512,'#150d2b').composite([{input:await words([...SITE.name][0],300,300,'#ffc46b'),gravity:'centre'}]).png().toBuffer();
  for(const[f,s]of[['icon-512',512],['icon-192',192],['apple-touch-icon',180]])await sharp(letter).resize(s).png().toFile(`public/${f}.png`);
  const ico=await sharp(letter).resize(32).png().toBuffer(),h=Buffer.alloc(22);h.writeUInt16LE(1,2);h.writeUInt16LE(1,4);h[6]=h[7]=32;h.writeUInt16LE(1,10);h.writeUInt16LE(32,12);h.writeUInt32LE(ico.length,14);h.writeUInt32LE(22,18);fs.writeFileSync('public/favicon.ico',Buffer.concat([h,ico]));
  // ---- pages
  const edit=(f,fn)=>fs.writeFileSync(f,fn(fs.readFileSync(f,'utf8'))),n=esc(SITE.name);
  edit('public/index.html',page);await write();
  edit('public/404.html',t=>small(t,`Page not found | ${n}`,'This page does not exist.','/404',`<h1>Out of order</h1><p>There is no page at this address. <a href="/">Go to ${n}</a>.</p>`));
  edit('public/privacy.html',t=>small(t,`Privacy | ${n}`,`What ${n} records.`,'/privacy',`<!-- mine -->
<p><a href="/">${n}</a></p><h1>Privacy</h1>
<p>${n} is run by ${esc(MY.by)}. There is no account.</p>
${KEPT.length?`<p>Mal Gordon's games are copies served through this site. They don't send your scores or visits to the games' own sites, but the ones you play with other people connect to their own servers. A few ask for your camera or microphone.</p>`:''}
${GAMES.some(g=>g.own)?`<p>${KEPT.length?'The other games load':'Each game loads'} from ${KEPT.length?'their own sites, so those sites\' privacy pages cover them':'its own site, so that site\'s privacy page covers it'}.</p>`:''}
${DONATE?`<p>The Donate buttons open a payment page on ${esc(new URL(DONATE.url).host)} in a new tab. ${MY.donate?`The money goes to ${esc(MY.donate.for||MY.by)}`:'The money goes to Mal Gordon, who made Malcade, and not to this arcade'}. That site takes the payment and its privacy policy covers your details.</p>`:''}
<p>If the owner has switched on Google Analytics, it counts visits, sets its own cookies, and Google receives your internet address and device details.</p>`));
  edit('public/site.webmanifest',t=>JSON.stringify({...JSON.parse(t),name:SITE.name,short_name:SITE.name,description:MY.tagline||SITE.name},null,1));
  fs.writeFileSync('public/robots.txt',`User-agent: *\nAllow: /\n\nSitemap: ${SITE.address}/sitemap.xml\n`);
  fs.writeFileSync('public/sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['','privacy',...GAMES.map(g=>g.slug)].map(s=>`<url><loc>${SITE.address}/${s}</loc></url>`).join('\n')}\n</urlset>\n`);
  // ---- deploys to your own Cloudflare account, not to Malcade's address
  edit('wrangler.toml',t=>t.replace(/^name = .*/m,`name = "${SITE.name.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,50)||'my-arcade'}"`).replace(/^routes = \[\n[^\]]*malcade\.malgordon\.com[^\]]*\]\n\n?/m,''));
  await import('./build.mjs');
  // ---- can each game load on its machine?
  const blocked=[],lost=[];await Promise.all((MY.games||[]).filter(g=>g.open!=='tab').map(async g=>{try{const r=await fetch(g.url,{signal:AbortSignal.timeout(15000)}),a=new URL(g.url),z=new URL(r.url),bare=u=>u.host.replace(/^www\./,'');await r.body?.cancel();
    if(!r.ok)lost.push(`${g.name}: the site answered ${r.status}.`);else if(bare(a)!==bare(z)||z.protocol!=='https:')lost.push(`${g.name}: it moves to ${z.origin}. Use that address as its "url".`);else if(!framed(r.headers,SITE.address))blocked.push(g.name)}catch{lost.push(`${g.name}: no answer from ${g.url}`)}}));
  console.log(`\n${SITE.name} is built, with ${GAMES.length} ${GAMES.length===1?'machine':'machines'}.`);
  if(blocked.length)console.log(`\nThese sites refuse to load inside another site, so their screens would stay empty. Add "open": "tab" to each, and it opens in a new tab instead:\n- ${blocked.join('\n- ')}`);
  if(lost.length)console.log(`\nCheck these addresses:\n- ${lost.join('\n- ')}`);
  if(!blocked.length&&!lost.length&&MY.games?.length)console.log('Every game you added can be opened.');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await run();
