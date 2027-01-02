// Crossfader Hero Arcade: two records and a crossfader. The cabinet sends Deck A as Z, Deck B as X, the fader through __cab, and how fast a hand turns a record
import {STAGE,chart,lineAt} from './stage.js';import {game,robot} from './rules.js';import * as S from './sound.js';import {draw,spark,call,XY} from './draw.js';
const C=chart(),KEY={KeyZ:0,KeyA:0,KeyX:1,KeyS:1,KeyM:1},TURN=3.49;/* 33 1/3 rpm */
let G=game(C),mode='title',fader=0,wait='',t=0,last=0,demo=0,since=0,best=false,taught={};const spin=[0,0],vel=[TURN,TURN],hand=[null,null];
let hi=+(localStorage.getItem('hi')||0);S.load(STAGE);
async function start(){if(mode==='play'||wait||mode==='end'&&since<.8)return;wait='Loading';try{await S.wake();G=game(C);hand[0]=hand[1]=null;taught={};mode='play';S.play();S.crowd(.25,2.4);call(STAGE.name)}catch{wait='';S.load(STAGE);mode='title';fault=4}wait=''}let fault=0;
const down=d=>{if(mode!=='play'||G.over)return;G.down(d,S.clock())},up=d=>{hand[d]=null;if(mode==='play')G.up(d);S.scratch(d,0)};
addEventListener('keydown',e=>{if(e.repeat)return;if(e.code==='Enter'||e.code==='Digit1')return start();const d=KEY[e.code];if(d!==undefined)down(d);else if(!window.__arcade){if(e.code==='ArrowLeft')fader=Math.max(-1,Math.round(fader)-1);if(e.code==='ArrowRight')fader=Math.min(1,Math.round(fader)+1)}});
addEventListener('keyup',e=>{const d=KEY[e.code];if(d!==undefined)up(d)});
function event(e){spark(e);if(mode!=='play')return;if(e.k==='hit'&&e.up){call('×'+G.mult(),'#ffcc33');S.crowd(.14,1)}if(e.k==='miss')S.blip(140,.12,.12,'square',70);
  if(e.k==='lost'){S.brake();end()}if(e.k==='won'){S.crowd(.45,3.5);end()}}
function end(){mode='end';since=0;const s=Math.round(G.score);best=s>hi;if(best){hi=s;localStorage.setItem('hi',s)}}
// The first time each control is needed, say what to do with it
function tips(){const o=[];for(const n of G.notes){if(n.t>t+1.9)break;const k=n.len?'scratch':'tap'+n.d;if(n.done||taught[k]&&taught[k]!==n)continue;taught[k]=n;o.push([n.len?'Scratch it back and forth':'Tap on the beat',...XY.deck(n.d),XY.COL[n.d]])}
  const i=C.line.findIndex((l,i)=>i&&t>l.t-2&&t<l.t);return i>0&&i<4?[['Slide the crossfader',...XY.line,XY.INK]]:o}
function frame(ms){requestAnimationFrame(frame);const dt=Math.min(mode==='demo'?.1:.05,(ms-last)/1000||0);last=ms;since+=dt;fault=Math.max(0,fault-dt);
  let f=fader;if(mode==='title'||mode==='demo'){demo+=dt;if(G.over||demo>C.length-3){G=game(C);demo=5}t=demo;f=robot(G,t);G.step(t,f)}else if(mode==='play'){t=S.clock();G.step(t,f)}
  for(const e of G.ev.splice(0))event(e);
  // a record under a key moves back and forth on the beat by itself; under a hand it goes where the hand goes
  for(const d of[0,1]){const busy=mode!=='end'&&G.busy(d);vel[d]=mode==='end'?vel[d]*Math.exp(-dt*2):hand[d]!==null?hand[d]:busy?Math.sin(t/C.beat*Math.PI*4)*11:G.held[d]?0:G.live[d]?TURN:TURN*.3;if(mode==='play'&&G.held[d]){if(hand[d]===null)G.turn(d,9);S.scratch(d,busy?vel[d]:hand[d]?hand[d]*.6:0)}spin[d]+=vel[d]*dt}
  if(mode==='play')S.mix(fader,G.live,[G.busy(0),G.busy(1)]);
  draw({t,dt,G,fader:f,spin,mode,wait:fault?'The music did not load':wait,hi,best,since,tip:mode==='play'&&tips()})}
document.fonts.load('700 20px Chakra').catch(()=>{}).finally(()=>requestAnimationFrame(frame));
window.__cab={start,wake:S.unlock,demo(){mode='demo'},set(n,v){if(n==='fader')fader=v},
  // a hand on the record: how fast it turns it, in radians a second
  scratch(d,v){hand[d]=v;if(mode==='play')G.turn(d,v)},get:()=>({on:mode==='play',vel:[...vel],t,score:Math.round(G.score),crowd:G.crowd,streak:G.streak,over:G.over}),
  // for checks and the demo loop: play by itself
  auto(){let n=0;const f=()=>{if(mode==='play'){fader=robot(G,S.clock());n++}requestAnimationFrame(f)};f()}};
