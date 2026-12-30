// Walks the room in headless Chrome: demo loops on the screens, and sound that follows distance.
// Usage: node arcade/check-floor.mjs [desk|phone] [port]
import {chromium} from 'playwright-core';import fs from 'fs';import {serve,route,launch} from './local.mjs';
const [,,kind='desk',port='8150']=process.argv,s=await serve(+port),b=await chromium.launch(launch),phone=kind==='phone',out='/tmp/malcade';
const p=await b.newPage(phone?{viewport:{width:390,height:780},hasTouch:true,isMobile:true}:{viewport:{width:1100,height:660}});p.on('pageerror',e=>console.log('ERR',e.message.slice(0,300)));p.on('console',m=>m.type()==='error'&&console.log('console',m.text().slice(0,200)));await route(p);
await p.goto(`http://localhost:${port}/`+(process.env.HI?'':'?low'));await p.waitForFunction(()=>window.__t?.ready,null,{timeout:40000});await p.click('#in');await p.waitForTimeout(3500);await p.screenshot({path:`${out}/floor-${kind}-1.jpg`,type:'jpeg',quality:85});
const look=()=>p.evaluate(()=>{const t=__t;return{draws:t.R.info.render.calls,sound:t.fl.ctx?.state,playing:t.items.filter(o=>o.a.v&&!o.a.v.paused).map(o=>o.slug).join(),heard:t.items.filter(o=>o.a.src).sort((a,b)=>b.a.level-a.a.level).map(o=>`${o.slug} ${o.d.toFixed(1)}m ${o.a.level.toFixed(2)}`).slice(0,6).join(', '),none:t.items.filter(o=>o.a.try===2).map(o=>o.slug).join()}});
console.log('door',JSON.stringify(await look()));
for(const g of(process.env.GO||'bellhop,outbackrun,ranairwing').split(',')){await p.evaluate(g=>__t.goTo(__t.by[g]),g);await p.waitForTimeout(3500);console.log(g,JSON.stringify(await look()));await p.screenshot({path:`${out}/floor-${kind}-${g}.jpg`,type:'jpeg',quality:85})}
await b.close();s.close();process.exit();
