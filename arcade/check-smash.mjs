// Plays Bauble Smash and Pumpkin Smash with the hammer, and checks each blow lands on the same thing in the game.
// Usage: GAMES=<folder> node arcade/check-smash.mjs baublesmash|pumpkinsmash [desk|phone] [port]
import {chromium} from 'playwright-core';import {serve,route,launch} from './local.mjs';
const [,,slug,kind='desk',port='8280']=process.argv,phone=kind==='phone',s=await serve(+port),b=await chromium.launch(launch),p=await b.newPage(phone?{viewport:{width:390,height:780},hasTouch:true,isMobile:true}:{viewport:{width:1100,height:660}});
p.on('pageerror',e=>console.log('ERR',(e.stack||e.message).slice(0,300)));await route(p);
await p.goto(`http://localhost:${port}/${slug}?low`);await p.waitForFunction(()=>window.__t?.at?.m?.on>=1,null,{timeout:60000});await p.waitForTimeout(700);
const shot=n=>p.screenshot({path:`/tmp/malcade/s-${slug}-${kind}-${n}.jpg`,type:'jpeg',quality:88}),tap=(x,y)=>phone?p.touchscreen.tap(x,y):p.mouse.click(x,y);await shot(1);
const start=await p.evaluate(()=>{const m=__t.at.m;return m.px(m.controls.find(c=>c.n==='start'))});await tap(start[0],start[1]);await p.waitForTimeout(500);
await p.waitForTimeout(+process.env.WAIT||0);await shot(0);
const read=()=>p.evaluate(()=>{const m=__t.at.m,S=m.smash,d=m.w.document,B=m.w.__bauble,v=o=>{const q=o.g.position.clone().applyMatrix4(S.bed.matrixWorld).project(m.C);return[(q.x+1)/2*innerWidth,(1-q.y)/2*innerHeight]};
  return{live:S.live,score:B?B.score:+d.querySelector('#score').textContent,lives:B?B.lives:3-d.querySelectorAll('.heart.lost').length,on:[...S.seen.values()].filter(o=>o.out>.6&&!o.gone).map(o=>({kind:o.kind,at:v(o)}))}});
const BAD=['dud','coal','cat'],end=Date.now()+(+process.env.MS||12000);let blows=0,shots=1,want=0;const PTS={red:1,gold:5,grinch:10,pumpkin:1,goldpumpkin:5,rarecat:10};
while(Date.now()<end){const r=await read();if(!r.live)break;const o=r.on.find(o=>!BAD.includes(o.kind));if(!o){await p.waitForTimeout(20);continue}await tap(...o.at);const q=await read();blows++;if(q.score-r.score===(PTS[o.kind]||0))want++;else console.log(o.kind,'gave',q.score-r.score,'lives',r.lives,'to',q.lives,'hammer',await p.evaluate(()=>JSON.stringify({t:__t.at.m.smash.t,r:__t.at.m.smash.hr})));if([2,6].includes(blows)){shots++;await shot(shots)}}
const r=await read();console.log(slug,kind,'blows',blows,'landed on the right one',want,'score',r.score,'lives',r.lives);
await b.close();s.close();process.exit();
