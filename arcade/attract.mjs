// Records the demo loops that idle machines play: public/attract/<slug>.mp4 (silent) and <slug>.mp3.
// The game runs from a local copy of its repo while a simple bot plays it. For the picture the page's clock is stepped by hand, so a slow computer still records smooth play.
// Usage: GAMES=<folder> BUILT=<folder> node arcade/attract.mjs video|sound <port> <slug>
import {chromium} from 'playwright-core';import fs from 'fs';import {spawnSync,spawn} from 'child_process';import {serve,route,launch} from './local.mjs';import {DEF} from './machine.js';import {build} from './cabinets.js';
const [,,mode,port,slug]=process.argv,D=DEF[slug],sc=build(slug,true,D.rig||1).art.find(a=>a.k==='screen'),W=({ranairwing:680,flykaitak:680,projectx15:760,santaputt:700,striketris:560,lanparty1998:560})[slug]||D.page[0],H=Math.round(W*sc.h/sc.w),FPS=15,DT=66.7,tmp=`/tmp/malcade/f-${slug}`;
const R=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(+process.env.SEED||4242),pick=a=>a[R()*a.length|0];
// ---- bots. f(i) is called for each frame of play, 15 a second; k taps or holds a key for a number of frames
const jumper=(every,hold=3)=>({f:(i,a)=>i%every===0&&a.k('Space',hold)});
const flyer=(o={})=>({go:3,skip:o.skip??30,f:(i,a)=>a.e(`(()=>{const c=window.__cab;if(!c)return;c.set('r',Math.sin(${i}/22)*${o.r??.5});c.set('p',${o.p??-.12}+Math.sin(${i}/31)*.12);${o.thr===undefined?'':`c.set('thr',${o.thr})`}})()`).then(()=>o.f?.(i,a))});
const BOT={
 bellhop:jumper(14),moonpaw:jumper(17,4),sketchbound:jumper(15,4),
 typerush:{f:(i,a)=>i%24===14?a.k('Digit'+(1+(R()*4|0))):i%24===23&&a.e("document.querySelector('#next')?.click()")},
 bubblebauble:{f:async(i,a)=>{if(i%13===0){const x=W*(.32+R()*.36),y=H*(.12+R()*.4);await a.move(x,y);await a.click(x,y)}}},
 tinselpatrol:{f:async(i,a)=>{if(i%6===0){await a.move(W*(.25+R()*.5),H*(.35+R()*.45));await a.down()}else if(i%6<5)await a.move(W*(.2+R()*.6),H*(.35+R()*.45));else await a.up()}},
 stuckinline:{ws:1,hash:'#hour=15',f:(i,a)=>i%40===4?a.k('ArrowUp',14):i%40===24&&a.k(pick(['ArrowLeft','ArrowRight']),9)},
 sugarbrickroad:{f:(i,a)=>{if(i%9===0)a.k(pick(['ArrowLeft','ArrowRight']),4);if(i%6===0)a.k('Space',2)}},
 outbackrun:{skip:20,f:(i,a)=>a.e(`window.__cab?.set('gas',1);window.__cab?.set('steer',${(Math.sin(i/17)*.16).toFixed(3)})`)},
 handbrakehero:{skip:50,f:(i,a)=>i===0?a.e('try{HH.bot=true}catch{}'):0},
 jingleflip:{skip:10,f:(i,a)=>{if(i===0)a.k('Space',14);if(i>24&&i%5===0)a.k(pick(['ArrowLeft','ArrowRight']),2)}},
 baublesmash:{f:(i,a)=>i%4===0&&a.e(`(()=>{const o=__bauble.items.find(o=>!o.dead&&o.pop>.6&&o.type!=='coal'&&o.type!=='dud');if(o)__bauble.hit(o.x,o.y)})()`)},
 pumpkinsmash:{f:(i,a)=>i%7===0&&a.e(`document.querySelector('.plot.up:not(.bad)')?.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerId:1}))`)},
 santaputt:{skip:8,f:async(i,a)=>{const n=i%75;if(n===4){await a.move(W/2,H*.6);await a.down()}else if(n>4&&n<16)await a.move(W/2+(n-4)*1.2*(i<75?1:-1.4),H*.6+(n-4)*7);else if(n===17)await a.up()}},
 findbarry:{go:6,skip:8,f:async(i,a)=>{const n=i%45;if(i<4)return a.e(`document.querySelector('[data-act=zoomin]')?.click()`);if(n===2){await a.move(W*.7,H*.6);await a.down()}else if(n>2&&n<26)await a.move(W*(.7-(n-2)*.016),H*(.6-(n-2)*.006*(i<45?1:-1)));else if(n===27)await a.up();else if(n===36)await a.click(W*(.4+R()*.2),H*(.4+R()*.2))}},
 breakdancehero:{skip:78,f:(i,a)=>i%5===0&&a.k(pick(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown']),2)},
 sausagesizzlehero:{f:(i,a)=>{if(i%14===2&&i<60)return a.k('Space');if(i%40===30)return a.k('KeyO');if(i%40===36)return a.k('KeyS')}},
 hornetbay:{...flyer({thr:1,p:.55,skip:85,f:(i,a)=>{if(i===3||i===60)a.k('Escape'.slice(0,0)||'KeyB');if(i===70)a.k('KeyG');}}),go:5},ranairwing:flyer({thr:1,p:.12,r:.35,skip:45,f:(i,a)=>i===14&&a.k('KeyZ',2)}),flykaitak:flyer({r:.35,p:0}),
 projectx15:{go:2,skip:34,f:(i,a)=>{if(i===0)return a.e(`[...document.querySelectorAll('button')].find(b=>/hide displays/i.test(b.textContent))?.click()`);if(i===2)a.k('Space',3);if(i===14)a.k('KeyI',3);if(i>30)return a.e(`(()=>{const p=window.__pad;if(p){p.axes[1]=.85;p.axes[0]=${(Math.sin(i/14)*.3).toFixed(2)}}})()`)}},
 striketris:{skip:4,f:(i,a)=>{if(i%30===8)a.k(pick(['KeyA','KeyD','KeyW']),9);if(i%26===3)a.look([1,1,-1,1][i/26&3]*7,(i%52<26?-.35:.35),14);if(i%24===12)a.k('Space',2);if(i%11<4)return a.fire(i%11===0)}},
 crossfaderhero:{usb:1,go:6,skip:70,f:(i,a)=>{const b=t=>a.e(`[...document.querySelectorAll('button')].find(b=>b.offsetWidth&&${t})?.click()`);if(i===1)return b(`/choose music folder/i.test(b.textContent)`);if(i===34)return b(`b.matches('.load-a')`);if(i===40)return a.e(`[...document.querySelectorAll('.load-b')].at(-1)?.click()`);if(i===50)return b(`b.textContent.trim()==='Close'`);if(i===58)a.k('KeyX');if(i===62)a.k('Comma');if(i%8===0)a.k(i%96<48?'ArrowRight':'ArrowLeft');if(i%31===20)a.k(pick(['Digit1','Digit2','Digit7','Digit8']))}},
 lanparty1998:{skip:6,f:(i,a)=>{if(i%60===2)a.k('KeyD',14);if(i%60===24)a.k('KeyW',7);if(i%60===38)a.k('KeyA',22);if(i%60===34)a.k('KeyS',9)}},
};
const B=BOT[slug],s=await serve(+port);let ws=null;if(B.ws)ws=spawn('node',['server.js'],{cwd:process.env.GAMES+'/'+slug,env:{...process.env,PORT:String(+port+1000)},stdio:'ignore'});
const b=await chromium.launch(launch),p=await b.newPage({viewport:{width:W,height:H},deviceScaleFactor:W>470?.5:1,bypassCSP:!!B.ws});p.on('pageerror',e=>console.log('ERR',e.message.slice(0,140)));await route(p);
if(ws)await p.addInitScript(u=>{const N=WebSocket;window.WebSocket=class extends N{constructor(){super(u)}}},`ws://localhost:${+port+1000}/ws`);
if(B.usb){await p.addInitScript(()=>{delete window.showDirectoryPicker;delete Window.prototype.showDirectoryPicker});p.on('filechooser',f=>f.setFiles(process.env.USB).catch(e=>console.log('usb',e.message.slice(0,90))))}
const video=mode==='video',step=async()=>{if(!video)return p.waitForTimeout(DT);await p.clock.fastForward(DT).catch(()=>{});await p.evaluate(d=>{for(const a of document.getAnimations()){try{const e=a.effect.getComputedTiming().endTime,t=(+a.currentTime||0)+d;if(t>=e)a.finish();else{a.pause();a.currentTime=t}}catch{/* gone */}}},DT)};
if(video)await p.clock.install({time:new Date('2026-06-01T10:00:00')});else await p.addInitScript(()=>{ // a tap on everything the game plays
  const N=AudioNode.prototype.connect,rec=c=>{if(!c.__r){c.__r=c.createMediaStreamDestination();(window.__recs??=[]).push(c.__r)}return c.__r};AudioNode.prototype.connect=function(d,...a){if(d instanceof AudioDestinationNode&&!(d.context instanceof OfflineAudioContext))N.call(this,rec(d.context));return N.call(this,d,...a)};
  const P=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(...a){if(!this.__s){this.__s=1;try{const c=window.__mx??=new AudioContext;N.call(c.createMediaStreamSource(this.captureStream()),rec(c))}catch{/* not ready */}}return P.apply(this,a)}});
await p.goto(`http://localhost:${port}/g/${slug}/${B.hash||''}`,{waitUntil:'domcontentloaded'});
const until=[],a={e:c=>p.evaluate(c).catch(()=>{}),move:(x,y)=>p.mouse.move(x,y),down:()=>p.mouse.down(),up:()=>p.mouse.up(),click:async(x,y)=>{await p.mouse.move(x,y);await p.mouse.down();await p.mouse.up()},
  async k(k,n=1){await p.keyboard.down(k);until.push({n,f:()=>p.keyboard.up(k)})},look(x,y,n){until.push({n,x,y})},fire:d=>p.evaluate(d=>{const t=document.pointerLockElement||document.querySelector('canvas');for(const e of['mousedown','pointerdown'])if(d)t.dispatchEvent(new MouseEvent(e,{bubbles:true,button:0,buttons:1}));else t.dispatchEvent(new MouseEvent('mouseup',{bubbles:true,button:0}))},d).catch(()=>{})};
const run=async i=>{await B.f?.(i,a);for(const u of[...until]){if(u.x!==undefined)await p.evaluate(([x,y])=>document.dispatchEvent(new MouseEvent('mousemove',{bubbles:true,movementX:x,movementY:y})),[u.x*8,u.y*8]);if(--u.n<=0){until.splice(until.indexOf(u),1);await u.f?.()}}};
const start=()=>p.evaluate(sel=>{if(sel==='cab')return window.__cab?.start?.();for(const s of sel){const b=document.querySelector(s);if(b&&b.getClientRects().length&&b.checkVisibility({opacityProperty:true,visibilityProperty:true})){b.click();return}}for(const t of['keydown','keyup'])(document.activeElement||document.body).dispatchEvent(new KeyboardEvent(t,{code:'Enter',key:'Enter',bubbles:true}))},D.start).catch(()=>{});
const N1=+process.env.N1||30,N2=+process.env.N2||110;
if(video){fs.rmSync(tmp,{recursive:true,force:true});fs.mkdirSync(tmp,{recursive:true});let n=0;
  const label=(t,big)=>p.evaluate(([t,big])=>{let d=document.getElementById('__att');if(!d){d=document.createElement('div');d.id='__att';document.documentElement.append(d);const f=new FontFace('Att','url(/fonts/rubik-600.woff2)');document.fonts.add(f);f.load()}
      d.style.cssText=`position:fixed;z-index:2147483647;left:0;right:0;${big?'bottom:7%':'bottom:5%'};text-align:center;pointer-events:none;font:600 ${innerWidth*(big?.085:.055)}px Att,sans-serif;letter-spacing:.04em;color:${big?'#ffe14d':'#fff'};-webkit-text-stroke:${innerWidth*.012}px #000;paint-order:stroke fill;line-height:1`;d.textContent=t},[t,big]).catch(()=>{});
  const shot=()=>p.screenshot({path:`${tmp}/${String(n++).padStart(4,'0')}.jpg`,type:'jpeg',quality:88,timeout:20000}).catch(()=>{n--});
  for(let i=0;i<40;i++){await step();await new Promise(r=>setTimeout(r,90))}
  for(let i=0;i<N1;i++){await step();await label(i%30<15?'INSERT COIN':'PRESS START',true);if(i%15>=9)await label('',true);await shot()}
  await label('',true);for(let g=0;g<(B.go||1);g++){await start();for(let i=0;i<(slug==='crossfaderhero'?26:10);i++){await step();await new Promise(r=>setTimeout(r,25))}}
  for(let i=0;i<(B.skip||0);i++){await run(i);await step()}
  for(let i=0;i<N2;i++){await run(i+(B.skip||0));await step();await label(i%16<10?'DEMO':'',false);await shot()}
  fs.mkdirSync('public/attract',{recursive:true});const w=W>H?320:2*Math.round(Math.min(320,320*W/H*1.25)/2);
  const r=spawnSync('ffmpeg',['-y','-loglevel','error','-framerate',FPS,'-i',`${tmp}/%04d.jpg`,'-vf',`scale=${w}:-2:flags=area,format=yuv420p`,'-c:v','libx264','-preset','veryslow','-crf','25','-profile:v','main','-movflags','+faststart',`public/attract/${slug}.mp4`]);console.log(slug,n,'frames',fs.statSync(`public/attract/${slug}.mp4`).size>>10,'KB',String(r.stderr).slice(0,200));
}else{const SEC=+process.env.SEC||16;await p.waitForTimeout(3500);await p.mouse.move(4,H/2);for(let g=0;g<(B.go||1);g++){await start();await p.waitForTimeout(700)}
  await p.evaluate(()=>{const c=window.__all=new AudioContext,o=c.createMediaStreamDestination();window.__seen=new Set;window.__hook=()=>{for(const r of window.__recs||[])if(!window.__seen.has(r)){window.__seen.add(r);c.createMediaStreamSource(r.stream).connect(o)}};window.__hook();window.__mr=new MediaRecorder(o.stream);window.__ch=[];window.__mr.ondataavailable=e=>window.__ch.push(e.data);window.__mr.start(500)});
  const t0=Date.now();for(let i=0;Date.now()-t0<SEC*1000;i++){await run(i);if(i%10===0)await p.evaluate(()=>window.__hook());const left=t0+(i+1)*DT-Date.now();if(left>0)await p.waitForTimeout(left)}
  const d=await p.evaluate(async()=>{await new Promise(r=>{window.__mr.onstop=r;window.__mr.stop()});const b=new Uint8Array(await new Blob(window.__ch).arrayBuffer());let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(s)});
  fs.mkdirSync(tmp+'-s',{recursive:true});fs.writeFileSync(`${tmp}-s/a.webm`,Buffer.from(d,'base64'));console.log(slug,'recorded',d.length>>10,'KB, sources',await p.evaluate(()=>window.__seen.size))}
await b.close();ws?.kill();s.close();process.exit();
