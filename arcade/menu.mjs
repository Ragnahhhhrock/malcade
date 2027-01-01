// The game menu: parent categories, each with its child categories, and a picture of every game.
// `npm run build` writes it into public/index.html and cuts the pictures (public/thumb) from the cabinets' artwork.
import fs from 'fs';import {GAMES,newUntil} from './games.js';
const OURS=[
 ['Drive and fly',[['Cars',['outbackrun','handbrakehero','tiltrally']],['Planes',['kestrelstrike','hornetbay','ranairwing','flykaitak','projectx15']]]],
 ['Action',[['Jump and run',['bellhop','moonpaw','sketchbound','sugarbrickroad']],['Smash and swat',['baublesmash','pumpkinsmash','tinselpatrol']],['Shoot and stack',['bubblebauble','striketris']]]],
 ['Music',[['Dance and drums',['breakdancehero','tablahero']],['On the decks',['crossfaderhero']]]],
 ['Draw and think',[['Drawing',['shaperush','shaperecall','doodleduel']],['Spot it',['freohunt','typerush','findbarry']]]],
 ['Table and sport',[['Pinball and putting',['jingleflip','santaputt']],['Skating',['kickflipcity']]]],
 ['Something odd',[['Snags and queues',['sausagesizzlehero','stuckinline']],['Play with others',['lanparty1998']]]],
];
// A copy leaves out the games it doesn't keep, and adds its own under the category each one names
const here=new Set(GAMES.filter(g=>!g.own).map(g=>g.slug)),mine=GAMES.filter(g=>g.own);
export const MENU=OURS.map(([p,kids])=>[p,kids.map(([c,l])=>[c,l.filter(s=>here.has(s))]).filter(c=>c[1].length)]).filter(p=>p[1].length);
for(const c of new Set(mine.map(g=>g.category))){const l=mine.filter(g=>g.category===c).map(g=>g.slug),p=MENU.find(p=>p[0]===c);p?p[1].push(['More',l]):MENU.push([c,[[c,l]]])}
const by=Object.fromEntries(GAMES.map(g=>[g.slug,g])),n=c=>c[1].length,esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;').replace("'",'’');
// The tag carries its last day, and main.js takes it off after that
const tag=l=>{const t=Math.max(0,...l.map(newUntil));return t?`<em class="new" data-until="${new Date(t).toISOString().slice(0,10)}">New game</em>`:''};
const card=s=>{const g=by[s];return`<li><a href="${g.page||g.url}" data-g="${s}"><img src="/thumb/${s}.webp" alt="" width="320" height="168" loading="lazy" decoding="async"><b>${esc(g.name)}</b>${tag([s])}<span class="${g.area}">${g.area==='m'?'Mobile first':'Desktop only'}</span></a></li>`};
export const html=()=>MENU.map(([name,kids],i)=>{const all=kids.reduce((a,c)=>a+n(c),0);return`<details class="cat"${i?'':' open'}>
<summary><span class="fan" aria-hidden="true">${kids.flatMap(c=>c[1]).slice(0,3).map(s=>`<img src="/thumb/${s}.webp" alt="" width="320" height="168">`).join('')}</span><b>${esc(name)}</b>${tag(kids.flatMap(c=>c[1]))}<i>${all} ${all===1?'game':'games'}</i></summary>
<div class="kids" role="group" aria-label="${esc(name)}"${kids.length>1?'':' hidden'}><button aria-pressed="true" data-k="">All ${all}</button>${kids.map((c,j)=>`<button aria-pressed="false" data-k="${j}">${esc(c[0])} ${n(c)}</button>`).join('')}</div>
${kids.map((c,j)=>`<section data-k="${j}"><h3>${esc(c[0])}</h3>\n<ul>\n${c[1].map(card).join('\n')}\n</ul></section>`).join('\n')}
</details>`}).join('\n');
export async function write(){const f='public/index.html',t=fs.readFileSync(f,'utf8'),a='<!-- menu -->',b='<!-- /menu -->',i=t.indexOf(a),j=t.indexOf(b);if(i<0||j<0)throw Error('no menu marks in index.html');fs.writeFileSync(f,t.slice(0,i+a.length)+'\n'+html()+'\n'+t.slice(j));
  const {default:sharp}=await import('sharp');fs.mkdirSync('public/thumb',{recursive:true});for(const g of GAMES){const o=`public/thumb/${g.slug}.webp`,s=`public/art/${g.slug}.webp`;if(!fs.existsSync(o)||fs.statSync(o).mtimeMs<fs.statSync(s).mtimeMs)await sharp(s).extract({left:0,top:0,width:640,height:336}).resize(320,168).webp({quality:76}).toFile(o)}}
