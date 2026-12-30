// Plays the working machines in headless Chrome against local copies of the games.
// Usage: GAMES=<folder of game repos> node arcade/check-machines.mjs <slug> [phone] [port]
import {chromium} from 'playwright-core';import http from 'http';import fs from 'fs';import worker from '../src/worker.js';import {PLAY} from '../src/play.js';
const [,,slug,kind='desk',port='8130']=process.argv,out=process.env.OUT||'/tmp/malcade',G=process.env.GAMES,ty={html:'text/html',js:'text/javascript',mjs:'text/javascript',css:'text/css',jpg:'image/jpeg',webp:'image/webp',woff2:'font/woff2',png:'image/png',svg:'image/svg+xml',json:'application/json',mp3:'audio/mpeg',wav:'audio/wav',ogg:'audio/ogg'};fs.mkdirSync(out,{recursive:true});
const dirs={outbackrun:'outbackrun',ranairwing:'ranairwing',bubblebauble:'bubblebauble/public',jingleflip:'jingleflip/public',breakdancehero:process.env.BDH||'breakdancehero/dist'};
const file=p=>fs.existsSync(p)&&fs.statSync(p).isFile()?new Response(fs.readFileSync(p),{headers:{'content-type':ty[p.split('.').pop()]||'text/plain'}}):new Response('no',{status:404});
globalThis.fetch=async u=>{const x=new URL(u),s=Object.keys(PLAY).find(k=>PLAY[k].from===x.origin),d=dirs[s];return file((d[0]==='/'?d:G+'/'+d)+x.pathname.replace(/\/$/,'/index.html'))};
const ASSETS={fetch:async r=>{const n=new URL(r.url).pathname;return file('public'+(n==='/preview'?'/preview.html':n.replace(/\/$/,'/index.html')))}};
const s=http.createServer(async(q,r)=>{const a=await worker.fetch(new Request(`http://localhost:${port}`+q.url),{ASSETS});r.writeHead(a.status,Object.fromEntries(a.headers));r.end(Buffer.from(await a.arrayBuffer()))}).listen(+port);
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required','--mute-audio']}),phone=kind==='phone';
const p=await b.newPage(phone?{viewport:{width:390,height:780},hasTouch:true,isMobile:true}:{viewport:{width:1100,height:660}});
p.on('pageerror',e=>console.log('ERR',slug,(e.stack||e.message).slice(0,400)));p.on('console',e=>e.type()==='error'&&!/ERR_FAILED|Content Security|404|405/.test(e.text())&&console.log('console',e.text().slice(0,200)));
await p.route(u=>u.hostname!=='localhost',r=>/three\.js\/r128/.test(r.request().url())&&process.env.THREE128?r.fulfill({contentType:'text/javascript',body:fs.readFileSync(process.env.THREE128)}):r.abort());
await p.goto(`http://localhost:${port}/preview`+(process.env.LOW!=='0'?'?low':''));await p.waitForFunction(()=>window.__t?.ready,null,{timeout:40000});
const shot=n=>p.screenshot({path:`${out}/m-${slug}-${kind}-${n}.jpg`,type:'jpeg',quality:85,timeout:60000}),wait=t=>p.waitForTimeout(t),M=f=>p.evaluate(`(()=>{const m=__t.at?.m;return ${f}})()`);
if(phone)await p.click(`[data-try="${slug}"]`);else await p.click(`[data-try="${slug}"]`);
await p.waitForFunction(()=>__t.at?.m?.on>=1,null,{timeout:45000});await wait(1200);await shot('1-ready');
const hold=async(k,t)=>{await p.keyboard.down(k);await wait(t);await p.keyboard.up(k)},st=()=>M('JSON.stringify({g:m.game?.get?.(),v:m.controls.map(c=>c.n+":"+[c.v].flat().map(n=>(+n).toFixed(2))).join(" "),pose:[m.pose.x,m.pose.y,m.pose.z].map(n=>+n.toFixed(3))})');
if(process.env.STEPS){for(const a of process.env.STEPS.split(';')){const[c,x,y]=a.split(',');if(c==='key')await hold(x,+y);else if(c==='down')await p.keyboard.down(x);else if(c==='up')await p.keyboard.up(x);else if(c==='wait')await wait(+x);else if(c==='shot')await shot(x);else if(c==='state')console.log(slug,x||'',await st());else if(c==='eval')console.log(await M(a.slice(5)));
  else if(c==='grab'||c==='tap'){const[X,Y]=await M(`m.px(m.controls.find(c=>c.n==='${x}'))`);if(phone&&c==='tap')await p.touchscreen.tap(X,Y);else{await p.mouse.move(X,Y);await p.mouse.down();if(c==='tap'){await wait(90);await p.mouse.up()}}}
  else if(c==='drag'){const[X,Y]=await M(`m.px(m.controls.find(c=>c.n==='${x}'))`);const[dx,dy]=y.split('/').map(Number);await p.mouse.move(X+dx,Y+dy,{steps:5})}else if(c==='drop')await p.mouse.up()}}
await b.close();s.close();
