import {chromium} from 'playwright-core';import http from 'http';import fs from 'fs';
const s=http.createServer((q,r)=>{const p='graybox'+new URL(q.url,'http://x').pathname.replace(/\/$/,'/index.html');try{const d=fs.readFileSync(p);r.setHeader('content-type',p.endsWith('js')?'text/javascript':'text/html');r.end(d)}catch{r.statusCode=404;r.end()}}).listen(8124);
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const open=async o=>{const p=await b.newPage(o);p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',e=>e.type()=='error'&&console.log(e.text()));await p.goto('http://localhost:8124/');await p.waitForFunction(()=>window.__t,null,{timeout:40000});return p};
const p=await open({viewport:{width:1200,height:700}});await p.waitForTimeout(800);await p.screenshot({path:'/tmp/g1.png'});
console.log(await p.evaluate(()=>{const {items,free,P,solid,R}=__t;const bad=items.filter(o=>!free(o.stand.x,o.stand.z)).map(o=>o.name);
 const ov=[];for(let i=0;i<items.length;i++)for(let j=0;j<i;j++){const a=items[i].box,c=items[j].box;if(a[0]<c[1]&&a[1]>c[0]&&a[2]<c[3]&&a[3]>c[2])ov.push(items[i].name+'/'+items[j].name)}
 const out=items.filter(o=>o.box[0]<-16||o.box[1]>20.4||o.box[2]<-10||o.box[3]>10.6||(o.box[0]<8.7&&o.box[1]>8.5)).map(o=>o.name+o.box);
 const st=.2,k=(x,z)=>Math.round(x/st)+','+Math.round(z/st),seen=new Set([k(P.x,P.z)]),q=[[Math.round(P.x/st),Math.round(P.z/st)]];while(q.length){const [x,z]=q.pop();for(const [a,c]of[[1,0],[-1,0],[0,1],[0,-1]]){const n=(x+a)+','+(z+c);if(!seen.has(n)&&free((x+a)*st,(z+c)*st)){seen.add(n);q.push([x+a,z+c])}}}
 const un=items.filter(o=>![0,1,-1].some(a=>[0,1,-1].some(c=>seen.has((Math.round(o.stand.x/st)+a)+','+(Math.round(o.stand.z/st)+c))))).map(o=>o.name);
 return JSON.stringify({n:items.length,m:items.filter(o=>o.area=='m').length,standBlocked:bad,overlap:ov,outside:out,unreachable:un,calls:R.info.render.calls,tris:R.info.render.triangles})}));
const z0=await p.evaluate(()=>__t.P.z);await p.keyboard.down('KeyW');await p.waitForTimeout(900);await p.keyboard.up('KeyW');console.log('walk',z0,await p.evaluate(()=>__t.P.z));
await p.click('#plan');await p.waitForTimeout(500);await p.screenshot({path:'/tmp/g2.png'});await p.click('#plan');
await p.click('#games');await p.click('#list button:has-text("Outback Run")');await p.waitForTimeout(4000);await p.screenshot({path:'/tmp/g3.png'});await p.keyboard.press('KeyE');await p.waitForTimeout(3500);await p.screenshot({path:'/tmp/g4.png'});
const names=await p.evaluate(()=>__t.items.length);const shots=[];
await p.setViewportSize({width:400,height:260});await p.addStyleTag({content:'#top,#help,#here{display:none!important}'});
for(let i=0;i<names;i++)for(const w of [0,1]){await p.evaluate(([i,w])=>{const o=__t.items[i];w?__t.stepUp(o):__t.goTo(o);for(let k=0;k<60;k++)__t.step(.05)},[i,w]);await p.waitForTimeout(60);await p.screenshot({path:`/tmp/s${String(i).padStart(2,'0')}${w}.png`})}
const m=await open({viewport:{width:390,height:780},hasTouch:true,isMobile:true});await m.waitForTimeout(800);await m.screenshot({path:'/tmp/g5.png'});await m.evaluate(()=>{__t.goTo(__t.items[14]);for(let k=0;k<60;k++)__t.step(.05)});await m.waitForTimeout(400);await m.screenshot({path:'/tmp/g6.png'});
await b.close();s.close();
