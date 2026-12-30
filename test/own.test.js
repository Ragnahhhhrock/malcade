// A copy of the arcade with its own games (my-arcade.json). Runs in Malcade and in copies.
import test from 'node:test';import assert from 'node:assert';import fs from 'node:fs';
import {OWN,place,slugOf,CABINETS} from '../arcade/own.js';import {SPOTS,GAMES} from '../arcade/games.js';import {framed,problems} from '../arcade/mine.mjs';import {build} from '../arcade/cabinets.js';import {DONATE,donation} from '../arcade/change.js';import {DEF} from '../arcade/machine.js';
const H=o=>new Headers(o),home='https://arcade.example.com';
test('knows which sites refuse to load inside the arcade',()=>{
  assert.ok(framed(H({}),home));assert.ok(!framed(H({'x-frame-options':'DENY'}),home));assert.ok(!framed(H({'x-frame-options':'SAMEORIGIN'}),home));
  assert.ok(!framed(H({'content-security-policy':"default-src 'self'; frame-ancestors 'none'"}),home));assert.ok(!framed(H({'content-security-policy':"frame-ancestors 'self'"}),home));
  assert.ok(framed(H({'content-security-policy':'frame-ancestors https://*.example.com','x-frame-options':'DENY'}),home));assert.ok(framed(H({'content-security-policy':'frame-ancestors *'}),home));assert.ok(!framed(H({'content-security-policy':'frame-ancestors https://other.com'}),home))});
const big=n=>({x:n,z:0,area:n%2?'d':'m',big:true}),spots=[...Array.from({length:6},(_,i)=>big(i)),...Array.from({length:25},(_,i)=>({x:i,z:9,area:i%2?'d':'m',big:false}))];
test('own games each get their own floor space, and big cabinets a big one',()=>{
  const list=spots.map((_,i)=>({name:'Game '+i,url:'https://a.com/',cabinet:i<6?['car','plane','jet'][i%3]:'upright',desktop:i%2>0})),g=place(list,spots);
  assert.equal(new Set(g.map(o=>o.x+','+o.z)).size,31);for(const o of g.slice(0,6))assert.equal(o.z,0);assert.equal(place([{name:'A'}],spots)[0].z,9,'a small machine leaves the big spaces free');
  assert.throws(()=>place([...list,{name:'One more'}],spots),/No floor space/);assert.throws(()=>place(Array(7).fill({name:'Car',cabinet:'car'}),spots),/as a car/)});
test('there is floor space beside the machines that are there: nothing overlaps, and every machine can be walked up to',()=>{
  const all=[...GAMES.map(g=>[g,build(g.slug,true,g.own?0:DEF[g.slug].rig||1)]),...SPOTS.filter(s=>!GAMES.some(g=>g.x===s.x&&g.z===s.z)).map(s=>[s,{size:[.9,1],stand:1.15}])].map(([g,b])=>{const s=Math.sin(g.turn),c=Math.cos(g.turn),w=(b.size[0]*Math.abs(c)+b.size[1]*Math.abs(s))/2,d=(b.size[0]*Math.abs(s)+b.size[1]*Math.abs(c))/2,k=b.side||0;return{n:g.name||[g.x,g.z],box:[g.x-w,g.x+w,g.z-d,g.z+d],at:[g.x+k*c+b.stand*s,g.z-k*s+b.stand*c]}});
  if(DONATE)all.push({n:'Change machine',box:[-3.51,-2.59,-9.75,-9.03],at:[-3.05,-7.9]}); // arcade/change.js
  const walls=[[8.5,8.7,-10,-2.4],[8.5,8.7,.4,8]],r=.28,free=(x,z)=>x>-16+r&&x<20.4-r&&z>-10+r&&z<8-r&&![...walls,...all.map(o=>o.box)].some(b=>x>b[0]-r&&x<b[1]+r&&z>b[2]-r&&z<b[3]+r);
  all.forEach((o,i)=>all.slice(0,i).forEach(p=>assert.ok(!(o.box[0]<p.box[1]&&o.box[1]>p.box[0]&&o.box[2]<p.box[3]&&o.box[3]>p.box[2]),`${o.n} / ${p.n}`)));
  const k=(x,z)=>x+','+z,q=[[-7,28]],seen=new Set(['-7,28']);while(q.length){const[x,z]=q.pop();for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const n=k(x+a,z+b);if(!seen.has(n)&&free((x+a)*.2,(z+b)*.2)){seen.add(n);q.push([x+a,z+b])}}}
  for(const o of all){assert.ok(free(...o.at),`${o.n} is blocked`);const[x,z]=o.at.map(v=>Math.round(v/.2));assert.ok([0,1,-1].some(a=>[0,1,-1].some(b=>seen.has(k(x+a,z+b)))),`${o.n} can't be reached`)}});
test('says what is wrong with a list of games',()=>{
  const ok={name:'A',by:'B',address:home,source:home,games:[{name:'Café Racer',url:'https://a.com/',cabinet:CABINETS[0]}]};assert.deepEqual(problems(ok),[]);assert.equal(slugOf('Café Racer'),'caferacer');
  assert.equal(problems({...ok,address:'',games:[{name:'Privacy',url:'http://a.com'},{name:'X',url:'https://a.com',cabinet:'boat'},{name:'Outback Run',url:'https://a.com'}],remove:['nope']}).length,6)});
test('the donation machine in a copy says who the money goes to, and can be changed or removed',()=>{
  const mals=donation(false,{});assert.deepEqual(donation(true,{by:'Sam'}),{...mals,label:'Support Mal Gordon, creator of Malcade'});assert.equal(donation(true,{donate:false}),null);
  assert.deepEqual(donation(true,{by:'Sam',donate:{url:'https://pay.example.com/'}}),{url:'https://pay.example.com/',price:'',label:'Support Sam'});assert.ok(problems({donate:true}).some(p=>p.includes('"donate"')));
  if(OWN){const g=[...fs.readFileSync('public/index.html','utf8').matchAll(/<a [^>]*data-give[^>]*>/g)].map(m=>m[0]);assert.equal(g.length,3);for(const a of g)assert.equal(/ href="([^"]*)"/.exec(a)?.[1],DONATE?.url.replace(/&/g,'&amp;'))}});
test('the Mal Gordon badge and its link show on the opening page, as the licence asks',()=>{
  const h=fs.readFileSync('public/index.html','utf8');assert.match(h,/<a href="https:\/\/malgordon\.com"[^>]*><svg[\s\S]*?<\/svg><\/a>/);if(OWN){assert.match(h,/Built with Malcade by Mal Gordon/);assert.match(h,/© 2026 Malcolm Gordon/);for(const g of GAMES)assert.ok(h.includes(`data-g="${g.slug}"`),g.slug)}});
