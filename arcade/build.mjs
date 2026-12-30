// Bundles the arcade into public/arcade. With ART_DIR set to a folder of 1200x630 game pictures, also rebuilds public/art.
import {build as bundle} from 'esbuild';import fs from 'fs';import {GAMES} from './games.js';import {build} from './cabinets.js';
fs.rmSync('public/arcade',{recursive:true,force:true});
await bundle({entryPoints:{arcade:'arcade/main.js'},outdir:'public/arcade',bundle:true,splitting:true,format:'esm',minify:true,target:'es2022',chunkNames:'[name]-[hash]',legalComments:'eof'});
const dir=process.env.ART_DIR;
if(dir){const {default:sharp}=await import('sharp');fs.mkdirSync('public/art',{recursive:true});
 for(const g of GAMES){const f=['.jpg','.png'].map(e=>`${dir}/${g.slug}${e}`).find(p=>fs.existsSync(p)),n=build(g.slug).art.find(a=>a.k==='name');
  // the picture, 640x336, with a name board under it, cut to the shape of this cabinet's sign
  const W=640,H=Math.round(W*n.h/n.w),[x0,y0,x1,y1]=g.title,px=.02,py=.025,l=Math.max(0,x0-px)*1200|0,t=Math.max(0,y0-py)*630|0,w=Math.min(1200-l,(x1-x0+2*px)*1200|0),h=Math.min(630-t,(y1-y0+2*py)*630|0);
  const k=Math.min(W/w,H/h),tw=Math.round(w*k),th=Math.min(H,Math.round(h*k));
  // the board carries on in the colour at the edges of the title
  const edge=async x=>(await sharp(await sharp(f).extract({left:x,top:t,width:4,height:h}).png().toBuffer()).stats()).channels.slice(0,3).map(c=>c.mean),A=await edge(l),Z=await edge(l+w-4),hex=n=>'#'+n.toString(16).padStart(6,'0');
  const back=await sharp({create:{width:W,height:H,channels:3,background:g.letters?hex(g.board):`rgb(${A.map((v,i)=>(v+Z[i])/2).map(Math.round)})`}}).png().toBuffer();
  const e=Math.min(22,tw*.06),mask=Buffer.from(`<svg width="${tw}" height="${th}"><defs><linearGradient id="g"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="${e/tw}" stop-color="#fff"/><stop offset="${1-e/tw}" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs><rect width="${tw}" height="${th}" fill="url(#g)"/></svg>`);
  // two pictures show a slogan, not the name, so their boards are lettered here
  const title=g.letters?await sharp({text:{text:`<span foreground="${g.letters}">${g.name}</span>`,font:'Rubik SemiBold',fontfile:'public/fonts/rubik-600.woff2',rgba:true,width:Math.round(W*.86),height:Math.round(H*.62)}}).png().toBuffer():await sharp(f).extract({left:l,top:t,width:w,height:h}).resize(tw,th,{fit:'fill'}).ensureAlpha().composite([{input:mask,blend:'dest-in'}]).png().toBuffer();
  const strip=await sharp(back).composite([{input:title,gravity:'centre'}]).png().toBuffer();
  await sharp({create:{width:W,height:336+H,channels:3,background:'#000'}}).composite([{input:await sharp(f).resize(W,336,{fit:'fill'}).png().toBuffer(),left:0,top:0},{input:strip,left:0,top:336}]).webp({quality:80}).toFile(`public/art/${g.slug}.webp`)}}
// The preview page: the same arcade, with a few working machines to try
{const {DEF}=await import('./machine.js').catch(()=>({DEF:{}})),pick=GAMES.filter(g=>DEF[g.slug]);let h=fs.readFileSync('public/index.html','utf8');
 h=h.replace('<meta name="author"','<meta name="robots" content="noindex">\n<meta name="author"').replace(/<title>[^<]*/,'<title>Malcade preview: working machines').replace(/<link rel="canonical"[^>]*>\n/,'').replace(/<p class="lead">[^<]*/,`<p class="lead">${pick.length} machines to try. The game runs on the machine’s own screen, and you play it with the machine’s own controls.`)
  .replace(/<p class="go">[\s\S]*?<\/p>/,`<p class="go"><button id="in" class="main">Walk in</button><button id="see" hidden>See all</button>${pick.map(g=>`<button data-try="${g.slug}">${g.name}${g.area==='d'?' (computers only)':''}</button>`).join('')}</p>`);
 fs.writeFileSync('public/preview.html',h)}
