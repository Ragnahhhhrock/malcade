// Packs what ran2.mjs baked from ranairwing.com into cab/ranairwing: src/models.json and files/deck.webp
import fs from 'fs';import {pack,cull} from './pack.mjs';import {createRequire} from 'module';const sharp=createRequire('/home/user/malcade/')('sharp');
const M=JSON.parse(fs.readFileSync('ran2.json')),D='/home/user/malcade/cab/ranairwing';
const orange=(r,g,b)=>{const l=(r+g+b)/3;return l>45?[Math.min(255,120+l*.75),Math.min(170,40+l*.42),18].map(v=>v|0):[r,g,b]};
// the wheels and hook are what the aircraft with them down has and the other lacks
const less=(a,b)=>{const key=(m,i)=>m.pos.slice(i,i+9).map(v=>v.toFixed(2)).join(),have=new Set,o={pos:[],col:[]};for(let i=0;i<b.pos.length;i+=9)have.add(key(b,i));for(let i=0;i<a.pos.length;i+=9)if(!have.has(key(a,i))){o.pos.push(...a.pos.slice(i,i+9));o.col.push(...a.col.slice(i,i+9))}return o};
const o={a4:pack(M.a4,{grid:.012}),a4g:pack(less(M.a4full,M.a4),{grid:.02}),a4x:pack(M.a4,{grid:.2,tint:orange}),a4b:pack(M.a4,{grid:.1}),s2:pack(M.s2,{grid:.07}),s2g:pack(less(M.s2full,M.s2),{grid:.05}),
 ship:pack(cull(M.ship,t=>Math.max(t[1],t[4],t[7])>-1&&!(Math.max(t[1],t[4],t[7])<11.4&&[0,3,6].every(k=>Math.abs(t[k])<8&&Math.abs(t[k+2])<90))),{grid:.14}),perth:pack(M.e_HMASPerth,{grid:.3}),derwent:pack(M.e_HMASDerwent,{grid:.3}),shadow:pack(M.e_HMASDerwent,{grid:.3,tint:(r,g,b)=>[r*.72|0,g*.78|0,b*.74|0]}),supply:pack(M.e_HMASSupply,{grid:.3}),pilot:pack(M.pilot,{grid:.05}),aim9:pack(M.aim9,{grid:.04}),bomb:pack(M.bomb,{grid:.05}),torp:pack(M.torp,{grid:.05})};
for(const n of['sleeve','sub','raft','big','drone','rkt','seaking'])o[n]=pack(M[n]);
let t=0;for(const[n,m]of Object.entries(o)){t+=m.p.length+m.c.length;console.log(n,m.n/3,'tris',(m.p.length+m.c.length)>>10,'KB')}
fs.writeFileSync(D+'/src/models.json',JSON.stringify(o));fs.mkdirSync(D+'/files',{recursive:true});await sharp(Buffer.from(M.deckpng.split(',')[1],'base64')).webp({quality:82}).toFile(D+'/files/deck.webp');console.log('total',t>>10,'KB deck',fs.statSync(D+'/files/deck.webp').size>>10,'KB parked',JSON.stringify(M.parked));
