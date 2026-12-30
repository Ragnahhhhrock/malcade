// Checks a machine's lamps while it is played: Start stops flashing, a pressed button flares, the brake lights follow the brake.
// Usage: GAMES=<folder> node arcade/check-lights.mjs <slug> [port]
import {chromium} from 'playwright-core';import {serve,route,launch} from './local.mjs';
const [,,slug,port='8295']=process.argv,s=await serve(+port),b=await chromium.launch(launch),p=await b.newPage({viewport:{width:1100,height:660}});p.on('pageerror',e=>console.log('ERR',e.message.slice(0,300)));await route(p);
await p.goto(`http://localhost:${port}/${slug}?low`);await p.waitForFunction(()=>window.__t?.at?.m?.on>=1,null,{timeout:60000});await p.waitForTimeout(500);
const lit=()=>p.evaluate(()=>Object.fromEntries(Object.entries(__t.at.m.parts).filter(([,q])=>q.userData.lamp).map(([n,q])=>[n,+q.userData.lamp.color.r.toFixed(2)]))),shot=n=>p.screenshot({path:`/tmp/malcade/g-${slug}-${n}.jpg`,type:'jpeg',quality:88});
const see=new Set;for(let i=0;i<12;i++){see.add((await lit()).start);await p.waitForTimeout(120)}console.log(slug,'start before',[...see].join(' '));
const at=n=>p.evaluate(n=>{const m=__t.at.m;return m.px(m.controls.find(c=>c.n===n))},n);let q=await at('start');await p.mouse.click(q[0],q[1]);await p.waitForTimeout(700);console.log(slug,'at rest',JSON.stringify(await lit()));await shot(1);
for(const c of await p.evaluate(()=>__t.at.m.controls.filter(c=>['press','pedal'].includes(c.t)&&c.n!=='start'&&c.n!=='cam').map(c=>c.n))){q=await at(c);await p.mouse.move(q[0],q[1]);await p.mouse.down();await p.waitForTimeout(350);const l=await lit();console.log(slug,'pressed',c,l[c]??'-','tail',l.tail??'-');if(c==='brake')await shot(2);await p.mouse.up();await p.waitForTimeout(150)}
await b.close();s.close();process.exit();
