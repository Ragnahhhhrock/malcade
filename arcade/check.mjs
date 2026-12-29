// Walks the built arcade in headless Chrome and saves pictures. Usage: node arcade/check.mjs [outdir] [desk|phone|cabs]
import {chromium} from 'playwright-core';import http from 'http';import fs from 'fs';import worker from '../src/worker.js';
const out=process.argv[2]||'/tmp/malcade',what=process.argv[3]||'desk',ty={html:'text/html',js:'text/javascript',css:'text/css',jpg:'image/jpeg',webp:'image/webp',woff2:'font/woff2',png:'image/png',svg:'image/svg+xml'};fs.mkdirSync(out,{recursive:true});
const ASSETS={fetch:async r=>{const p='public'+new URL(r.url).pathname.replace(/\/$/,'/index.html');return fs.existsSync(p)&&fs.statSync(p).isFile()?new Response(fs.readFileSync(p),{headers:{'content-type':ty[p.split('.').pop()]||'text/plain'}}):new Response('no',{status:404})}};
const s=http.createServer(async(q,r)=>{const a=await worker.fetch(new Request('http://localhost:8125'+q.url),{ASSETS});r.writeHead(a.status,Object.fromEntries(a.headers));r.end(Buffer.from(await a.arrayBuffer()))}).listen(8125);
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const phone=what==='phone',cabs=what==='cabs',p=await b.newPage(phone?{viewport:{width:390,height:780},deviceScaleFactor:2,hasTouch:true,isMobile:true,reducedMotion:'reduce'}:{viewport:cabs?{width:560,height:420}:{width:1280,height:720},reducedMotion:'reduce'});
p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',e=>['error','warning'].includes(e.type())&&!/GPU stall/.test(e.text())&&console.log(e.type(),e.text().slice(0,300)));
// stand-in for the live games, which this machine can't reach
await p.route(u=>u.hostname!=='localhost',r=>r.fulfill({contentType:'text/html',body:'<body style="margin:0;background:#264;color:#fff;font:30px sans-serif;display:grid;place-items:center;height:100vh"><script>document.write(location.host+"<br>"+innerWidth+" x "+innerHeight)</script>'}));
await p.goto('http://localhost:8125/'+(cabs?'?low':''));await p.waitForFunction(()=>window.__t?.ready,null,{timeout:60000});await p.waitForTimeout(1500);
const shot=async n=>{await p.waitForTimeout(500);await p.screenshot({path:`${out}/${n}.jpg`,type:'jpeg',quality:82,timeout:60000})};
const go=(i,up)=>p.evaluate(([i,up])=>{__t.goTo(__t.items[i]);for(let k=0;k<60;k++)__t.step(.05);if(up){__t.stepUp(__t.items[i]);for(let k=0;k<60;k++)__t.step(.05)}},[i,up]);
if(cabs){await p.click('#in');await p.addStyleTag({content:'#hud,#help,#here{display:none!important}'});const n=await p.evaluate(()=>__t.items.length),from=+(process.argv[4]||0),to=+(process.argv[5]||n);
 for(let i=from;i<to;i++){await p.evaluate(i=>{const t=__t,o=t.items[i],s=Math.sin(o.turn),c=Math.cos(o.turn),D=o.stand.distanceTo({x:o.x,y:1.62,z:o.z})+.9,a=.55;t.P.x=o.x+s*D*Math.cos(a)+c*D*Math.sin(a);t.P.z=o.z+c*D*Math.cos(a)-s*D*Math.sin(a);t.P.yaw=o.turn+a;t.P.pitch=-.13;t.step(0);t.draw()},i);await p.waitForTimeout(350);await p.screenshot({path:`${out}/c${String(i).padStart(2,'0')}.jpg`,type:'jpeg',quality:85,timeout:60000})}}
else{await shot(what+'1-start');console.log(await p.evaluate(()=>{const t=__t,{items,free,solid,R,P}=t;const bad=items.filter(o=>!free(o.stand.x,o.stand.z)).map(o=>o.name),ov=[];for(let i=0;i<items.length;i++)for(let j=0;j<i;j++){const a=items[i].box,c=items[j].box;if(a[0]<c[1]&&a[1]>c[0]&&a[2]<c[3]&&a[3]>c[2])ov.push(items[i].name+'/'+items[j].name)}
  const st=.2,k=(x,z)=>x+','+z,S=[Math.round(P.x/st),Math.round(P.z/st)],seen=new Set([k(...S)]),q=[S];while(q.length){const[x,z]=q.pop();for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]]){const n=k(x+a,z+c);if(!seen.has(n)&&free((x+a)*st,(z+c)*st)){seen.add(n);q.push([x+a,z+c])}}}
  return JSON.stringify({games:items.length,standBlocked:bad,overlap:ov,unreachable:items.filter(o=>![0,1,-1].some(a=>[0,1,-1].some(c=>seen.has(k(Math.round(o.stand.x/st)+a,Math.round(o.stand.z/st)+c))))).map(o=>o.name),low:t.low,wide:document.documentElement.scrollWidth-innerWidth})}));
 await p.click('#in');await shot(what+'2-inside');await p.click('#games');await shot(what+'3-list');await p.click('#list a[data-g="outbackrun"]');await p.waitForTimeout(1500);await shot(what+'4-near');
 await p.click('#act');await p.waitForTimeout(2500);await shot(what+'5-play');
 if(!phone){await p.click('#full');await shot(what+'6-full')}
 await p.click('#away');await p.waitForTimeout(800);console.log('hash after',await p.evaluate(()=>location.hash+'|'+!!__t.at+'|'+document.querySelectorAll('iframe').length));
 if(!phone){const x=()=>p.evaluate(()=>[__t.P.x,__t.P.z].map(v=>+v.toFixed(2)).join()),a=await x();await p.keyboard.down('KeyS');await p.waitForTimeout(700);await p.keyboard.up('KeyS');console.log('walks after a game',a,await x())}
 await go(18,1);await p.waitForTimeout(2000);await shot(what+'7-desktop-only');await p.goBack();await p.waitForTimeout(500);console.log('back leaves',await p.evaluate(()=>!__t.at));
 await go(11,1);await p.waitForTimeout(2000);await shot(what+'8-pinball')}
await b.close();s.close();
