// Plays the working machines in headless Chrome against local copies of the games.
// Usage: GAMES=<folder of game repos> node arcade/check-machines.mjs <slug> [phone] [port]
import {chromium} from 'playwright-core';import fs from 'fs';import {serve,route,launch} from './local.mjs';
const [,,slug,kind='desk',port='8130']=process.argv,out=process.env.OUT||'/tmp/malcade';fs.mkdirSync(out,{recursive:true});
const s=await serve(+port);
const b=await chromium.launch(launch),phone=kind==='phone';
const p=await b.newPage(phone?{viewport:{width:390,height:780},hasTouch:true,isMobile:true}:{viewport:{width:1100,height:660}});
p.on('pageerror',e=>console.log('ERR',slug,(e.stack||e.message).slice(0,400)));p.on('console',e=>e.type()==='error'&&!/ERR_FAILED|Content Security|404|405/.test(e.text())&&console.log('console',e.text().slice(0,200)));
await route(p);
await p.addInitScript(()=>{if(top===window)return;const c=AudioNode.prototype.connect,A=[],E=new Set;AudioNode.prototype.connect=function(d,...a){if(d instanceof AudioDestinationNode&&!(d.context instanceof OfflineAudioContext)){const n=d.context.createAnalyser();n.fftSize=32768;c.call(this,n);A.push(n)}return c.call(this,d,...a)};const V=Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype,'volume'),P=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){E.add(this);return P.call(this)};window.__probe=()=>({mix:A.map(n=>{const b=new Float32Array(n.fftSize);n.getFloatTimeDomainData(b);return+Math.sqrt(b.reduce((s,x)=>s+x*x,0)/b.length).toFixed(4)}),media:[...E].map(e=>+V.get.call(e).toFixed(3)+(e.paused?'p':''))})});
await p.goto(`http://localhost:${port}/`+(process.env.LOW!=='0'?'?low':''));await p.waitForFunction(()=>window.__t?.ready,null,{timeout:40000});
const shot=n=>p.screenshot({path:`${out}/m-${slug}-${kind}-${n}.jpg`,type:'jpeg',quality:85,timeout:60000}),wait=t=>p.waitForTimeout(t),M=f=>p.evaluate(`(()=>{const m=__t.at?.m;return ${f}})()`);
await p.evaluate(g=>{const t=__t;t.enter();t.goTo(t.by[g],()=>t.stepUp(t.by[g]))},slug);
await p.waitForFunction(()=>__t.at?.m?.on>=1,null,{timeout:45000});await wait(1200);await shot('1-ready');
const hold=async(k,t)=>{await p.keyboard.down(k);await wait(t);await p.keyboard.up(k)},st=()=>M('JSON.stringify({g:m.game?.get?.(),v:m.controls.map(c=>c.n+":"+[c.v].flat().map(n=>(+n).toFixed(2))).join(" "),pose:[m.pose.x,m.pose.y,m.pose.z].map(n=>+n.toFixed(3))})');
// CONTROLS=1: start the game, then work every control by hand and list what the game received
if(process.env.CONTROLS){for(let i=0;i<+process.env.CONTROLS;i++){const[X,Y]=await M("m.px(m.controls.find(c=>c.n==='start'))");phone?await p.touchscreen.tap(X,Y):await p.mouse.click(X,Y,{delay:90});await wait(1500)}
  await M("(()=>{const w=m.w;w.__ev=[];for(const t of['keydown','pointerdown','pointerup','mousemove'])w.addEventListener(t,e=>{const s=t==='keydown'?e.code:t==='mousemove'?'move':t.slice(7)+'@'+Math.round(e.clientX)+','+Math.round(e.clientY);if(w.__ev.at(-1)!==s)w.__ev.push(s)},true)})()");
  const L=await M("m.controls.filter(c=>c.grab&&c.n!=='start').map(c=>({n:c.n,t:c.t,p:m.px(c)}))"),bad=[];
  for(const c of L){await M('m.w.__ev.length=0');const[x,y]=c.p,W=phone?390:1100,H=phone?780:660;if(x<8||y<8||x>W-8||y>H-8)bad.push(c.n+' off screen '+Math.round(x)+','+Math.round(y));const hit=await M(`m.pick(${x},${y})?.n`);if(hit!==c.n)bad.push(c.n+' covered by '+hit);
    await p.mouse.move(x,y);await p.mouse.down();await wait(150);let top=0;for(const[dx,dy]of c.t==='press'||c.t==='pedal'?[[0,0]]:[[-90,0],[90,0],[0,-80],[0,90]]){await p.mouse.move(x+dx,y+dy,{steps:3});await wait(180);top=Math.max(top,await M(`Math.max(...[m.controls.find(c=>c.n==='${c.n}').v].flat().map(Math.abs))`))}await p.mouse.up();await wait(120);
    console.log(c.n,c.t,'moved',top.toFixed(2),'sent',(await M('m.w.__ev.slice(0,9).join(" ")')),await M('JSON.stringify(m.w.__pad?.axes?.slice(0,3)||m.game?.get?.()||"")').then(s=>s.slice(0,90)))}
  if(bad.length)console.log('BAD',bad.join('; '));await shot('c')}
if(process.env.STEPS){for(const a of process.env.STEPS.split(';')){const[c,x,y]=a.split(',');if(c==='key')await hold(x,+y);else if(c==='down')await p.keyboard.down(x);else if(c==='up')await p.keyboard.up(x);else if(c==='wait')await wait(+x);else if(c==='shot')await shot(x);else if(c==='state')console.log(slug,x||'',await st());else if(c==='eval')console.log(await M(a.slice(5)));
  else if(c==='grab'||c==='tap'){const[X,Y]=await M(`m.px(m.controls.find(c=>c.n==='${x}'))`);if(phone&&c==='tap')await p.touchscreen.tap(X,Y);else{await p.mouse.move(X,Y);await p.mouse.down();if(c==='tap'){await wait(90);await p.mouse.up()}}}
  else if(c==='drag'){const[X,Y]=await M(`m.px(m.controls.find(c=>c.n==='${x}'))`);const[dx,dy]=y.split('/').map(Number);await p.mouse.move(X+dx,Y+dy,{steps:5})}else if(c==='drop')await p.mouse.up()}}
await b.close();s.close();process.exit()
