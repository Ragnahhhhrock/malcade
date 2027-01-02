// Plays an arcade flight game on an emulated phone with two thumbs: one steering as the game's own pilot would, one on the buttons and throttle.
// Usage: GAMES=<folder> node arcade/check-thumbs.mjs hornetbay|ranairwing|flykaitak [up|side] [port] [seconds]
import {chromium} from 'playwright-core';import fs from 'fs';import {serve,route,launch} from './local.mjs';
const [,,slug,way='up',port='8720',secs='40']=process.argv,out=process.env.OUT||'/tmp/malcade';fs.mkdirSync(out,{recursive:true});
const s=await serve(+port),b=await chromium.launch(launch),[width,height]=way==='up'?[390,664]:[750,342],x=await b.newContext({viewport:{width,height},hasTouch:true,isMobile:true}),p=await x.newPage(),cdp=await x.newCDPSession(p);
p.on('pageerror',e=>console.log('ERR',(e.stack||e.message).slice(0,300)));await route(p);
await p.goto(`http://localhost:${port}/`);await p.waitForFunction(()=>window.__t?.ready,null,{timeout:40000});
const wait=t=>p.waitForTimeout(t),M=f=>p.evaluate(`(()=>{const m=__t.at?.m,g=m?.w?.__game,G=g?.G;return ${f}})()`),shot=n=>p.screenshot({path:`${out}/t-${slug}-${way}-${n}.png`}),at=n=>M(`m.px(m.controls.find(c=>c.n==='${n}'))`);
const on=new Map,tell=(type)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:[...on].map(([id,[x,y]])=>({id,x,y}))});
const down=async(id,x,y)=>{on.set(id,[x,y]);await tell('touchStart')},move=async(id,x,y)=>{on.set(id,[x,y]);await tell('touchMove')},up=async id=>{const q=on.get(id);if(on.delete(id))await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:on.size?[{id,x:q[0],y:q[1]}]:[]})};
await p.evaluate(g=>{const t=__t;t.enter();t.goTo(t.by[g],()=>t.stepUp(t.by[g]))},slug);await p.waitForFunction(()=>__t.at?.m?.on>=1,null,{timeout:45000});await wait(600);await p.waitForFunction(()=>{const G=__t.at.m.w.__game?.G;return G&&G.loaded!==0},null,{timeout:45000});
// headless Chrome draws slowly, so nothing is drawn between pictures
const draw=v=>p.evaluate(v=>{const t=__t,w=t.at.m.w;w.__blind=!v;t.__r??=t.R.render;t.R.render=v?t.__r:()=>{}},v),pic=async n=>{await draw(1);await wait(900);await shot(n);await draw(0)};await draw(0);
// a tap on the screen starts it
await p.touchscreen.tap(width/2,way==='up'?230:120);await wait(400);console.log('tap on the glass starts it',!await M('G.demo'));
// off to one side of every control, both thumbs still land on something
const L=[width*.2,height*.9];await down(1,...L);await move(1,L[0]+70,L[1]);await wait(300);console.log('stick right',await M('m.controls[0].v'));await move(1,L[0]+40,L[1]);await wait(250);console.log('a little back',await M('m.controls[0].v'));await move(1,L[0]-20,L[1]-60);await wait(300);console.log('left and up',await M('m.controls[0].v'));
const held=()=>M("m.controls.filter(c=>c.is).map(c=>c.n).join()");
if(slug!=='flykaitak'){const r=await at('red'),y=await at('yel');await down(2,r[0],r[1]);await wait(120);console.log('gun while steering',await held(),await M('m.controls[0].v'));await move(2,y[0],y[1]);await wait(120);console.log('slid across',await held());await up(2);await wait(80);console.log('let go',await held()||'nothing')}
const T=await at('throttle');await down(3,T[0],T[1]);await move(3,T[0],T[1]-70);await wait(250);console.log('throttle up',await M("m.controls.find(c=>c.n==='throttle').v"));await up(3);await wait(900);console.log('then',await M("m.controls.find(c=>c.n==='throttle').v"));await up(1);await wait(200);console.log('stick rests',await M('m.controls[0].v'));
// play
const end=Date.now()+secs*1000,t0=Date.now();let n=0,thr=null,last='';const was=new Set;await down(1,...L);
while(Date.now()<end){const q=JSON.parse(await M(`JSON.stringify({b:G.mode==='app'?[-G.app.x/14-(G.app.vx||0)/20,-(G.ball||0)*1.4].map(n=>Math.max(-1,Math.min(1,n))):g.brain(),mode:G.mode,thr:G.thr,d:g.P.d,down:g.P.down,lock:G.locks?.length,chase:!!G.chase,n:G.n,score:G.score,lives:G.lives})`)),[r,f]=q.b;if(!was.has(q.mode)||last!==q.mode)console.log(Math.round((Date.now()-t0)/1000)+'s',last=q.mode,q.score);was.add(q.mode);
  await move(1,L[0]+r*52,L[1]+f*52);
  const want=slug==='flykaitak'?q.down||q.d<250?0:q.d<1500?.1:.45:slug==='ranairwing'?q.mode==='cat'?1:null:q.chase?1:null;
  if(want!==thr){await up(3);if(want!==null){const v=await M("m.controls.find(c=>c.n==='throttle').v"),[X,Y]=await at('throttle');await down(3,X,Y);await move(3,X,Y-(want-v)*90)}thr=want}
  if(thr===null&&slug!=='flykaitak'){const[X,Y]=await at(n%3===2?'yel':'red');if(n%3===0){await up(2);await down(2,X,Y)}else await move(2,X,Y)}
  if(++n===60||n===240)await pic('play'+n);await wait(50)}
console.log('played',n,'modes',[...was].join(' '),await M('JSON.stringify({mode:G.mode,score:G.score,lives:G.lives,stage:G.stage??G.flight??G.n,kills:G.kills})'));await pic('end');
await b.close();s.close();process.exit();
