// Machines you operate: the game runs on the cabinet's own screen, and its stick, wheel, pedals and buttons drive it.
import * as T from 'three';
import {BARRY,GUN,HORNET,RAN,KAITAK,DECKS} from './games.js';import {PANEL} from './cabinets.js';import {Slate} from './tablet.js';import {Drum} from './drum.js';import {Smash} from './smash.js';
const L=['ArrowLeft','KeyA'],R=['ArrowRight','KeyD'],U=['ArrowUp','KeyW'],D=['ArrowDown','KeyS'];
const START={n:'start',t:'press',keys:['Enter','Digit1'],r:.075,tag:'Start',key:'Enter',down:[0,-.015,0]};
const NAME_OF=k=>[].concat(k)[0].replace(/^Key|^Digit/,'');
const hit=(n,tag,k,send,o={})=>({n,t:'press',keys:[].concat(k),send,r:.06,tag,key:NAME_OF(k),down:[0,-.012,0],...o});
const UPR={eye:[0,1.63,.98],look:[0,1.245,.14],fov:56,tall:{eye:[0,1.68,1.16],look:[0,1.24,.14],fov:66}};
const TALLR={eye:[0,1.7,1.24],look:[0,1.42,.1],fov:58,tall:{eye:[0,1.78,1.42],look:[0,1.4,.1],fov:72}};
const stick=o=>({n:'stick',t:'stick',keys:[L,R,U,D],r:.11,tag:'Stick',key:'arrows',at:[0,.17,0],...o});
const flown={eye:[0,1.53,.72],look:[0,1.18,-.5],fov:66,tall:{eye:[0,1.66,1.02],look:[0,1.12,-.5],fov:78},ride:'plane'},dash=a=>a.map(([tag,k,o],i)=>({n:'p'+i,t:'press',keys:[k],send:k,r:.06,tag,key:NAME_OF(k),down:[0,-.01,-.012],...o}));
const lever=o=>({n:'throttle',t:'lever',keys:[['Equal','PageUp','NumpadAdd'],['Minus','PageDown','NumpadSubtract']],set:'thr',from:'thr',r:.13,tag:'Throttle',key:'+ −',at:[0,.18,0],...o});
const rudder=(a,b,o)=>[{n:'rudl',t:'pedal',keys:[a],send:a,r:.1,tag:'Rudder',key:'Q',at:[0,-.12,.05],...o},{n:'rudr',t:'pedal',keys:[b],send:b,r:.1,tag:'Rudder',key:'E',at:[0,-.12,.05],...o}];
const ENTER={...START,keys:['Enter']};
const jump=(tag)=>({page:[414,690],...TALLR,start:['.primary'],controls:[hit('jump',tag,['Space','ArrowUp'],'Space',{r:.1}),START]});
const WH={page:[414,690],eye:[0,2.2,1.75],look:[0,1.4,.1],fov:62,tall:{eye:[0,2.15,1.8],look:[0,1.4,.1],fov:70}},MALLET={n:'tool',t:'mallet',tag:'Smash them with the hammer'};
const pad=(i,k,e,tag)=>({n:'pad'+i,t:'press',keys:k,send:e,r:.27,tag,key:tag,down:[0,-.012,0]});
// The arcade flight games: a stick with two buttons on it, and a throttle to push all the way up. Holding one with the mouse also moves the stick
const knob=(n,tag,k)=>({...hit(n,tag,k,k),rides:'stick',r:.05,down:[0,-.012,-.004]}),FLY=[stick({set:['r','p'],r:.13,at:[0,.2,0]}),knob('red','Gun','Space'),knob('yel','Missile','KeyF'),lever({keys:[['ShiftLeft','ShiftRight','Equal','NumpadAdd','PageUp'],['Minus','NumpadSubtract','PageDown']],key:'Shift',v0:.5,rate:4})];
// RAN Air Wing: the yellow button fires whatever the mission carries, and the lever springs back to cruise
const FLYER=FLY.map(c=>c.n==='yel'?{...c,tag:'Weapon'}:c.t==='lever'?{...c,from:null,spring:.5,rate:5}:c);
// On a phone they have a panel for each thumb (thumbs in cabinets.js). Steer anywhere on the left half, and slide between the buttons on the right.
// tall, wide: where your head is with the phone upright and sideways. across: always fit the screen's width, however tall the phone. apart: how far the panels move when it is sideways
const out=n=>[0,-Math.cos(PANEL.tilt)*n,-Math.sin(PANEL.tilt)*n],PHONE={tall:{eye:[0,1.6,.8],look:[0,1.12,-.5],across:.455},wide:{eye:[0,1.5,.5],look:[0,1.29,-.5],fov:62},apart:[.37,.275,-.1]},
  thumb=a=>a.map(c=>({...c,...{stick:{r:.13,at:[0,.08,.06]},throttle:{r:.07,at:[0,.07,.07]},red:{r:.07,rides:null,down:out(.014)},yel:{r:.07,rides:null,down:out(.014)},start:{r:.06,down:out(.01)}}[c.n]}));
// page: the size the game is laid out at. eye/look: the player's head (tall: for phones held upright).
// Controls: t is how it moves, keys work it from a keyboard, `set` is the game's own input, `send` a key the game reads.
// The drawing machines are all one cabinet. pad: the tablet's colours, the part of the game it draws on, and what else it does
const easel=(start,pad,b1,b2,o={})=>({page:[800,600],eye:[0,1.9,1.12],look:[0,1.3,.1],fov:64,tall:{eye:[0,1.9,1.22],look:[0,1.32,.12],fov:76},start,pad2:pad,controls:[{n:'pen',t:'pen',r:.05,tag:'Draw on the tablet',at:[-.3,-.31,.48]},...[b1,b2].flatMap((b,i)=>b?[hit('b'+(i+1),...b)]:[]),{...START}].map(c=>c.down?{...c,down:[0,-.01,-.006]}:c),...o});
export const DEF={
shaperush:easel(['#resume','#again','#play'],{paper:'#1a0b3b',line:'#ff4fb0',ink:'#4ff0ff',fade:1},null,null,{page:[960,720]}),
shaperecall:easel(['#resume','#next','#again','#play'],{paper:'#fffdf4',line:'#4b78dd',ink:'#2f2f33',wait:['#ctl','Remember the card'],board(w){const C=Math.max(180,Math.min(w.innerWidth-32,380,w.innerHeight-352)),r=w.innerHeight-352;return[(w.innerWidth-C)/2,142+Math.max(0,(r-C)/2),C,C]}},['Clear','KeyC',null,{click:'#clear',wipe:'clear'}],['Done','KeyD',null,{click:'#done'}],{page:[960,720]}),
doodleduel:easel(['#resumeBtn','#next','#go','#againBtn','#startBtn'],{paper:'#ffffff',line:'#59c9b8',ink:'#d6336c',type:'#gin'},['Clear','KeyC',null,{click:'#clear',wipe:'clear'}],null),
// the drum's three voices: keys work them, and drum.js finds which one a finger struck
tablahero:{page:[480,720],eye:[0,1.96,1.42],look:[0,1.26,.0],fov:55,tall:{eye:[0,1.98,1.46],look:[0,1.32,.0],fov:66},start:['#tutDone','#resumeBtn','#gameover','#againBtn','#hsBack','#playBtn'],controls:[...[['ka','Ka',['ArrowLeft','KeyZ','KeyA'],'←',[-.02,0,0]],['doum','Doum',['Space','ArrowDown','KeyX','KeyS'],'Space',[0,0,0]],['tek','Tek',['ArrowRight','KeyC','KeyD'],'→',[.02,0,0]]].map(([n,tag,keys,key,at])=>({n,t:'press',skin:1,keys,send:keys[0],r:.05,tag,key,at,down:[0,-.008,-.004]})),START]},
tiltrally:{page:[414,690],eye:[0,1.76,1.42],look:[0,1.42,.2],fov:59,tall:{eye:[0,1.84,1.66],look:[0,1.38,.2],fov:76},start:['#pResume','#againBtn','#goBtn'],controls:[{n:'wheel',t:'turn',keys:[L,R],set:'steer',r:.2,tag:'Steer',key:'← →'},hit('brake','Brake',['Space','ArrowDown','KeyS'],'Space',{r:.08}),START]},
// the board leans to steer, and stamping on either end tips it
kickflipcity:{page:[414,690],eye:[0,2.25,2.5],look:[0,1.2,0],fov:64,tall:{eye:[0,2.25,2.5],look:[0,1.24,0],fov:68},start:['#resume','.spot'],controls:[{n:'deck',t:'deck',keys:[L,['ArrowRight','KeyD']],out:['ArrowLeft','ArrowRight'],r:.2,tag:'Lean',key:'← →',at:[0,.03,0]},{n:'tail',t:'press',rides:'deck',keys:['ArrowUp','KeyW','KeyJ'],send:'ArrowUp',r:.17,tag:'Jump',key:'↑',at:[0,.02,0]},{n:'nose',t:'press',rides:'deck',keys:['Space'],send:'Space',r:.17,tag:'Kick',key:'Space',at:[0,.02,0]},START]},
bellhop:jump('Jump'),moonpaw:jump('Jump'),sketchbound:jump('Jump'),
typerush:{page:[414,690],...TALLR,start:['#next','#again','#begin','#play'],controls:[...[0,1,2,3].map(i=>hit('k'+i,String(i+1),'Digit'+(i+1),'Digit'+(i+1),{r:.07})),START]},
tinselpatrol:{page:[440,594],rig:2,eye:[.05,1.66,1.02],look:[.05,1.275,.12],fov:54,tall:{eye:[.05,1.7,1.14],look:[.05,1.29,.12],fov:66},start:['#nameBtn','#resume','#again','#play'],controls:[{n:'tool',t:'tool',gap:.07,tag:'Swipe the cats away'},START]},
stuckinline:{page:[800,637],eye:[0,1.5,.62],look:[0,1.13,-.2],fov:56,tall:{eye:[0,1.58,.8],look:[0,1.1,-.2],fov:66},start:['#rejoin'],controls:[stick({out:['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'],rep:90,tag:'Look and walk'}),START]},
sugarbrickroad:{page:[414,690],eye:[0,1.7,1.5],look:[0,1.48,0],fov:62,tall:{eye:[0,1.74,1.55],look:[0,1.46,0],fov:78},start:['#pResume','#oAgain','#sTouch','#bTouch'],controls:[stick({out:['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'],tag:'Turn'}),hit('chomp','Chomp','Space','Space',{r:.08}),START,hit('cam','Camera','KeyC',null,{call:'camera'})]},
handbrakehero:{page:[930,600],eye:[0,1.5,.8],look:[0,1.09,-.8],fov:62,tall:{eye:[.03,1.62,1.35],look:[.03,1.12,-.8],fov:76},ride:'car',start:['#card button.go','#go'],controls:[{n:'wheel',t:'turn',keys:[L,R],set:'steer',r:.23,tag:'Steer',key:'← →'},{n:'gas',t:'pedal',keys:U,set:'gas',r:.1,tag:'Gas',key:'↑',at:[0,-.18,.09]},{n:'shift',t:'pedal',pull:.7,keys:['Space','ShiftLeft'],set:'hand',r:.13,tag:'Brake, hold to slide',key:'Space',at:[0,.38,0]},START]},
kestrelstrike:{page:[414,690],eye:[0,1.72,1.24],look:[0,1.42,.1],fov:58,tall:{eye:[0,1.78,1.52],look:[0,1.4,.1],fov:72},start:['#start','#winGo','#contB','#again','#toB','#resume'],controls:[stick({out:['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'],r:.13}),hit('p0','Gun','Space','Space'),hit('p1','Bomb','KeyB','KeyB'),START]},
// `run` is the game's address under /g/ when it isn't the machine's own name: a game made for the cabinet, served from public/cab (src/play.js)
hornetbay:HORNET==='arcade'?{page:[1120,750],...flown,run:'hornetbay-arcade',start:'cab',phone:PHONE,controls:[...FLY,START]}:
 {page:[1120,750],...flown,start:'cab',controls:[stick({set:['r','p'],r:.15,at:[0,.27,0]}),lever(),...rudder('Comma','Period',{key:''}),...dash([['Fire','Space'],['Gear','KeyG'],['Hook','KeyH'],['Brakes','KeyB'],['Weapon','Tab']]),ENTER]},
projectx15:{page:[1120,750],...flown,start:['.x-btn--primary'],pad:1,controls:[stick({pad:[0,1],r:.15,at:[0,.27,0]}),lever({set:null,from:null,pad:'thr',v0:1}),...dash([['Drop','Space'],['Light','KeyI'],['Gear','KeyL']]),START]},
flykaitak:KAITAK==='arcade'?{page:[1120,750],...flown,run:'flykaitak-arcade',start:'cab',phone:PHONE,controls:[stick({set:['r','p'],r:.16,at:[0,.03,0],tag:'Yoke',yoke:1}),lever({keys:[['Equal','PageUp','NumpadAdd','ShiftLeft'],['Minus','PageDown','NumpadSubtract','KeyZ']],key:'Shift Z',v0:.45}),START]}:
 {page:[1120,750],...flown,start:['#btnAgain','#btnGo'],controls:[stick({set:['r','p'],r:.16,at:[0,.03,0],tag:'Yoke',yoke:1}),lever(),...dash([['Gear','KeyG'],['Flaps','KeyF'],['Autopilot','KeyZ'],['View','KeyC'],['Pause','KeyP']]),START]},
baublesmash:{...WH,start:['#saveName','#resume','#again','#play'],controls:[MALLET,START]},
pumpkinsmash:{...WH,start:['#resumeBtn','#againBtn','#playBtn'],controls:[MALLET,START]},
santaputt:{page:[1000,614],eye:[0,1.7,.75],look:[0,1.0,-1.6],fov:50,tall:{eye:[0,1.7,.95],look:[0,1.0,-1.6],fov:74},start:['#subBtn','#playBtn'],controls:[{n:'putter',t:'sling',keys:['Space',L,R],r:.16,tag:'Pull back, aim, let go',key:'Space + ← →',at:[0,-.05,0]},START]},
// trackball: a sight on the screen shows who Select will pick. touch: played on the glass alone, every finger goes straight to the game, so pinching works too
findbarry:BARRY==='touch'?{page:[414,690],glass:1,eye:[0,1.5,2],look:[0,1.4,0],fov:52,tall:{eye:[0,1.5,2.05],look:[0,1.42,0],fov:62},start:['[data-act=go]','.primary'],controls:[]}:
  {page:[414,690],eye:[0,1.76,1.34],look:[0,1.47,.1],fov:60,tall:{eye:[0,1.82,1.5],look:[0,1.46,.1],fov:72},start:['[data-act=go]','.primary'],controls:[hit('zout','Zoom out',['Minus','NumpadSubtract'],'Minus',{r:.055,key:'−'}),hit('zin','Zoom in',['Equal','NumpadAdd'],'Equal',{r:.055,key:'+'}),{n:'ball',t:'ball',sight:1,keys:[L,R,U,D],r:.1,tag:'Look about',key:'arrows'},hit('sel','Select','Space','Space',{r:.075}),START]},
// a life-size tower viewer. You look through it: the glass is its two lenses, with the clue on a plate under them (eyes, in the shader below).
// Any part of it can be held, lenses too. The head swings with the stick and the view follows, faster the further it goes
freohunt:{page:[560,619],eye:[0,1.384,.66],look:[0,1.384,0],fov:60,tall:{page:[400,442],eye:[0,1.47,.68],look:[0,1.47,0],fov:76},start:'cab',controls:[stick({set:['lx','ly'],scope:1,hold:[[-.34,1.04,-.2],[.34,1.72,.2]],r:.036,at:[.26,-.28,.05],tag:'Move the viewer'}),{n:'zoom',t:'dial',keys:[['Equal','NumpadAdd'],['Minus','NumpadSubtract']],call:'zoom',r:.044,tag:'Zoom',key:'+ −',at:[0,0,.03]},hit('sel','Tag it','Space',null,{r:.042,call:'find',down:[0,0,-.008]}),{...START,r:.032,down:[0,0,-.007]}]},
sausagesizzlehero:{page:[440,762],eye:[0,1.6,.86],look:[0,1.42,-.3],fov:64,tall:{eye:[0,1.64,1.0],look:[0,1.38,-.3],fov:86},start:['#resume','dialog[open] .red','.red'],controls:[{n:'tool',t:'tool',gap:.02,tilt:.35,tag:'Tongs do everything'},START]},
striketris:{page:[960,720],...UPR,fps:1,start:['#resume','#startBtn'],controls:[...GUN==='slide'?[{n:'gun',t:'gun',slide:1,keys:[['KeyA'],['KeyD'],['KeyW'],['KeyS']],r:.12,tag:'Slide the gun to walk',key:'WASD',at:[0,.1,.06]},{n:'sled',t:'note',tag:'Mouse turns the gun, click fires. Or hold the right button and push it'}]:[stick({keys:[['KeyA'],['KeyD'],['KeyW'],['KeyS']],out:['KeyA','KeyD','KeyW','KeyS'],tag:'Move',key:'WASD'}),{n:'gun',t:'gun',keys:[],r:.09,tag:'Click the screen to aim',key:'mouse',at:[0,.18,.05]}],hit('jump','Jump','Space','Space',{r:.045}),{...ENTER,r:.04}]},
crossfaderhero:DECKS==='arcade'?{page:[1240,790],eye:[0,1.78,.98],look:[0,1.32,-.2],fov:58,tall:{eye:[0,1.9,1.35],look:[0,1.28,-.1],fov:88},run:'crossfaderhero-arcade',start:'cab',controls:[
  // two records to tap and scratch, and a crossfader that clicks left, middle and right
  {n:'pa',t:'spin',disc:0,keys:['KeyZ','KeyA'],send:'KeyZ',r:.24,tag:'Deck A',key:'Z'},{n:'pb',t:'spin',disc:1,keys:['KeyX','KeyS','KeyM'],send:'KeyX',r:.24,tag:'Deck B',key:'X'},{n:'fader',t:'slide',notch:1,keys:[['ArrowLeft'],['ArrowRight']],set:'fader',r:.11,tag:'Crossfader',key:'← →'},START]}:
 {page:[1240,790],eye:[0,1.78,.98],look:[0,1.32,-.2],fov:58,tall:{eye:[0,1.9,1.35],look:[0,1.28,-.1],fov:88},start:'cab',controls:[{n:'pa',t:'spin',keys:['KeyZ'],send:'KeyZ',r:.24,tag:'Deck A: hold',key:'Z'},{n:'pb',t:'spin',keys:['KeyM'],send:'KeyM',r:.24,tag:'Deck B: hold',key:'M'},hit('ga','Play','KeyX','KeyX',{spin:'pa',r:.05}),hit('gb','Play','Comma','Comma',{spin:'pb',key:',',r:.05}),{n:'fader',t:'slide',keys:[['ArrowLeft'],['ArrowRight']],out:['ArrowLeft','ArrowRight'],r:.09,tag:'Crossfader',key:'← →'},ENTER]},
lanparty1998:{page:[1000,750],eye:[0,1.24,.72],look:[0,.98,.05],fov:52,tall:{eye:[0,1.34,.98],look:[0,.96,.05],fov:64},start:['#enter-btn'],controls:[{n:'mouse',t:'mimic'},{n:'board',t:'typing'},{...START,tag:'Use',r:.05,down:[0,0,-.01]}]},
outbackrun:{page:[930,600],eye:[0,1.5,.8],look:[0,1.09,-.8],fov:62,tall:{eye:[.03,1.62,1.35],look:[.03,1.12,-.8],fov:76},ride:'car',start:['#btn-initials-ok','#btn-map-continue','#btn-continue','#btn-hs-retry','#btn-start'],controls:[
  {n:'wheel',t:'turn',keys:[L,R],set:'steerTarget',r:.23,tag:'Steer',key:'← →',at:[0,.0,0]},{n:'gas',t:'pedal',keys:U,set:'gas',r:.1,tag:'Gas',key:'↑',at:[0,-.18,.09]},{n:'brake',t:'pedal',keys:D,set:'brake',r:.09,tag:'Brake',key:'↓',at:[0,-.18,.09]},START]},
ranairwing:RAN==='arcade'?{page:[1120,750],...flown,run:'ranairwing-arcade',start:'cab',phone:PHONE,controls:[...FLYER,START]}:
 {page:[960,643],eye:[0,1.53,.72],look:[0,1.18,-.5],fov:66,tall:{eye:[0,1.66,1.02],look:[0,1.12,-.5],fov:78},ride:'plane',start:'cab',controls:[
  {n:'stick',t:'stick',keys:[L,R,U,D],set:['r','p'],r:.15,tag:'Stick',key:'arrows',at:[0,.27,0]},{n:'throttle',t:'lever',keys:[['Equal','PageUp','NumpadAdd'],['Minus','PageDown','NumpadSubtract']],set:'thr',from:'thr',r:.13,tag:'Throttle',key:'+ −',at:[0,.18,0]},
  {n:'rudl',t:'pedal',keys:['KeyQ'],axis:['y',-1],r:.1,tag:'Rudder',key:'Q',at:[0,-.12,.05]},{n:'rudr',t:'pedal',keys:['KeyE'],axis:['y',1],r:.1,tag:'Rudder',key:'E',at:[0,-.12,.05]},
  ...[['Launch','KeyZ'],['Gear','KeyG'],['Flaps','KeyF'],['Hook','KeyH'],['Airbrake','KeyB']].map(([tag,k],i)=>({n:'p'+i,t:'press',keys:[k],send:k,r:.06,tag,key:k[3],down:[0,-.01,-.012]})),START]},
jingleflip:{page:[400,750],eye:[0,2.02,1.12],look:[0,.93,.16],fov:58,tall:{eye:[0,2.05,1.1],look:[0,.95,.14],fov:76},start:['#playBtn'],controls:[
  {n:'fl',t:'press',keys:['ArrowLeft','KeyZ','KeyA'],send:'ArrowLeft',r:.13,tag:'Left flipper',key:'←',down:[.02,0,0],at:[-.02,.03,0]},{n:'fr',t:'press',keys:['ArrowRight','Slash','KeyD'],send:'ArrowRight',r:.13,tag:'Right flipper',key:'→',down:[-.02,0,0],at:[.02,.03,0]},
  {n:'plunger',t:'plunger',keys:['Space','ArrowDown'],send:'Space',r:.12,tag:'Plunger',key:'Space',at:[0,.05,.1]},START]},
breakdancehero:{page:[414,718],eye:[0,1.95,1.36],look:[0,.83,-.55],fov:73,tall:{eye:[0,2.05,1.45],look:[0,.95,-.5],fov:76},start:['#again','#r','#play'],controls:[
  pad(0,L,'ArrowLeft','←'),pad(1,D,'ArrowDown','↓'),pad(2,U,'ArrowUp','↑'),pad(3,R,'ArrowRight','→'),START]},
bubblebauble:{page:[440,594],rig:2,eye:[.05,1.66,1.02],look:[.05,1.275,.12],fov:54,tall:{eye:[.05,1.7,1.14],look:[.05,1.29,.12],fov:66},start:['#resume','#next','#play','#retry','#back'],controls:[
  {n:'cannon',t:'aim',keys:[L,R],set:'aim',r:.12,tag:'Aim',key:'← →',at:[0,.12,-.05]},{n:'fire',t:'press',keys:['Space'],send:'Space',r:.07,tag:'Fire',key:'Space',down:[0,-.012,0]},{...START,r:.055}]}};
const NAME={Comma:',',Period:'.',Slash:'/',Equal:'=',Minus:'-',Space:' ',ShiftLeft:'Shift',Enter:'Enter'},keyName=c=>NAME[c]||(c.startsWith('Key')?c[3].toLowerCase():c.startsWith('Digit')?c[5]:c);
const VERT='varying vec2 vS;void main(){vS=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
// The glass. The game shows through from behind, so this only darkens (alpha) and adds light (rgb).
const FRAG=`varying vec2 vS;uniform float t,on,look,asp,calm,eyes;
void main(){vec2 c=vS*2.-1.;float any=step(.5,look);
 float bow=.012*any;vec2 d=c*(1.+bow*c.yx*c.yx);
 float r=.05;vec2 q=abs(d)*vec2(asp,1.)-vec2(asp,1.)+r;float e=1.-smoothstep(-.02,.004,length(max(q,0.))+min(max(q.x,q.y),0.)-r);
 float f=d.y*.5*300.,k=clamp(1.2-fwidth(f)*1.6,0.,1.);
 float a=.2*any*k*(.5+.5*cos(f*6.28318));
 float g=d.x*.5*asp*420.,kg=clamp(1.2-fwidth(g)*1.6,0.,1.),ph=fract(g);
 a+=any*kg*.1*smoothstep(.32,.5,abs(ph-.5));
 a+=any*.16*pow(clamp(dot(c,c)*.5,0.,1.),1.7);
 float bar=fract(d.y*.5-t*.09);a+=any*calm*.02*smoothstep(.0,.12,bar)*smoothstep(.34,.12,bar);
 vec3 glare=vec3(.55,.68,.9)*any*(.035*smoothstep(.1,1.5,c.y-c.x*.5)+.05*smoothstep(.985,1.,1.-abs(length(c-vec2(-1.5,2.1))-2.12)*.35));
 vec3 tri=any*kg*.02*vec3(step(ph,.33),step(.33,ph)*step(ph,.66),step(.66,ph));
 float h=on<.5?on*.02+.004:mix(.012,1.05,smoothstep(.5,1.,on)),wd=min(1.,on*2.4),lit=step(abs(d.y),h)*step(abs(d.x),wd);
 a=mix(1.,a,lit);vec3 fl=vec3(.85,.95,1.)*lit*(1.-smoothstep(.55,1.,on))*1.4;
 a=clamp(mix(1.,a,e),0.,1.);gl_FragColor=vec4((glare+tri*(1.-a)+fl)*e,a);
 // a viewer: two round lenses in steel rims over a plate to read. Nothing is drawn outside them, so its face shows
 if(eyes>-.5){vec2 g=vec2(c.x*asp,c.y),u=vec2(abs(g.x)-.202,g.y-.3),p=abs(g-vec2(0.,-.72))-vec2(.857,.268)+.05;
  float l=length(u)-.66,pl=length(max(p,0.))+min(max(p.x,p.y),0.)-.05,s=min(l,pl);
  if(s>.034)discard;
  float deep=step(l,pl)*smoothstep(-.13,0.,s)*.9,rim=smoothstep(-.004,.004,s),q=atan(g.y-.3,g.x);
  vec3 steel=mix(vec3(.16,.18,.21),vec3(.86,.9,.96),pow(.5+.5*sin(q*2.+.9),1.6))*(1.-.45*smoothstep(.012,.034,s));
  gl_FragColor=mix(vec4(gl_FragColor.rgb*(1.-deep),max(gl_FragColor.a,deep)),vec4(steel,1.),rim);}}`;
const FIT=.95; // tubes leave a dark border round the picture, so nothing hides behind the curved edge
const AX=new T.Vector3(1,0,0),AZ=new T.Vector3(0,0,1);let layer,tags;
// Labels stay up while you play. What to do with your hands is a hint, and fades once you start
const HINT=['tool','mallet','pen','note','sling'],hint=c=>HINT.includes(c.t)||c.t==='gun'&&!c.slide;
export class Machine{
  constructor(d,o){if(o.touch&&d.phone){d={...d,controls:thumb(d.controls)};this.ph=d.phone}Object.assign(this,{d,fit:FIT,...o,on:0,open:false,ptrs:new Map,frame:null,pose:{x:0,z:0,y:0},vel:{x:0,z:0,y:0},want:{x:0,z:0,y:0},last:{},t:0,motion:!matchMedia('(prefers-reduced-motion: reduce)').matches});
    this.controls=d.controls.map(c=>{const p=o.parts[c.n];return{...c,p,rest:p.position.clone(),q:p.quaternion.clone(),turn:p.userData.axis,held:0,v:c.t==='stick'||c.slide?[0,0]:c.v0||0,aim:0,sent:undefined,at:c.at||[0,0,0],down:c.down,show:!['mimic','typing'].includes(c.t),grab:!c.skin&&!['note','tool','mallet','pen','mimic','typing'].includes(c.t)}});
    const s=o.screen,m=new T.ShaderMaterial({vertexShader:VERT,fragmentShader:FRAG,blending:T.NoBlending,uniforms:{t:{value:0},on:{value:0},look:{value:1},asp:{value:s.w/s.h},calm:{value:this.motion?1:0},eyes:{value:o.eyes?1:-1}}});
    this.glass=new T.Mesh(new T.PlaneGeometry(s.w,s.h),m);this.glass.position.set(...s.p);this.glass.rotation.set(...s.r);this.glass.translateZ(.004);this.glass.visible=false;this.glass.renderOrder=5;this.body=this.cab;if(o.pivot){const h=this.body=o.parts.head;for(const[n,p]of Object.entries(o.parts))if(n!=='head'&&n!=='yoke'){p.position.sub(h.position);h.add(p)}for(const c of this.controls)c.rest.copy(c.p.position);this.glass.position.sub(h.position)}this.body.add(this.glass);if(o.tablet)this.slate=new Slate(this,o.tablet,d.pad2);if(o.drum)this.drum=new Drum(this,o.drum);if(o.bed)this.smash=new Smash(this,o.bed);if(this.ph)this.home=new Map(Object.entries(o.parts).map(([n,p])=>[p,[['podL','stick'].includes(n)?-1:['podR','slot','throttle','red','yel'].includes(n)?1:0,p.position.clone()]]));for(const c of this.controls)if(c.rides){const b=o.parts[c.rides];c.p.position.sub(b.position);b.add(c.p);c.fit=c.p.position.clone()}}
  // a phone turned on its side has its two panels further apart, either side of the screen
  spread(wide){if(!this.ph||wide===this.wide)return;this.wide=wide;const[x,y,z]=this.ph.apart;for(const[p,[s,h]]of this.home){p.position.copy(h);if(wide&&s)p.position.add(new T.Vector3(x*s,y,z))}for(const c of this.controls)c.rest.copy(c.p.position)}
  seat(asp){const d=this.ph||this.d,v=this.ph?asp<1?d.tall:d.wide:asp<1&&d.tall?d.tall:d,y=this.lift;return{eye:new T.Vector3(v.eye[0],v.eye[1]+y,v.eye[2]),look:new T.Vector3(v.look[0],v.look[1]+y,v.look[2]),fov:v.across?Math.min(96,Math.atan(v.across/asp)*360/Math.PI):v.fov}}
  // some machines are laid out at another size on an upright phone
  get page(){const d=this.d;return innerWidth<innerHeight&&d.tall?.page||d.page}
  enter(){this.wake?.();this.spread(innerWidth>innerHeight);this.open=true;this.begun=this.was=false;if(this.parts.seat)this.parts.seat.visible=false;/* you are sitting in it */this.on=0;this.keys=new Set;this.lastG=null;
    if(!layer){layer=document.createElement('div');layer.id='crt';document.body.prepend(layer);tags=document.createElement('div');tags.id='tags';document.body.append(tags)}
    const f=this.frame=document.createElement('iframe');f.title=this.name;f.allow='autoplay; gamepad; fullscreen; clipboard-write; accelerometer; gyroscope'+(this.asks?'; '+this.asks:'');f.tabIndex=-1;f.style.width=this.page[0]+'px';f.style.height=this.page[1]+'px';f.src=`/g/${this.d.run||this.slug}/${this.ph?'#phone':''}`;
    f.onload=()=>{if(f!==this.frame)return;this.w=f.contentWindow;this.ready=true;this.glass.visible=true;f.classList.add('on');if(this.controls.some(c=>c.sight))this.game?.sight?.();this.loaded?.()};layer.replaceChildren(f);
    window.__cabLock=()=>{if(!this.d.fps||this.touch)return false;this.cvs.requestPointerLock();return true};window.__cabUnlock=()=>document.exitPointerLock();document.onpointerlockchange=()=>this.w?.__cabLocked?.(this.lock);window.__cabKey=e=>this.key(e,e.type==='keydown');
    tags.replaceChildren(...this.controls.filter(c=>c.show).map(c=>{const t=c.el=document.createElement('span');c.off=null;t.className=hint(c)?'hint':'';t.innerHTML='<b></b><kbd></kbd>';t.firstChild.textContent=c.tag===c.key?'':c.tag;t.lastChild.textContent=this.touch?'':c.key||'';if(this.touch&&c.tag===c.key)t.firstChild.textContent=c.tag;return t}));tags.hidden=false;tags.className='';this.laid='';this.fade=setTimeout(()=>tags.className='dim',14000)}
  leave(){if(document.pointerLockElement)document.exitPointerLock();this.slate?.leave();this.drum?.leave();this.smash?.leave();this.tip=null;this.mb=0;this.open=this.ready=false;if(this.parts.seat)this.parts.seat.visible=true;clearTimeout(this.fade);this.frame?.remove();this.frame=this.w=null;this.glass.visible=false;delete window.__cabKey;this.ptrs.clear();if(tags)tags.hidden=true;for(const c of this.controls){c.held=0;c.v=c.t==='stick'||c.slide?[0,0]:c.v0||0;c.push=false;c.sent=undefined;c.on=c.going=c.is=c.gp=false;c.goal=c.rub=0;c.dirs=null;c.pull=0;c.drag=null;this.show(c)}this.rest?.();for(const k of['x','y','z'])this.pose[k]=this.vel[k]=this.want[k]=0;this.move()}
  get game(){try{return this.w?.__cab}catch{return null}}
  // ---- to the game
  send(code,down){const w=this.w;if(!w)return;const t=w.document.activeElement||w.document.body,e=new w.KeyboardEvent(down?'keydown':'keyup',{key:keyName(code),code,bubbles:true,cancelable:true});t.dispatchEvent(e)}
  start(){const w=this.w;if(!w)return;this.begun=true;if(this.d.start==='cab')return this.game?.start();const tap=()=>{this.send('Enter',true);this.send('Enter',false)};
    for(const s of this.d.start){const b=w.document.querySelector(s);if(b&&b.getClientRects().length&&b.checkVisibility({opacityProperty:true,visibilityProperty:true})){b.click();return}}if(this.d.fps&&!this.touch&&!this.lock)(w.document.querySelector('canvas')||w.document.body).requestPointerLock().catch(()=>{});else tap()}
  out(c){const g=this.game,v=c.t==='stick'?c.v.map(n=>+n.toFixed(3)):+c.v.toFixed(3),s=String(v);if(s===c.sent)return;const was=c.sent;c.sent=s;if(was===undefined&&!+c.v)return;
    if(c.t==='stick')c.set.forEach((n,i)=>g?.set(n,v[i]));else if(c.set)g?.set(c.set,v);}
  press(c,down){c.held+=down?1:-1;if(c.held<0)c.held=0;const now=c.held>0;if(now===!!c.is)return;c.is=now;if(c.n==='start'){if(now)this.start()}else if(c.send)this.send(c.send,now);if(now&&c.call)this.game?.[c.call]?.();if(now&&c.click)this.w?.document.querySelector(c.click)?.click();if(now&&c.wipe)this.slate[c.wipe]();if(now&&c.spin){const p=this.controls.find(q=>q.n===c.spin);p.going=!p.going}if(now&&navigator.vibrate&&this.touch)navigator.vibrate(8)}
  // ---- keyboard. Returns true when the key belongs to the cabinet
  key(e,down){if(!this.open||e.ctrlKey||e.metaKey||e.altKey||e.code==='Escape'&&!down)return false;const k=e.code;if(k==='Escape')return this.esc(),true;if(this.d.glass&&k==='Enter'){if(down&&!e.repeat)this.start();return true}if(down&&this.slate?.mode==='keys'&&e.key){if(e.key.length===1||['Backspace','Enter'].includes(e.key))this.slate.type(e.key);return true}
    if(down===this.keys.has(k))return this.uses(k);down?this.keys.add(k):this.keys.delete(k);
    for(const c of this.controls)if((c.t==='press'||c.t==='shift')&&c.keys.includes(k)){this.press(c,down);return true}
    for(const c of this.controls)if(c.disc!==undefined&&c.keys.includes(k))this.platter(c);else if(c.notch&&down){const d=c.keys[1].includes(k)-c.keys[0].includes(k);if(d)c.goal=Math.max(-1,Math.min(1,(c.goal||0)+d))}
    if(this.uses(k)||k==='KeyP'&&!this.controls.some(c=>c.t==='typing'))return true;/* arcade machines have no pause */this.send(k,down);return true}
  // A record you play: the game hears the touch at once, not on the next frame
  platter(c){const on=[...this.ptrs.values()].some(h=>h.c===c)||c.keys.some(k=>this.keys.has(k))||!!c.gp;if(on!==!!c.is){c.is=on;c.rub=0;this.send(c.send,on);if(on&&this.touch)navigator.vibrate?.(8)}}
  uses(k){return this.controls.some(c=>c.keys?.flat().includes(k))}
  drop(){this.mb=0;for(const c of this.controls)if(c.t==='gun')c.push=c.is=false;for(const k of[...this.keys||[]])this.key({code:k},false);for(const id of[...this.ptrs.keys()])this.up({pointerId:id})}
  // ---- hands on the machine
  tapAt(k,g,held){return this.point(k,g,{},held)}
  spot(c){return new T.Vector3(...c.at).applyQuaternion(c.q).add(c.rest).applyMatrix4(this.body.matrixWorld)}
  px(c){const p=this.spot(c),d=p.distanceTo(this.C.position),s=p.clone().project(this.C),k=innerHeight/2/Math.tan(this.C.fov*Math.PI/360);return[(s.x+1)/2*innerWidth,(1-s.y)/2*innerHeight,Math.max(c.r*k/d,this.touch?30:16)]}
  mid(){const s=this.screen,p=new T.Vector3(0,-s.h*.44,0).applyEuler(new T.Euler(...s.r)).add(new T.Vector3(...s.p)).applyMatrix4(this.cab.matrixWorld).project(this.C);return[(p.x+1)/2*innerWidth,(1-p.y)/2*innerHeight]}
  pick(x,y){if(this.ph)return this.reach(x,y);let b=null,m=1;for(const c of this.controls){if(!c.grab)continue;const[a,d,r]=this.px(c),q=Math.hypot(x-a,y-d)/r;if(q<m){m=q;b=c}}return b||this.hold(x,y)}
  // Thumbs are not looking: the whole left half is the stick, and on the right the nearest button or the throttle is the one you meant
  reach(x,y){const C=this.controls,near=(l,k)=>{let b=null,m=k;for(const c of l){const[a,d,r]=this.px(c),q=Math.hypot(x-a,y-d)/r;if(q<m){m=q;b=c}}return b},s=near(C.filter(c=>c.n==='start'),1.1);if(s)return s;
    if(x<innerWidth/2)return C.find(c=>c.n==='stick');return near(C.filter(c=>!['start','stick'].includes(c.n)),3)}
  // a machine you can take hold of anywhere: is the pointer on its body, or on the lenses you look through, and not on something to read?
  hold(x,y){const c=this.controls.find(c=>c.hold);const g=c&&this.glassAt(x,y,true);if(!c||g&&!(this.eyes&&g[1]<this.page[1]*.71))return null;if(g)return c;const r=new T.Raycaster;r.setFromCamera(new T.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),this.C);r.ray.applyMatrix4(this.body.matrixWorld.clone().invert());return r.ray.intersectsBox(new T.Box3(...c.hold.map(p=>new T.Vector3(...p).sub(this.body.position))))?c:null}
  get lock(){return document.pointerLockElement===this.cvs}
  // The mouse while the game holds it. Buttons are read from e.buttons, so one can go down while another is held
  look2(e){const g=this.controls.find(c=>c.t==='gun'),B=e.buttons,W=this.mb||0;this.mb=B;
    for(const[bit,button]of[[1,0],[2,2]])if((B&bit)!==(W&bit)){const on=!!(B&bit);if(bit===2&&g?.slide){g.push=on;if(on)g.hand=[...g.v]}else{this.tell(on?'down':'up',{button,buttons:B});if(bit===1&&g)g.is=on}}
    const x=e.movementX,y=e.movementY;if(!x&&!y)return;if(g?.push){g.hand=[x,y].map((n,i)=>Math.max(-1,Math.min(1,g.hand[i]+n/110)));return}this.turn(g,x,y,B)}
  tell(k,o){const w=this.w,d=w?.document;if(d)(d.pointerLockElement||d.body).dispatchEvent(new w.MouseEvent('mouse'+k,{bubbles:true,cancelable:true,view:w,button:0,clientX:this.page[0]/2,clientY:this.page[1]/2,...o}))}
  turn(g,x,y,buttons=0){this.tell('move',{movementX:x,movementY:y,buttons});if(g){g.sx=(g.sx||0)+x;g.sy=(g.sy||0)+y}}
  // Taking hold of the gun starts or resumes the game, or takes the mouse if it is already going
  take(){if(this.ready)this.start()}
  padAim(c,x,y,fire){if(x||y)this.turn(c,x*this.dt*900,y*this.dt*600);if(fire!==!!c.gp){c.gp=c.is=fire;this.tell(fire?'down':'up',{buttons:+fire})}}
  // A gun on rails: where it stands on them is which way you walk and how fast, and it springs back to the middle
  gun(c,dt,hand,K,to){const w=hand||c.push?c.hand||[0,0]:[c.stick?.[0]||K(c.keys[1])-K(c.keys[0]),c.stick?.[1]||K(c.keys[3])-K(c.keys[2])];c.v=c.v.map((a,i)=>to(a,w[i],hand||c.push?18:9));
    const[x,y]=c.v,G=this.w?.__walk,live=n=>Math.abs(n)<.12?0:n;if(G){G.r=live(x);G.f=-live(y)}else{const on=[x<-.4,x>.4,y<-.4,y>.4],was=c.dirs||[];on.forEach((o,i)=>o!==!!was[i]&&this.send(c.keys[i][0],o));c.dirs=on}
    const e=Math.exp(-dt*3.2);c.sx=(c.sx||0)*e;c.sy=(c.sy||0)*e;c.kick=to(c.kick||0,c.is?1:0,14);const k=c.kick*(1+Math.sin(this.t*70))*.5,p=c.p,s=this.parts.sled;
    p.position.set(c.rest.x+x*.095,c.rest.y,c.rest.z+y*.06+k*.012);if(s)s.position.x=c.rest.x+x*.095;p.rotation.set(-Math.tanh(c.sy*.002)*.35+k*.03,-Math.tanh(c.sx*.0022)*.7,0,'YXZ')}
  glassAt(x,y,peek){const r=new T.Raycaster;r.setFromCamera(new T.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),this.C);const h=r.intersectObject(this.glass)[0];if(h&&!peek)this.tip=h.uv;return h&&this.glass.visible?[((h.uv.x-.5)/this.fit+.5)*this.page[0],((.5-h.uv.y)/this.fit+.5)*this.page[1]]:null}
  down(e){try{this.w?.__cabWake?.()}catch{/* the game has left the page */}if(this.lock){this.look2(e);return true}if(this.ph&&this.ready&&!this.state?.on&&this.glassAt(e.clientX,e.clientY,true)){this.start();return true}const c=this.pick(e.clientX,e.clientY);tags.className='dim';if(c){const h={c,x:e.clientX,y:e.clientY,v:Array.isArray(c.v)?this.ph?[0,0]:[...c.v]:c.v};this.ptrs.set(e.pointerId,h);if(c.slide)this.take();if(c.disc!==undefined)this.platter(c);if(c.t==='press'||c.t==='shift'){this.press(c,true);const s=c.rides==='stick'&&this.controls.find(q=>q.n==='stick');if(s){h.on=s;h.v=[...s.v];s.hand=h.v;s.held++}}else{c.hand=h.v;c.held++;if(c.t==='sling')this.sling(c,0,0,'down')}return true}
    if(this.slate?.down(e)){this.ptrs.set(e.pointerId,{slate:1});return true}
    if(this.drum?.down(e)){this.ptrs.set(e.pointerId,{drum:1});return true}
    if(this.smash?.down(e)){this.ptrs.set(e.pointerId,{smash:1});return true}
    const g=this.glassAt(e.clientX,e.clientY);if(g&&this.ready){const T0=this.controls.find(c=>c.t==='tool');if(T0)T0.whack=1;const el=this.point('down',g,e);this.ptrs.set(e.pointerId,{g,el,s:g,e});return true}return false}
  moveTo(e){if(this.lock){this.look2(e);return}const h=this.ptrs.get(e.pointerId);if(!h){if(e.pointerType==='mouse'){const c=this.pick(e.clientX,e.clientY);if(this.slate){if(c)this.slate.tip=null;else this.slate.move(e);if(this.slate.tip)return this.slate.mode==='draw'?'none':'pointer'}if(this.smash?.move(e)&&!c)return'none';const g=!c&&this.glassAt(e.clientX,e.clientY);if(!g)this.tip=null;if(g&&this.ready)this.point('move',g,e);return c?'grab':g?this.cursor||'default':'default'}return}
    if(h.slate){this.slate.move(e);return'none'}if(h.drum){this.drum.move(e);return'pointer'}if(h.smash){this.smash.move(e);return'none'}
    if(h.g){const g=this.glassAt(e.clientX,e.clientY);if(g){if(h.scroll||e.pointerType!=='mouse'&&Math.abs(g[1]-h.s[1])>14&&this.scroller(h.el)){h.scroll=this.scroller(h.el);h.scroll?.scrollBy(0,h.g[1]-g[1])}else this.point('move',g,e,h.el);h.g=g}return'default'}
    if(this.ph){this.thumbTo(h,e);return}
    const c=h.on||h.c,dx=(e.clientX-h.x)/innerHeight,dy=(e.clientY-h.y)/innerHeight,cl=n=>Math.max(-1,Math.min(1,n));
    if(c.t==='turn'||c.t==='deck')c.hand=cl(h.v+dx*(c.t==='deck'?7:4.2));else if(c.t==='aim')c.hand=cl(h.v+dx*4);else if(c.t==='stick'||c.slide)c.hand=[cl(h.v[0]+dx*5),cl(h.v[1]+dy*5)];else if(c.t==='lever')c.hand=Math.max(0,Math.min(1,h.v-dy*4));else if(c.t==='slide')c.hand=cl(h.v+dx*(c.notch?8:5));else if(c.t==='ball'){this.roll(c,(e.clientX-(h.lx??h.x))/innerHeight*1400,(e.clientY-(h.ly??h.y))/innerHeight*1400);h.lx=e.clientX;h.ly=e.clientY}else if(c.t==='dial'){c.roll=(c.roll||0)-(e.clientY-(h.ly??h.y))/innerHeight*7;h.ly=e.clientY}else if(c.disc!==undefined){const x=e.clientX-(h.lx??h.x),y=e.clientY-(h.ly??h.y);c.rub=(c.rub||0)+(Math.abs(x)>Math.abs(y)?x:y)/innerHeight*9;h.lx=e.clientX;h.ly=e.clientY}else if(c.t==='spin')c.turned=dx*6;else if(c.t==='sling')this.sling(c,dx*620,dy*620,'move');else if(c.t==='plunger')c.hand=Math.max(0,Math.min(1,dy*6));return'grabbing'}
  // Full stick is a short slide from wherever the thumb came down, and the middle follows a thumb that goes further, so turning back is quick
  thumbTo(h,e){const c=h.c;if(c.t==='stick'){const R=Math.min(56,innerWidth*.14);for(const[i,k,n]of[[0,'x',e.clientX],[1,'y',e.clientY]]){h[k]=Math.max(n-R,Math.min(n+R,h[k]));c.hand[i]=(n-h[k])/R}}
    else if(c.t==='lever')c.hand=Math.max(0,Math.min(1,h.v-(e.clientY-h.y)/90));
    else if(c.n==='red'||c.n==='yel'){const n=this.reach(e.clientX,e.clientY);if(n&&n!==c&&n.t==='press'&&n.n!=='start'){this.press(c,false);this.press(n,true);h.c=n}}}
  up(e){try{this.w?.__cabWake?.();this.game?.wake?.()}catch{/* the game has left the page */}/* iPhones only let sound start when a finger lifts */if(this.lock){this.look2(e);const h=this.ptrs.get(e.pointerId);this.ptrs.delete(e.pointerId);if(h?.c)h.c.t==='press'?this.press(h.c,false):h.c.held=Math.max(0,h.c.held-1);return}const h=this.ptrs.get(e.pointerId);if(!h)return;this.ptrs.delete(e.pointerId);if(h.slate){this.slate.up(e);return}if(h.drum){this.drum.up(e);return}if(h.smash){this.smash.up();return}if(h.g){if(e.pointerType==='touch')this.tip=null;if(h.scroll)return;this.point('up',h.g,h.e,h.el);return}const c=h.c;if(h.on)h.on.held=Math.max(0,h.on.held-1);if(c.t==='sling')this.sling(c,0,0,'up');if(c.t==='ball')this.loose(c);if(c.disc!==undefined)this.platter(c);if(c.t==='press'||c.t==='shift')this.press(c,false);else c.held=Math.max(0,c.held-1)}
  roll(c,dx,dy){const[W,H]=this.page;c.spin=[dx,dy];if(!this.ready)return;if(c.sight){this.game?.roll?.(dx*.7,dy*.7);return}c.wait=[(c.wait?.[0]||0)+dx,(c.wait?.[1]||0)+dy];if(!c.drag){if(Math.hypot(...c.wait)<14)return;c.drag=[W/2,H/2];c.hit=this.tapAt('down',c.drag)}
    c.drag=[c.drag[0]-c.wait[0],c.drag[1]-c.wait[1]];c.wait=[0,0];this.tapAt('move',c.drag,c.hit);if(c.drag[0]<40||c.drag[0]>W-40||c.drag[1]<40||c.drag[1]>H-40)this.loose(c)}
  loose(c){if(c.drag)this.tapAt('up',c.drag,c.hit);c.drag=null;c.wait=null}
  sling(c,x,y,k){const[W,H]=this.page,l=Math.hypot(x,y),m=l>130?130/l:1,g=[W/2+x*m,H/2+y*m];if(!this.ready)return;if(k==='down'){c.drag=[W/2,H/2];c.hit=this.tapAt('down',c.drag);return}if(!c.drag)return;if(k==='move'){c.drag=g;c.pull=Math.min(1,l/130);c.dir=x/130;this.tapAt('move',g,c.hit)}else{this.tapAt('up',c.drag,c.hit);c.drag=null;c.swing=c.pull;c.pull=0;c.dir=0}}
  scroller(el){for(let n=el;n&&n.nodeType===1;n=n.parentElement){const o=this.w.getComputedStyle(n).overflowY;if(n.scrollHeight>n.clientHeight+4&&/auto|scroll/.test(o))return n}const r=this.w.document.scrollingElement;return r&&r.scrollHeight>r.clientHeight+4?r:null}
  wheelAt(e){const g=this.glassAt(e.clientX,e.clientY),z=!g&&this.controls.find(c=>c.t==='dial');if(z){z.roll=(z.roll||0)-e.deltaY*.0015;return}if(!g||!this.ready)return;const el=this.w.document.elementFromPoint(...g),E=this.w.WheelEvent;if(el?.dispatchEvent(new E('wheel',{deltaY:e.deltaY,ctrlKey:e.ctrlKey,clientX:g[0],clientY:g[1],bubbles:true,cancelable:true})))this.scroller(el)?.scrollBy(0,e.deltaY)}
  // A finger or mouse on the glass becomes the same event inside the game
  point(k,g,e,held){const w=this.w,x=Math.max(0,Math.min(this.page[0]-1,g[0])),y=Math.max(0,Math.min(this.page[1]-1,g[1])),el=w.document.elementFromPoint(x,y)||w.document.body,to=held||el;
    const o={clientX:x,clientY:y,screenX:x,screenY:y,bubbles:true,cancelable:true,composed:true,view:w,button:k==='move'?-1:e.button===2?2:0,buttons:k==='up'||k==='move'&&!held?0:e.button===2?2:1,movementX:this.lp?x-this.lp[0]:0,movementY:this.lp?y-this.lp[1]:0,pointerId:1,pointerType:'mouse',isPrimary:true};if(this.d.glass&&e.pointerId!==undefined)Object.assign(o,{pointerId:e.pointerId,pointerType:e.pointerType,isPrimary:e.isPrimary});
    this.lp=[x,y];const P=new w.PointerEvent('pointer'+k,o);P.getCoalescedEvents=()=>[P];to.dispatchEvent(P);to.dispatchEvent(new w.MouseEvent('mouse'+k,{...o,button:o.button<0?0:o.button}));
    if(el.type==='range'&&(k==='down'||held===el)&&k!=='up'){const r=el.getBoundingClientRect(),lo=+(el.min||0),hi=+(el.max||100);el.value=lo+(hi-lo)*Math.max(0,Math.min(1,(x-r.left)/r.width));el.dispatchEvent(new w.Event('input',{bubbles:true}));el.dispatchEvent(new w.Event('change',{bubbles:true}));return el}
    if(e.button===2){if(k==='up')el.dispatchEvent(new w.MouseEvent('contextmenu',{...o,button:2}));return el}
    if(k==='move')this.cursor=w.getComputedStyle(el).cursor;
    if(k==='up'&&(el===held||held?.contains(el))){const a=el.closest('a[href]');if(a&&new URL(a.href).origin!==location.origin){window.open(a.href,'_blank','noopener');return el}if(el.matches('input,textarea,select'))el.focus();else this.cvs?.focus({preventScroll:true});el.click();const n=performance.now();if(this.lc&&this.lc.el===el&&n-this.lc.t<400){el.dispatchEvent(new w.MouseEvent('dblclick',{...o,detail:2}));this.lc=null}else this.lc={el,t:n}}return el}
  // ---- each frame
  show(c){const p=c.p,v=c.v;if(c.t==='turn')p.quaternion.setFromAxisAngle(new T.Vector3(...c.turn).normalize(),-v*1.9).multiply(c.q);
    else if(c.t==='deck')p.rotation.set((c.tip||0)*.2,-v*.42,-v*.3);else if(c.rides){if(c.down)p.position.set(...c.fit.toArray().map((n,i)=>n+c.down[i]*v))}else if(c.t==='aim')p.rotation.z=-v*.8;else if(c.t==='stick'){if(c.scope)this.swing(v);else if(c.yoke){p.rotation.z=-v[0]*.9;p.position.z=c.rest.z+v[1]*.07}else p.rotation.set(v[1]*.32,0,-v[0]*.36)}else if(c.t==='lever')p.rotation.x=.5-v;else if(c.t==='pedal')p.rotation.x=c.pull&&c.t==='pedal'?v*c.pull*.6:-v*.38;else if(c.t==='slide')p.position.x=c.rest.x+v*.1;else if(c.t==='sling')p.rotation.set((c.pull||0)*-.55+(c.swing||0)*.5,0,(c.dir||0)*-.3);else if(c.t==='mimic'){if(this.tip)p.position.set(c.rest.x+(this.tip.x-.5)*.09,c.rest.y,c.rest.z-(this.tip.y-.5)*.07)}else if(c.t==='typing')p.position.y=c.rest.y-v*.006;else if(['note','tool','mallet','pen','ball','spin','gun','dial'].includes(c.t));else if(c.t==='plunger')p.position.z=c.rest.z+v*.1;else if(c.t==='shift')p.rotation.x=.24-v*.48;
    else p.position.set(c.rest.x+c.down[0]*v,c.rest.y+c.down[1]*v,c.rest.z+c.down[2]*v)}
  pads(){const g=[...navigator.getGamepads?.()||[]].find(Boolean);if(!g)return;const b=i=>g.buttons[i]?.pressed,ax=i=>Math.abs(g.axes[i]||0)>.12?g.axes[i]:0;
    for(const c of this.controls){const n=c.n;if(c.t==='turn'||c.t==='aim'||c.t==='deck')c.stick=c.t!=='aim'?ax(0):0,c.nudge=c.t==='aim'?ax(0):0;else if(c.t==='stick'||c.t==='ball'||c.slide){c.stick=[ax(0),ax(1)];if(c.slide)this.padAim(c,ax(2),ax(3),!!(b(7)||b(5)))}else if(c.notch){const d=(ax(0)>.5)-(ax(0)<-.5);if(d&&d!==c.gp)c.goal=Math.max(-1,Math.min(1,(c.goal||0)+d));c.gp=d}else if(c.t==='slide')c.nudge=ax(0);else if(c.disc!==undefined){c.gp=!!(c.disc?b(5)||b(1)||b(3):b(4)||b(2)||b(0));this.platter(c)}else if(c.t==='dial')c.nudge=(b(5)||b(7)?1:0)-(b(4)||b(6)?1:0);else if(n==='gas')c.stick=g.buttons[7]?.value||(b(0)?1:0);else if(n==='brake'&&c.t==='pedal')c.stick=g.buttons[6]?.value||(b(1)?1:0);
      else if(c.t==='press'||c.t==='shift'){const on={start:b(9),brake:b(1)||b(6),fl:b(4)||b(14),fr:b(5)||b(15),fire:b(0),shift:b(2)||b(5),pad0:b(14)||b(2),pad1:b(13)||b(0),pad2:b(12)||b(3),pad3:b(15)||b(1),p0:b(0),red:b(0)||b(7),yel:b(1)||b(2)||b(5),tail:b(0),nose:b(2)||b(1),ka:b(14)||b(2),doum:b(13)||b(0),tek:b(15)||b(1),jump:b(0),chomp:b(0),add:b(0),find:b(0),sel:b(0),zin:b(5),zout:b(4),treat:b(0),b1:b(2),b2:b(1),k0:b(14)||b(2),k1:b(13)||b(0),k2:b(15)||b(1),k3:b(12)||b(3),cam:b(3),onion:b(2),sauce:b(1),reload:b(2),block:b(3),front:b(1),p1:b(1),p2:b(2),p3:b(3),p4:b(8),ga:b(4),gb:b(5)}[n];if(!!on!==!!c.gp){c.gp=!!on;this.press(c,!!on)}}else if(c.t==='plunger')c.stick=b(0)?1:0}}
  update(dt){this.t+=dt;this.dt=dt;const u=this.glass.material.uniforms;u.t.value=this.t;if(this.ready&&this.on<1){this.on=this.motion?Math.min(1,this.on+dt*1.5):1;u.on.value=this.on}
    this.pads();const K=k=>k.some(x=>this.keys.has(x)),g=this.state=this.game?.get?.();
    for(const c of this.controls){const hand=[...this.ptrs.values()].some(h=>h.c===c||h.on===c),to=(a,b,r)=>a+Math.max(-r*dt,Math.min(r*dt,b-a));
      if(c.t==='turn'||c.t==='deck')c.v=to(c.v,hand?c.hand:c.stick||K(c.keys[1])-K(c.keys[0]),hand?14:6);
      else if(c.t==='aim')c.v=hand?c.hand:Math.max(-1,Math.min(1,c.v+(K(c.keys[1])-K(c.keys[0])+(c.nudge||0))*dt*.95));
      else if(c.t==='stick'){const w=hand?c.hand:[c.stick?.[0]||K(c.keys[1])-K(c.keys[0]),c.stick?.[1]||K(c.keys[3])-K(c.keys[2])];c.v=c.v.map((a,i)=>to(a,w[i],hand?16:7))}
      else if(c.t==='lever'){const k=K(c.keys[0])-K(c.keys[1]);if(hand)c.v=c.hand;else if(k)c.v=Math.max(0,Math.min(1,c.v+k*dt*(c.rate||.7)));else if(c.spring!=null)c.v=to(c.v,c.spring,5);else if(g&&c.from){c.v=to(c.v,g[c.from]??c.v,2);c.sent=String(+c.v.toFixed(3));}}
      else if(c.t==='pedal')c.v=to(c.v,hand||K(c.keys)?1:c.stick||0,9);
      else if(c.t==='plunger'){c.v=to(c.v,hand?c.hand:K(c.keys)||c.stick?1:0,hand?20:c.is?1.4:9);const pull=hand?c.hand>.12:K(c.keys)||!!c.stick;if(pull!==!!c.is){c.is=pull;this.send(c.send,pull)}}
      else if(c.notch){if(hand)c.goal=Math.round(c.hand);c.v=to(c.v,hand?c.hand:c.goal||0,hand?24:14)}
      else if(c.t==='slide')c.v=hand?c.hand:Math.max(-1,Math.min(1,c.v+(K(c.keys[1])-K(c.keys[0])+(c.nudge||0))*dt*1.4));
      else if(c.t==='ball'){const x=c.stick?.[0]||K(c.keys[1])-K(c.keys[0]),y=c.stick?.[1]||K(c.keys[3])-K(c.keys[2]);if(x||y){c.kb=1;this.roll(c,x*dt*620,y*dt*620)}else if(c.kb){c.kb=0;this.loose(c)}if(c.spin){c.p.rotateOnWorldAxis(AX,c.spin[1]*.006);c.p.rotateOnWorldAxis(AZ,-c.spin[0]*.006);c.spin=null}}
      // a zoom wheel: roll it, or hold its keys. Each turn zooms by the same amount
      else if(c.t==='dial'){const d=(c.roll||0)+(K(c.keys[0])-K(c.keys[1])+(c.nudge||0))*dt*1.7;c.roll=0;if(d){c.p.rotation.x-=d*1.6;this.game?.[c.call]?.(Math.exp(d))}}
      // under a hand the record goes where the hand goes; otherwise the game turns it
      else if(c.disc!==undefined){const f=Math.max(dt,.004),v=(c.rub||0)/f;c.rub=0;c.feel=(c.feel||0)+(v-(c.feel||0))*Math.min(1,dt*30);if(hand){this.game?.scratch?.(c.disc,c.feel);c.p.rotation.y+=v*f}else{c.feel=0;c.p.rotation.y-=(g?.vel?.[c.disc]||0)*dt}}
      else if(c.t==='spin'){const on=hand||K(c.keys);if(on!==!!c.is){c.is=on;this.send(c.send,on)}if(hand&&c.turned!==undefined){c.p.rotation.y+=c.turned-(c.was||0);c.was=c.turned}else{c.was=0;c.turned=undefined;if(c.going&&!on)c.p.rotation.y-=dt*3.5}}
      else if(c.t==='sling'){const h=K(['Space']);c.ang=Math.max(-3.1,Math.min(3.1,(c.ang||0)+(K(c.keys[2])-K(c.keys[1]))*dt*1.3));if(h&&!hand){if(!c.kb){c.kb=.12;this.sling(c,0,0,'down')}c.kb=Math.min(1,c.kb+dt*.75);this.sling(c,-Math.sin(c.ang)*c.kb*130,Math.cos(c.ang)*c.kb*130,'move')}else if(c.kb){c.kb=0;this.sling(c,0,0,'up')}c.swing=(c.swing||0)*Math.exp(-dt*7)}
      else if(c.t==='tool')this.wield(c,dt);else if(c.t==='pen')this.slate.update(c,dt);else if(c.t==='typing')c.v=to(c.v,this.keys.size?1:0,16);
      else if(c.t==='note');
      else if(c.slide)this.gun(c,dt,hand,K,to);
      else if(c.t==='gun'){c.sx=(c.sx||0)*Math.exp(-dt*9);c.sy=(c.sy||0)*Math.exp(-dt*9);c.kick=to(c.kick||0,c.is?1:0,14);c.p.rotation.set(-c.sy*.0022+c.kick*.05*(1+Math.sin(this.t*70))*.5,-c.sx*.003,0)}
      else if(c.t==='shift')c.v=to(c.v,g?.gear?1:0,8);else c.v=to(c.v,c.held?1:0,16);
      if(c.set&&!(c.t==='lever'&&c.spring==null&&!hand&&!K(c.keys.flat())))this.out(c);this.press2(c);this.show(c)}
    this.lights(g);this.smash?.update(dt);this.drum?.update(dt);const y=this.controls.filter(c=>c.axis?.[0]==='y');if(y.length&&this.game){const v=+(y.reduce((a,c)=>a+c.v*c.axis[1],0)).toFixed(2);if(v!==this.yv){this.yv=v;this.game.set('y',v)}}
    this.ride(g||(this.d.ride==='plane'&&!this.w?.__cab&&this.ready?this.guess():null),dt);this.place()}
  // Lit buttons and switches: Start flashes until you press it, the rest glow and flare when pressed. Brake lights follow the brake
  lights(g){if(g?.on)this.begun=this.was=true;else if(g&&this.was)this.begun=this.was=false;const v=n=>{const c=this.controls.find(c=>c.n===n);return c?+c.v:0};
    for(const c of this.controls){const l=c.p?.userData.lamp;if(l)l.color.setScalar((c.n==='start'&&!this.begun?this.motion?Math.sin(this.t*6)>-.2?1.5:.3:1.2:.8)+(c.t==='press'?c.v*1.3:0))}
    const T=this.parts.tail?.userData.lamp;if(T)T.color.setScalar(v('brake')>.15||this.slug==='handbrakehero'&&v('shift')>.3?.95:.16)}
  // games that don't say how they are flying: the cabinet follows the stick
  guess(){const s=this.controls[0].v;return{on:true,air:true,nose:s[1]*.28,wing:-s[0]*.38,rpm:.6}}
  // Sticks and pedals for games that listen to keys: pushed far enough counts as pressed
  press2(c){if(c.t==='deck'){const f=n=>this.controls.find(q=>q.n===n).v,w=[c.v<-.35,c.v>.35],was=c.dirs||[0,0];c.tip=f('tail')-f('nose');c.fly=(c.fly||0)+((this.state?.air?.09:0)-(c.fly||0))*Math.min(1,this.dt*12);c.p.position.y=c.rest.y+c.fly;w.forEach((o,i)=>o!==!!was[i]&&this.send(c.out[i],o));c.dirs=w;return}
    if(c.out&&c.t==='stick'){const w=[c.v[0]<-.4,c.v[0]>.4,c.v[1]<-.4,c.v[1]>.4],was=c.dirs||[0,0,0,0];c.dirs=w.map((o,i)=>{const n=performance.now();if(o&&!was[i]){this.send(c.out[i],true);return n+260}if(!o&&was[i]){this.send(c.out[i],false);return 0}if(o&&c.rep&&n>was[i]){this.send(c.out[i],true);return n+c.rep}return was[i]})}
    else if(c.t==='pedal'&&c.send){const o=c.v>.3;if(o!==!!c.on){c.on=o;this.send(c.send,o)}}
    else if(c.t==='slide'&&c.out){const want=.5+c.v/2;c.cur??=.5;for(let i=0;i<3&&Math.abs(want-c.cur)>.045;i++){const r=want>c.cur;this.send(c.out[+r],true);this.send(c.out[+r],false);c.cur+=r?.05:-.05}}
    const P=c.pad!==undefined&&this.w?.__pad;if(P){if(c.t==='stick'){P.axes[0]=c.v[0];P.axes[1]=c.v[1]}else if(c.pad==='thr'){c.cur??=1;const d=c.v-c.cur,k=Math.max(-1,Math.min(1,d/.02));for(const[i,v]of[[7,Math.max(0,k)],[6,Math.max(0,-k)]]){P.buttons[i].value=v}c.cur=Math.max(0,Math.min(1,c.cur+k*.5*this.dt))}}}
  // A tool in your hand: it hovers over the glass and comes down where you press
  wield(c,dt){const s=this.screen,k=1-Math.exp(-dt*22);c.whack=Math.max(0,(c.whack||0)-dt*5);const held=[...this.ptrs.values()].some(h=>h.g),w=held?1:c.whack;let to=c.rest,rx=0;if(this.tip){to=new T.Vector3((this.tip.x-.5)*s.w,(this.tip.y-.5)*s.h,c.gap*(1.6-w)).applyEuler(new T.Euler(...s.r)).add(new T.Vector3(...s.p));rx=(c.tilt||0)*(1-w)}
    c.p.position.lerp(to,k);c.p.rotation.x+=(rx-c.p.rotation.x)*k}
  // ---- the rams: where the game wants the cabinet, then a damped spring to get there
  ride(g,dt){const w=this.want,t=this.t;if(!this.d.ride)return;w.x=w.y=w.z=0;let shake=0;const cl=(n,m)=>Math.max(-m,Math.min(m,n));
    if(g?.on&&this.motion){
      if(this.d.ride==='car'){const a=this.lastG?(g.speed-this.lastG.speed)/Math.max(dt,.008):0;this.acc=(this.acc||0)+((cl(a,1)-(this.acc||0))*Math.min(1,dt*6));w.x=cl(this.acc*.34,.075);w.z=g.steer*Math.min(1,g.speed*1.6)*.085;shake=g.speed*(g.off?.02:.0035);
        if(this.lastG&&this.lastG.speed-g.speed>.12){this.vel.x-=1.1;this.vel.z+=(Math.random()-.5)*1.6;this.vel.y-=.5}if(this.lastG&&g.gear!==this.lastG.gear)this.vel.x-=.22}
      else{const s=this.controls[0].v;w.x=cl(Math.asin(cl(g.nose,1))*.5+s[1]*.05,.17);w.z=cl(Math.asin(cl(g.wing,1))*.42-s[0]*.05,.19);if(g.cat){w.x+=.12;shake=.014}else shake=g.air?.0015:.004*g.rpm;if(g.crash&&!this.lastG?.crash){this.vel.x-=1.8;this.vel.z+=1.2}if(this.lastG&&this.lastG.air&&!g.air&&!g.crash){this.vel.x-=1;this.vel.y-=.7}}
      this.lastG=g}else this.lastG=null;
    const n=(a,b)=>Math.sin(t*a)+.6*Math.sin(t*b+1.3);w.y+=shake*n(47,71);w.x+=shake*.5*n(39,63);w.z+=shake*.5*n(43,57);
    for(const k of['x','y','z']){const h=Math.min(dt,.03);this.vel[k]+=((w[k]-this.pose[k])*150-this.vel[k]*17)*h;this.pose[k]=cl(this.pose[k]+this.vel[k]*h,.24)}this.move()}
  // The viewer's head turns and tips on its pedestal. The yoke turns with it, and so do you
  swing(v){const k=this.motion?1:.4,y=-v[0]*.42*k;this.body.rotation.set(v[1]*.12*k,y,0,'YXZ');if(this.parts.yoke)this.parts.yoke.rotation.y=y;this.body.updateMatrixWorld(true)}
  move(){const p=this.pose,y=this.lift*.6;this.cab.rotation.set(p.x,0,p.z);const o=new T.Vector3(0,y,0).applyEuler(this.cab.rotation);this.cab.position.set(-o.x,y-o.y+Math.max(-.05,Math.min(.05,p.y)),-o.z);this.cab.updateMatrixWorld(true)}
  camera(asp){const s=this.seat(asp),q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(s.eye,s.look,new T.Vector3(0,1,0)));if(this.pivot)s.eye.sub(this.body.position);return{p:s.eye.applyMatrix4(this.body.matrixWorld),q:this.body.getWorldQuaternion(new T.Quaternion).multiply(q),fov:s.fov}}
  // Lay the live page exactly over the glass, in perspective
  place(){if(!this.frame)return;const[W,H]=this.page,s=this.screen,C=this.C,iw=innerWidth,ih=innerHeight;C.updateMatrixWorld();this.glass.updateWorldMatrix(true,false);
    const m=new T.Matrix4().set(iw/2,0,0,iw/2,0,-ih/2,0,ih/2,0,0,1,0,0,0,0,1).multiply(C.projectionMatrix).multiply(C.matrixWorldInverse).multiply(this.glass.matrixWorld).multiply(new T.Matrix4().set(s.w*this.fit/W,0,0,-s.w*this.fit/2,0,-s.h*this.fit/H,0,s.h*this.fit/2,0,0,1,0,0,0,0,1));
    const e=m.elements,k=1/e[15];e[2]=e[6]=e[14]=0;e[8]=e[9]=e[11]=0;e[10]=1/k;this.frame.style.transform=`matrix3d(${e.map(v=>+(v*k).toPrecision(9)).join()})`;
const key=iw+'x'+ih+(this.on>=1);if(this.laid!==key){this.spread(iw>ih);this.frame.style.width=W+'px';this.frame.style.height=H+'px';this.label(iw,ih);this.laid=key}
    for(const c of this.controls){if(!c.el)continue;const[x,y]=c.t==='tool'||c.t==='mallet'||c.t==='note'?this.mid():this.px(c),[a,b]=c.off||[0,0];c.el.style.transform=`translate(${(x+a).toFixed(1)}px,${(y+b).toFixed(1)}px) translate(-50%,-50%)`}}
  // Find each label a clear spot by its control: off the other labels, the other controls and the screen
  label(iw,ih){const g=this.glass,s=this.screen,q=[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>new T.Vector3(a*s.w/2,b*s.h/2,0).applyMatrix4(g.matrixWorld).project(this.C)),X=q.map(p=>(p.x+1)/2*iw),Y=q.map(p=>(1-p.y)/2*ih),done=[[Math.min(...X),Math.min(...Y),Math.max(...X),Math.max(...Y)]];
    const L=this.controls.filter(c=>c.el&&!hint(c)),at=new Map(L.map(c=>[c,this.px(c)])),over=(a,b)=>Math.max(0,Math.min(a[2],b[2])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[3],b[3])-Math.max(a[1],b[1]));
    for(const c of L){const[x,y,R]=at.get(c),w=c.el.offsetWidth+6,h=c.el.offsetHeight+4,k=c.t==='press'?R*.72:c.t==='turn'?0:R*.8,d=k+h/2;let best=null,low=1e9;
      for(const[n,[a,b]]of[[0,d],[0,-d],[-w*.3,d],[w*.3,d],[-k-w/2,0],[k+w/2,0],[0,d+h],[-w*.3,-d],[w*.3,-d],[-w*.5,d+h],[w*.5,d+h],[0,-d-h],[0,d+2*h]].entries()){const px=Math.max(w/2,Math.min(iw-w/2,x+(c.t==='turn'?0:a))),py=Math.max(h/2,Math.min(ih-h/2,y+(c.t==='turn'?0:b))),box=[px-w/2,py-h/2,px+w/2,py+h/2];
        let cost=n*30;for(const o of done)cost+=over(box,o)*4;for(const[o,[u,v,r]]of at){const z=r*(o.t==='press'?.6:.45);if(o!==c||c.t!=='turn')cost+=over(box,[u-z,v-z,u+z,v+z])*(o===c?1.5:2.5)}
        if(cost<low){low=cost;best=[box,[px-x,py-y]]}}
      done.push(best[0]);c.off=best[1]}}
}
