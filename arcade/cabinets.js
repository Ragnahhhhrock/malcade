// Every cabinet. The player stands on the +z side, facing -z.
// Each builder returns {view, look, size:[w,d], stand}: where a player's eyes go, and the floor it takes up (mid: how far in front of its spot that is centred).
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {GAMES,BARRY,GUN,HORNET,RAN,KAITAK,DECKS} from './games.js';
const PI=Math.PI,Q=PI/2;
const MAT={lip:[0xe2184c,.16,0],tooth:[0xfffaf0,.2,0],silver:[0x868b99,.34,.55],smoke:[0x10214a,.1,.25],trim:[0x17131b,.6,0],seat:[0x2c2533,.75,0],metal:[0xa09cab,.28,.85],tyre:[0x15131a,.9,0],white:[0xf2efe8,.45,0],red:[0xd81f2a,.3,0],cream:[0xefe4c8,.6,0],wood:[0x7a4a28,.55,0],glass:[0x0a0a12,.12,.2]};
export const glow=(c,i=1.6)=>({glow:c,i});
export class Kit{
  constructor(g,low,rig,phone){this.g=g;this.low=low;this.rig=rig;this.phone=phone;this.parts=[];this.under=null;this.bulbs=[];this.solid=[];this.lit=[];this.art=[];this.m={body:[g.body,.28,.05],acc:[g.acc,.35,0]}}
  put(geo,c,p=[0,0,0],r=[0,0,0]){
    const g=geo.index?geo.toNonIndexed():geo;g.deleteAttribute('uv');
    g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(...p),new T.Quaternion().setFromEuler(new T.Euler(...r)),new T.Vector3(1,1,1)));if(this.fit)g.applyMatrix4(this.fit);
    const n=g.attributes.position.count,col=new Float32Array(n*3);
    if(c.glow!==undefined){const k=new T.Color(c.glow).multiplyScalar(c.i);for(let i=0;i<n;i++)k.toArray(col,i*3);g.deleteAttribute('normal');g.setAttribute('color',new T.BufferAttribute(col,3));g.setAttribute('bl',new T.BufferAttribute(new Float32Array(n),1));this.lit.push(g);return this}
    const [hex,ro,me]=typeof c==='number'?[c,.5,0]:this.m[c]||MAT[c],k=new T.Color(hex),rm=new Float32Array(n*2);
    for(let i=0;i<n;i++){k.toArray(col,i*3);rm[i*2]=ro;rm[i*2+1]=me}
    g.setAttribute('color',new T.BufferAttribute(col,3));g.setAttribute('rm',new T.BufferAttribute(rm,2));this.solid.push(g);return this}
  // A piece that moves by itself about pivot p. Only machines with working controls (rig) keep these apart
  part(name,p,fn,o={}){if(this.fit)p=new T.Vector3(...p).applyMatrix4(this.fit).toArray();if(!this.rig){fn(this);return this}const s=[this.solid,this.lit];this.solid=[];this.lit=[];fn(this);const b={name,p,solid:this.solid,lit:this.lit,...o};for(const g of this.lit)g.attributes.bl.array.fill(name==='tail'?5:name==='start'?1:2+this.parts.length*.37);for(const g of[...b.solid,...b.lit])g.translate(-p[0],-p[1],-p[2]);[this.solid,this.lit]=s;this.parts.push(b);return this}
  // What stays on the floor when the cabinet moves on its rams
  base(fn){if(!this.rig)return this;const s=[this.solid,this.lit];this.solid=[];this.lit=[];fn(this);this.under={solid:this.solid,lit:this.lit};[this.solid,this.lit]=s;return this}
  rams(x,z,w,d){if(!this.rig)return this;for(const a of[-x,x])for(const b of[-z,z])this.cyl('metal',.035,.5,a,.02,b).cyl('trim',.075,.05,a,.2,b);
    return this.base(k=>{k.box('trim',w,.07,d,0,.035,0);for(const a of[-x,x])for(const b of[-z,z])k.cyl('trim',.07,.2,a,.16,b).cyl('acc',.075,.03,a,.255,b);for(const s of[-1,1]){for(let i=0;i<Math.floor(d/.2);i++)k.box(i%2?0xffc61a:0x15131a,.012,.06,.2,s*(w/2+.003),.035,-d/2+.1+i*.2);for(let i=0;i<Math.floor(w/.2);i++)k.box(i%2?0xffc61a:0x15131a,.2,.06,.012,-w/2+.1+i*.2,.035,s*(d/2+.003))}})}
  box(c,w,h,d,x,y,z,r){const m=Math.min(w,h,d);return this.put(m<.045||this.low&&m<.12?new T.BoxGeometry(w,h,d):new RoundedBoxGeometry(w,h,d,this.low?1:2,Math.min(m*.2,.035)),c,[x,y,z],r)}
  cyl(c,r1,h,x,y,z,r,r2=r1){return this.put(new T.CylinderGeometry(r2,r1,h,this.low?14:28),c,[x,y,z],r)}
  ball(c,r,x,y,z,s){const g=new T.SphereGeometry(r,this.low?12:22,this.low?8:14);if(s)g.scale(...s);return this.put(g,c,[x,y,z])}
  ring(c,r,x,y,z,ro,t=.12){return this.put(new T.TorusGeometry(r,r*t,this.low?6:10,this.low?20:36),c,[x,y,z],ro)}
  tube(c,a,b,r=.012){const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize()));return this.put(new T.CylinderGeometry(r,r,d.length(),8),c,A.add(B).multiplyScalar(.5).toArray(),[e.x,e.y,e.z])}
  lathe(c,pts,x,y,z){return this.put(new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),this.low?18:32),c,[x,y,z])}
  // a flat shape in the side view (points are z,y), d thick, centred on x
  side(c,pts,d,x){const b=!this.low,g=new T.ExtrudeGeometry(new T.Shape(pts.map(p=>new T.Vector2(...p))),{depth:d,bevelEnabled:b,bevelSize:.01,bevelThickness:.01,bevelSegments:2});g.rotateY(-Q);return this.put(g,c,[x+d/2,0,0])}
  // a flat shape in the front view (points are x,y)
  front(c,pts,d,x,y,z,r){return this.put(new T.ExtrudeGeometry(new T.Shape(pts.map(p=>new T.Vector2(...p))),{depth:d,bevelEnabled:false}),c,[x,y,z],r)}
  pic(k,w,h,x,y,z,r=[0,0,0]){this.art.push({k,w,h,p:[x,y,z],r});return this}
  screen(w,h,x,y,z,rx=0){const n=[0,-Math.sin(rx),Math.cos(rx)];this.box('glass',w+.1,h+.1,.06,x,y-n[1]*.036,z-n[2]*.036,[rx,0,0]);
    return this.pic('screen',w,h,x,y,z,[rx,0,0])}
  // lit name board. Some machines have a marquee: bulbs chasing round it
  sign(w,h,x,y,z,r=[0,0,0]){const c=MARQUEE[this.g.slug];if(c&&!this.art.some(a=>a.k==='name')){const s=this.lit,e=new T.Euler(...r),W=w-.012,H=h-.012,nx=Math.round(W/.066),ny=Math.max(2,Math.round(H/.066)),at=[];this.lit=this.bulbs;
      for(let i=0;i<nx;i++)at.push([-W/2+W*i/nx,H/2]);for(let i=0;i<ny;i++)at.push([W/2,H/2-H*i/ny]);for(let i=0;i<nx;i++)at.push([W/2-W*i/nx,-H/2]);for(let i=0;i<ny;i++)at.push([-W/2,-H/2+H*i/ny]);
      at.forEach(([a,b],i)=>{const p=new T.Vector3(a,b,.008).applyEuler(e);this.put(new T.SphereGeometry(.0135,8,6),glow(c[i%c.length],1.9),[x+p.x,y+p.y,z+p.z]);this.lit.at(-1).attributes.bl.array.fill(10+i%3)});this.lit=s}
    return this.pic('name',w,h,x,y,z,r)}
  sides(w,h,x,y,z){return this.pic('side',w,h,x,y,z,[0,Q,0]).pic('side',w,h,-x,y,z,[0,-Q,0])}
  stick(x,y,z,c='red'){return this.cyl('metal',.013,.15,x,y+.07,z).ball(c,.042,x,y+.17,z).cyl('trim',.045,.012,x,y+.005,z)}
  buttons(n,x,y,z,gap=.11,cs=[0xffd23f,0x3fd0ff,0xff4fa0,0x6fe35a]){for(let i=0;i<n;i++)this.cyl('trim',.042,.02,x+i*gap,y-.006,z).cyl(glow(cs[i%cs.length],1.05),.032,.034,x+i*gap,y,z);return this}
  // working pieces: a start button, a big push button, a trackball, and tools that follow your hand over the glass
  go(x,y,z,r=.036,c=0xffffff){return this.part('start',[x,y,z],k=>k.cyl('trim',r*1.4,.02,x,y-.006,z).cyl(glow(c,1.3),r,.032,x,y,z))}
  push(n,c,x,y,z,r=.036){return this.part(n,[x,y,z],k=>k.cyl('trim',r*1.32,.02,x,y-.006,z).cyl(glow(c,1.05),r,.034,x,y,z))}
  joy(x,y,z,c='red'){return this.part('stick',[x,y,z],k=>k.stick(x,y,z,c))}
  orb(c,x,y,z,r=.055){return this.cyl('trim',r*1.35,.02,x,y,z).part('ball',[x,y,z],k=>k.ball(c,r,x,y,z).ring('metal',r*.7,x,y+r*.55,z,[Q,0,0],.06))}
  tool(p,fn){return this.part('tool',p,fn)}
  wheel(r,x,y,z,t=-.45){return this.part('wheel',[x,y,z],k=>k.rim(r,x,y,z,t),{axis:[0,-Math.sin(t),Math.cos(t)]})}
  rim(r,x,y,z,t){const e=new T.Euler(t,0,0),at=(a,b)=>new T.Vector3(a,b,0).applyEuler(e);this.ring('tyre',r,x,y,z,[t,0,0],.13);for(const a of[0,PI,-Q]){const p=at(Math.cos(a)*r*.48,Math.sin(a)*r*.48);this.box('metal',r*.95,.032,.016,x+p.x,y+p.y,z+p.z,[t,0,a])}
    return this.cyl('acc',r*.24,.04,x,y,z+.01,[Q+t,0,0])}
  seat(x,y,z,c='seat'){return this.part('seat',[x,y,z],k=>k.box(c,.62,.16,.58,x,y,z).box(c,.62,.76,.15,x,y+.41,z+.33,[.15,0,0]).box(c,.34,.2,.13,x,y+.88,z+.41,[.15,0,0]).box('acc',.1,.7,.012,x,y+.42,z+.25,[.15,0,0]))}
  wheels(xs,zs,r=.3,w=.17,hub='metal'){for(const x of xs)for(const z of zs)this.cyl('tyre',r,w,x,r,z,[0,0,Q]).cyl(hub,r*.56,w+.02,x,r,z,[0,0,Q]).cyl('trim',r*.16,w+.035,x,r,z,[0,0,Q]);return this}
}
// Machines with a light-up marquee, and the colours of its bulbs
const WARM=[0xffd27a],MARQUEE={freohunt:[0x5cf2b0,0xffffff],outbackrun:WARM,handbrakehero:WARM,tiltrally:[0xff7a3a,0xfff0d0],baublesmash:[0xff4a5a,0x5dff8a,0xffd34d],pumpkinsmash:[0xff8a2a,0xb06bff],jingleflip:WARM,kestrelstrike:[0x20f0e0,0xff4fc0],bubblebauble:[0x59c8ff,0xff6fb0,0xffd34d],typerush:[0xffffff],breakdancehero:[0x22d8ff,0xff2fb0],crossfaderhero:[0x31c5ff,0xff9a2e],sugarbrickroad:[0xff8fd0,0xffe14a,0x59d8ff],santaputt:[0xff4a4a,0xffffff],tablahero:WARM,striketris:[0xffcf33],shaperush:[0xff2fa0,0x3ff3ff],ranairwing:WARM};
const UP=[[-.38,0],[.42,0],[.42,.86],[.5,.92],[.5,.99],[.2,1.12],[.08,1.62],[.3,1.72],[.3,1.98],[-.38,1.98]];
// w: how wide it stands; scr: the size of its screen; e: extra height, for a tall screen
function up(k,bits,{w=.8,scr=k.rig===2?[.43,.58]:[.64,.48],e=0}={}){const a=glow(k.g.acc,1.7),h=w/2,n=w-.04,U=e?UP.map(([z,y])=>y>1.2?[z===.08?z-.24*e:z,y+e]:[z,y]):UP;
  k.side('body',U,.05,h).side('body',U,.05,-h).box('trim',n,.86,.66,0,.45,.02).box('trim',n,1.9+e,.1,0,.98+e/2,-.32).box('acc',n-.01,.05,.36,0,1,.33,[.2,0,0]).box('trim',n,.26,.55,0,1.85+e,0)
   .box('trim',n,.62+e,.04,0,1.36+e/2,.085-.12*e,[-.23,0,0]).screen(...scr,0,1.37+e/2,.128-.12*e,-.23).sign(n-.01,.24,0,1.855+e,.281).sides(.6,.74,h+.038,.55,.02)
   .box(0x2a2630,.34,.32,.02,0,.42,.36);
  for(const x of[-.07,.07])k.box(glow(0xff5a2a,1.4),.05,.07,.02,x,.47,.372).box('metal',.05,.012,.012,x,.36,.372);
  for(const x of[-h-.036,h+.036])k.tube(a,[x,.92,.505],[x,.03,.43],.008).tube(a,[x,1.72+e,.305],[x,1.98+e,.305],.008);
  k.tube(a,[-h+.03,1.725+e,.29],[h-.03,1.725+e,.29],.009);
  bits(k);return{view:[0,1.58,1.0],look:[0,1.32+e/2,.1],size:[w+.1,1],stand:1.15}}
const one=(c)=>k=>k.rig?k.part('jump',[-.06,1.045,.36],k=>k.cyl('trim',.092,.026,-.06,1.03,.36).cyl(glow(k.g.acc,1.1),.074,.05,-.06,1.05,.36)).go(.24,1.045,.36):k.stick(-.2,1.01,.36,c).buttons(1,.14,1.045,.34);
// Racing car: a sit-in moving cabinet in the manner of the 1986 deluxe ones. A hooded screen leans over a dashboard, the back
// half is a car's tail with fat tyres and four pipes, and it all rolls on a flat base with a coin tower beside it.
const HOOD=[[-.2,2.3],[-.25,2.02],[-.5,1.12],[-.58,.94],[-.42,.32],[-.86,.32],[-1.28,.98],[-1.27,1.26],[-.76,2.36]];
function racer(k,o={}){
  const a=glow(k.g.acc,1.7),X=.7,R=o.rim||'silver',c1=o.stripe||'white';
  for(const s of[-1,1]){k.side('body',HOOD,.06,s*X).side('trim',HOOD.map(([z,y])=>[z-.004,y-.004]),.012,s*(X-.045));const f=s*(X+.036);
    // stripes: bars up the front edge, a line down the back one and another on the foot
    for(let i=0;i<7;i++){const y=1.53+i*.095,z=-.25-(2.02-y)*.278-.03,l=.36-i*.036;k.box('trim',.01,.034,l,f,y,z-l/2)}
    k.side(c1,[[-1.235,1.28],[-.735,2.345],[-.68,2.345],[-1.18,1.28]],.008,f).side(c1,[[-1.2,.99],[-.8,.36],[-.74,.36],[-1.12,.99]],.008,f).side('trim',[[-1.1,.99],[-.72,.36],[-.64,.36],[-1.0,.99]],.008,f);
    k.tube(a,[s*X,2.0,-.225],[s*X,1.14,-.465],.011)}
  k.sides(.6,.36,X+.044,1.24,-.86);
  // the hood, the screen in it and the black box behind
  k.box('trim',1.36,.05,.46,0,2.32,-.5,[.1,0,0]).box('body',1.46,.3,.07,0,2.175,-.235,[-.12,0,0]).sign(1.3,.265,0,2.175,-.196,[-.12,0,0])
   .side('trim',[[-.8,2.3],[-1.02,2.16],[-1.36,1.86],[-1.42,1.2],[-1.2,.92],[-.86,.92],[-.86,2.3]],1.24,0).box('trim',1.36,1.1,.08,0,1.56,-.87).screen(1.24,.8,0,1.5,-.81);
  // dashboard
  k.box('trim',1.36,.3,.32,0,.98,-.52).box('trim',1.36,.24,.08,0,1.05,-.34,[-.4,0,0]).box('trim',1.36,.62,.06,0,.62,-.62).cyl('trim',.04,.34,0,1.0,-.24,[1.15,0,0]);
  const face=(k,c,r,h,x,u,d)=>k.cyl(c,r,h,x,1.05+u*Math.cos(.4)+d*Math.sin(.4),-.34-u*Math.sin(.4)+d*Math.cos(.4),[Q-.4,0,0]);
  const N=o.dial||0xff8a2a;for(const[x,r,t]of[[-.35,.082,.9],[.35,.082,-.6],[-.14,.055,.4],[.14,.055,2.2]]){face(k,'metal',r+.01,.02,x,0,.036);face(k,'trim',r,.024,x,0,.036);
    if(!k.low)for(let i=0;i<9;i++){const q=-.6+i*.545;face(k,glow(i>6?0xff3020:N,1.2),.006,.027,x+Math.cos(PI-q)*r*.8,Math.sin(PI-q)*r*.8,.036)}
    k.tube(glow(0xff4030,1.5),[x,1.05+.052*Math.sin(.4),-.34+.052*Math.cos(.4)],[x+Math.cos(t)*r*.7,1.05+Math.sin(t)*r*.7*Math.cos(.4)+.052*Math.sin(.4),-.34-Math.sin(t)*r*.7*Math.sin(.4)+.052*Math.cos(.4)],.004)}
  k.part('start',[-.53,1.07,-.29],k=>{face(k,'trim',.05,.03,-.53,0,.045);face(k,glow(0xffd23f,1.5),.037,.04,-.53,0,.055)}).wheel(.19,0,.98,-.1);
  // floor, sills and the seat
  k.box('trim',1.16,.08,2.0,0,.33,.1).box(0x3c4049,.8,.02,.95,0,.378,-.12);if(!k.low)for(let i=0;i<4;i++)k.box('metal',.7,.006,.012,0,.391,-.45+i*.2);
  for(const s of[-1,1])k.side('body',[[-.78,.3],[-.78,.35],[-.22,.37],[.02,.62],[.36,.66],[.62,.8],[1.0,.8],[1.0,.32]],.24,s*.47);
  k.part('seat',[0,.5,.4],k=>k.box('cream',.5,.14,.56,0,.5,.36).box('trim',.52,.62,.14,0,.83,.68,[.24,0,0]).box('body',.4,.62,.12,0,.85,.77,[.24,0,0]).box('trim',.3,.16,.1,0,1.17,.82,[.24,0,0]).box('body',.62,.23,.19,0,1.3,.83,[.12,0,0]).box('trim',.4,.11,.02,0,1.31,.922,[.12,0,0]).box('acc',.34,.05,.024,0,1.31,.923,[.12,0,0]).cyl('trim',.15,.04,0,.99,.862,[Q+.24,0,0]).cyl('metal',.115,.045,0,.99,.864,[Q+.24,0,0]).cyl('trim',.105,.05,0,.99,.866,[Q+.24,0,0]));
  // the tail
  k.side('body',[[.62,.7],[.74,.9],[1.2,.97],[1.29,.93],[1.25,.7]],1.46,0).box('body',.66,.36,.5,0,.52,.98).box('trim',.78,.2,.03,0,.83,1.275,[-.16,0,0]).sign(.72,.147,0,.83,1.294,[-.16,0,0]);
  for(const s of[-1,1]){k.box('trim',.3,.18,.03,s*.56,.83,1.272,[-.16,0,0]).box(glow(0xffa020,1.7),.26,.045,.02,s*.56,.782,1.295,[-.16,0,0]);
    for(const x of[.095,.235])k.cyl('silver',.062,.24,s*x,.6,1.22,[Q,0,0]).cyl('trim',.046,.244,s*x,.6,1.222,[Q,0,0]);
    // fat tyres on spoked rims
    k.cyl('tyre',.34,.34,s*.61,.63,.88,[0,0,Q]).cyl('trim',.245,.35,s*.61,.63,.88,[0,0,Q]).ring(R,.225,s*.785,.63,.88,[0,Q,0],.13).cyl(R,.065,.37,s*.61,.63,.88,[0,0,Q]).cyl('acc',.03,.38,s*.61,.63,.88,[0,0,Q]);
    for(let i=0;i<5;i++){const q=i*PI*.4+.3;k.box(R,.02,.2,.055,s*.786,.63+Math.cos(q)*.13,.88+Math.sin(q)*.13,[q,0,0])}}
  // brake lights: the big pair on the tail, and a small pair on the dashboard where the driver can see them
  k.part('tail',[0,.9,0],k=>{for(const s of[-1,1])k.box(glow(0xff0606,1.5),.26,.085,.022,s*.56,.855,1.285,[-.16,0,0]).box(glow(0xff0606,1.5),.13,.035,.03,s*.58,1.148,-.46)});
  k.box('silver',.68,.1,.04,0,.6,1.24);
  // pedals. Handbrake Hero has a lever on the right sill in place of the brake pedal
  if(!o.hand)k.part('brake',[.24,.66,-.36],k=>k.box('metal',.02,.2,.02,.24,.58,-.33,[-.3,0,0]).box('metal',.13,.1,.025,.24,.48,-.27,[-.6,0,0]).box('red',.1,.02,.027,.24,.48,-.268,[-.6,0,0]));
  k.part('gas',[.42,.66,-.36],k=>k.box('metal',.02,.2,.02,.42,.58,-.33,[-.3,0,0]).box('metal',.1,.17,.025,.42,.48,-.27,[-.6,0,0]).box(0x35d06a,.07,.02,.027,.42,.48,-.268,[-.6,0,0]));
  if(o.hand)k.box('trim',.15,.05,.3,.42,.67,.2).part('shift',[.42,.7,.2],k=>k.cyl('metal',.014,.46,.42,.92,.2,[-.12,0,0]).put(new T.CylinderGeometry(.026,.022,.2,14),'red',[.42,1.12,.18],[-.12,0,0]));
  // what stays on the floor: a flat base, the roller bed and the coin tower
  const b=o.base||0x6d717d,t=o.tower||-1;k.base(k=>{k.box(b,1.66,.2,2.66,0,.13,-.04).box('trim',1.6,.04,2.6,0,.02,-.04).box('trim',.8,.1,1.5,0,.25,.1).box('trim',.02,.03,1.0,t*.832,.17,.3);
    for(const s of[-1,1])for(let i=0;i<5;i++)k.box('trim',.2,.012,.01,s*.6,.09+i*.024,1.292);k.box('red',.3,.09,.01,.1,.14,1.292).box('white',.24,.012,.012,.1,.155,1.293).box('white',.24,.012,.012,.1,.125,1.293);
    for(const s of[-1,1])k.box(k.g.acc,.008,.025,2.4,s*.832,.2,-.04);
    const x=t*.94;k.box(b,.26,.82,.36,x,.44,-.32).box('trim',.2,.44,.012,x,.52,-.137).box(glow(0xff3b2e,1.6),.05,.05,.01,x-.04,.64,-.129).box(glow(0xffa020,1.6),.05,.05,.01,x+.04,.64,-.129).box('metal',.012,.05,.01,x-.04,.54,-.129).box('metal',.012,.05,.01,x+.04,.54,-.129).box('metal',.14,.08,.01,x,.4,-.129).box(k.g.acc,.2,.03,.014,x,.79,-.138)});
  o.more?.(k);
  return{lift:.28,view:[0,1.32,.5],look:[0,1.35,-.5],size:[1.95,2.75],stand:1.95,side:-1.1}}
// On a phone the arcade flight games have two panels in place of the stick and throttle between your knees: one for each thumb.
// Each leans towards you about its own spot (fit), so what is on it is laid out flat: x across, z down the panel, y out of it.
// These are the places for a phone held upright. machine.js slides the panels apart when it is held sideways (`phone` in DEF)
export const PANEL={L:[-.2,.9,-.02],R:[.2,.9,-.02],tilt:.85};
function thumbs(k,yoke){
  const on=(at,fn)=>{k.fit=new T.Matrix4().makeRotationX(PANEL.tilt).setPosition(...at);fn();k.fit=null},slab=(n,w,d)=>k.part(n,[0,0,0],k=>k.box('body',w,.06,d,0,-.035,0).box('trim',w-.02,.012,d-.02,0,0,0));
  on(PANEL.L,()=>{slab('podL',.3,.34);if(yoke)k.part('stick',[0,.02,0],k=>k.cyl('metal',.02,.13,0,.06,0).box('white',.2,.035,.045,0,.13,0).box('acc',.04,.04,.15,-.11,.13,-.035).box('acc',.04,.04,.15,.11,.13,-.035).box('acc',.07,.01,.03,0,.15,0));
    else k.part('stick',[0,.02,0],k=>k.cyl('metal',.014,.09,0,.04,0).cyl('acc',.07,.014,0,.006,0).ball('red',.052,0,.1,0))});
  on(PANEL.R,()=>{slab('podR',.3,.34);const X=yoke?0:.085,Z=yoke?0:-.085;
    k.part('slot',[0,0,0],k=>k.box('metal',yoke?.15:.05,.014,yoke?.26:.14,X,.003,Z)).part('throttle',[X,-.01,Z],k=>k.box('metal',yoke?.07:.022,.1,.02,X,.04,Z).box(yoke?'white':'red',yoke?.13:.1,.045,.05,X,.1,Z));
    if(!yoke)for(const[n,c,x,z]of[['red',0xff2a1a,-.07,.035],['yel',0xffc81a,.075,.085]])k.part(n,[x,.01,z],k=>k.cyl('metal',.064,.014,x,.008,z).cyl(glow(c,1.25),.053,.04,x,.02,z))});
  on([0,.94,-.3],()=>k.part('start',[0,.01,0],k=>k.cyl('trim',.055,.014,0,.006,0).cyl(glow(0xffd23f,1.5),.04,.034,0,.016,0)))}
// Jets you sit in: hull, wings, tail(s), stick and throttle. Each game passes its own extras.
function jet(k,o={}){
  k.ball('body',.6,0,.62,-.95,[1,.7,o.long?2:1.5]).box('body',1.16,.3,1.8,0,.5,.2).box('body',.08,.42,1.7,.6,.78,.2).box('body',.08,.42,1.7,-.6,.78,.2).box('body',1.2,.5,.1,0,.7,1.08).cyl('trim',.3,.36,0,.18,.1).box('trim',1.2,.06,1.3,0,.05,.1)
   .seat(0,.7,.46);
  const w=o.wing||.95,sw=o.sweep??-.22,D=o.chord||.62;
  for(const s of[-1,1]){
    k.box('body',w,.07,D,s*(.55+w/2),.62,.15,[0,s*sw,0]).box('acc',.16,.075,D+.01,s*(.55+w-.12),.622,.15+Math.sin(-sw)*(w/2-.12),[0,s*sw,0]).box('body',.52,.05,.28,s*.42,.8,1.22,[0,s*sw,0]);
    const xt=.55+w,zt=.15+Math.sin(-sw)*w/2;k.ball(glow(s<0?0xff3030:0x30ff70,2),.026,s*xt,.63,zt-.12)}
  k.sides(.8,.3,.645,.77,.3);
  const fin=[[.75,.8],[1.3,.8],[1.36,1.65],[1.1,1.65]];
  for(const x of o.one?[0]:[-.52,.52])k.side(o.one&&!o.long?'acc':'body',fin,.07,x).side('acc',[[1.08,1.42],[1.36,1.42],[1.375,1.66],[1.09,1.66]],.074,x);
  const ph=k.phone&&o.simple;if(ph)thumbs(k,o.yoke);
  else if(o.yoke)k.part('stick',[0,1.0,.06],k=>k.cyl('trim',.02,.2,0,.9,.06).box('trim',.34,.04,.04,0,1.0,.06).box('trim',.04,.15,.04,-.16,1.05,.06).box('trim',.04,.15,.04,.16,1.05,.06));
  else k.part('stick',[0,.76,.12],k=>k.cyl('trim',.022,.2,0,.84,.12).box('trim',.05,.13,.055,0,.99,.12,[.15,0,0]).ball('red',.016,0,1.06,.13));
  const levers=o.yoke?[-.52,-.48,-.44,-.4]:[-.46];if(!ph)k.box('trim',.18,.1,.3,-.46,.95,.16).part('throttle',[-.46,.96,.16],k=>{for(const x of levers)k.box('metal',.02,.2,.03,x,1.06,.16,k.rig?[0,0,0]:[.4,0,0]).box(o.yoke?'white':'red',o.yoke?.032:.11,.045,.05,x,1.16,k.rig?.16:.2)});
  if(k.rig){if(!o.few)for(const[n,s]of[['rudl',-1],['rudr',1]])k.part(n,[s*.27,.84,-.3],k=>k.box('metal',.02,.14,.02,s*.27,.78,-.28).box('trim',.15,.12,.03,s*.27,.72,-.25,[-.5,0,0]).box('metal',.12,.015,.032,s*.27,.73,-.248,[-.5,0,0]));if(!ph)k.box('trim',.2,.3,.3,.46,.77,-.2).part('start',[.455,.93,-.2],k=>k.cyl('trim',.05,.03,.455,.92,-.2).cyl(glow(0xffd23f,1.5),.038,.04,.455,.94,-.2));k.rams(.4,.55,1.3,1.6)}
  k.box('trim',1.12,.8,.2,0,1.42,-.5).screen(1.0,.67,0,1.42,-.375).box('acc',1.12,.27,.24,0,1.95,-.48).sign(1.08,.235,0,1.95,-.355).box('trim',.9,.16,.12,0,.98,-.4,[-.4,0,0]);
  const F=o.simple?0:o.few||5;for(let i=0;i<F;i++){const x=(i-(F-1)/2)*(o.few?.22:.16);k.part('p'+i,[x,1.0,-.335],k=>k.cyl(glow(k.rig?[0xff4a3a,0x4dffb0,0xffc04d,0x4dc8ff,0xffffff][i]:[0x4dffb0,0xffc04d][i%2],.8),.04,k.rig?.03:.014,x,1.0,-.335,[Q-.4,0,0]))}
  o.more?.(k);
  return{lift:.3,view:[0,1.45,.62],look:[0,1.38,-.5],size:[2.7,3],stand:2.05}}
// Aircraft: a sit-in motion cockpit in the manner of the 1987 deluxe cabinets. A round hull hangs over a wedge base on two
// slanted arms: big door openings, a smoked canopy, a lit name box, a jet's tail behind the seat and a coin tower beside it.
const HULL=(()=>{const c=new T.SplineCurve([[-.2,2.1],[-.62,1.98],[-1.02,1.72],[-1.25,1.45],[-1.32,1.12],[-1.2,.72],[-.86,.34],[-.4,.15],[.1,.11],[.55,.2],[.9,.46],[1.1,.84],[1.15,1.2],[1.06,1.56],[.82,1.86],[.42,2.07],[.05,2.13],[-.2,2.1]].map(p=>new T.Vector2(...p)));return c.getPoints(68).slice(0,-1).map(v=>[v.x,v.y])})();
const HC=[-.06,1.12],inset=(p,f)=>[HC[0]+(p[0]-HC[0])*f,HC[1]+(p[1]-HC[1])*f],DOOR=y=>-.47+(y-.3)*.28;
// what is behind the seat has to stay open enough to see the screen from the floor
const SKIN=(z,y)=>z<0&&y>1.5?'smoke':z<-1&&y>1.02?'trim':z>.35&&y>1.7?z<.72?'silver':null:z>.6&&y>1.16?null:'hull';
function plane(k,o={}){
  const C=o.hull||'body',S=o.arm||'silver',a=glow(k.g.acc,1.7),P=HULL,n=P.length,X=.62;
  // both flanks, each cut out for its door
  const flank=new T.Shape(P.map(p=>new T.Vector2(...p))),hole=P.map(p=>inset(p,.83)).filter(p=>p[0]>DOOR(p[1]));
  const at=P.map(p=>inset(p,.83)),i0=at.findIndex((p,i)=>p[0]>DOOR(p[1])&&at[(i+n-1)%n][0]<=DOOR(at[(i+n-1)%n][1])),ring=[...Array(n)].map((_,i)=>at[(i0+i)%n]).filter(p=>p[0]>DOOR(p[1]));void hole;
  flank.holes=[new T.Path(ring.map(p=>new T.Vector2(...p)).reverse())];
  const slab=(shape,c,x,d)=>{const g=new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false,curveSegments:1});g.rotateY(-Q);k.put(g,c,[x+d/2,0,0])};
  const poly=(pts,c,x,d)=>slab(new T.Shape(pts.map(p=>new T.Vector2(...p))),c,x,d);
  for(const s of[-1,1])slab(flank,C,s*X,.05);
  // the skin between them
  P.forEach((p,i)=>{const q=P[(i+1)%n],z=(p[0]+q[0])/2,y=(p[1]+q[1])/2,m=SKIN(z,y);if(!m)return;const dz=q[0]-p[0],dy=q[1]-p[1];k.put(new T.BoxGeometry(X*2+(m==='smoke'?-.02:.05),.04,Math.hypot(dz,dy)+.026),m==='hull'?C:m,[0,...[y,z]],[-Math.atan2(dy,dz),0,0])});
  // a band along a stretch of the hull's edge
  const band=(test,c,f0,f1,x,d,step=1)=>{for(let i=0;i<n;i+=step){const u=P[i],v=P[(i+step)%n];if(!test((u[0]+v[0])/2,(u[1]+v[1])/2,i/step))continue;const mid=[];for(let j=0;j<=step;j++)mid.push(P[(i+j)%n]);const col=typeof c==='function'?c(i/step):c;for(const s of[-1,1])poly([...mid.map(p=>inset(p,f0)),...mid.reverse().map(p=>inset(p,f1))],col,s*x,d)}};
  // the ribbed shoulder over the seat
  band((z,y)=>z>-.12&&y>1.5,S,1.035,.8,X+.035,.075);for(const s of[-1,1])for(let i=0;i<4;i++){const u=P.reduce((m,p,j)=>Math.abs(p[1]-(1.6+i*.075))<Math.abs(P[m][1]-(1.6+i*.075))&&p[0]>.3?j:m,P.findIndex(p=>p[0]>1)),q=inset(P[u],.99);k.box('trim',.13,.02,.17,s*(X+.02),q[1],q[0]-.05,[.25,0,0])}
  // rays on the tail ring, stripes on the nose
  const[r1,r2]=o.rays||['white','acc'];band((z,y)=>z>.3&&y<1.5,i=>i%2?r1:r2,.995,.835,X+.026,.008,2);
  band((z,y)=>z<-.2&&y<.98,o.keel||'acc',.995,.86,X+.026,.008);band((z,y)=>z<-.12&&y<.98,'white',.845,.8,X+.026,.008);band((z,y)=>z<-.12&&y>1.5,S,1.01,.93,X+.02,.03);
  k.sides(.74,.46,X+.031,1.24,-.8);
  for(const s of[-1,1]){k.box('white',.008,.02,.8,s*(X+.03),1.49,-.79).box('white',.008,.02,.8,s*(X+.03),.99,-.79);
    // the arms it swings on
    poly([[-1.12,.2],[-.66,.2],[.06,1.28],[-.12,1.42]],S,s*(X+.09),.1);k.cyl(S,.125,.13,s*(X+.09),1.35,-.03,[0,0,Q]).cyl('metal',.06,.145,s*(X+.09),1.35,-.03,[0,0,Q]).tube(S,[s*(X+.03),1.4,-.13],[s*(X+.03),2.0,.02],.03).box(0xffc61a,.012,.2,.05,s*(X+.056),1.72,-.05,[.27,0,0]).box('red',.106,.03,.1,s*(X+.09),.5,-.72)}
  // nose: name box, and a plan of the aircraft drawn on the canopy
  k.box('trim',1.2,.32,.06,0,1.27,-1.31).sign(1.08,.235,0,1.27,-1.345,[0,PI,0]).tube(a,[-.58,1.45,-1.33],[.58,1.45,-1.33],.008).tube(a,[-.58,1.09,-1.35],[.58,1.09,-1.35],.008);
  if(!k.low){const L=glow(0xa9d4ff,1.1),A=[-.34,2.115],B=[-1.17,1.6],t=(u,v)=>{const f=.5+v;return[u,B[1]+(A[1]-B[1])*f+.05*Math.sin(f*PI)+.012,B[0]+(A[0]-B[0])*f-.05*Math.sin(f*PI)*.6]},line=(p,q,r=.0028)=>k.tube(L,t(...p),t(...q),r);
    for(let i=0;i<=6;i++)line([-.48+i*.16,-.4],[-.48+i*.16,.4],.0014);for(let i=0;i<=5;i++)line([-.48,-.4+i*.16],[.48,-.4+i*.16],.0014);
    const J=o.plan||[[0,.36],[.045,.2],[.06,.04],[.34,-.14],[.34,-.2],[.08,-.17],[.07,-.27],[.17,-.34],[.17,-.38],[0,-.34]];for(const s of[-1,1])J.slice(1).forEach((q,i)=>line([J[i][0]*s,J[i][1]],[q[0]*s,q[1]],.0045))}
  // behind the seat: the name again, over two lit engines
  k.box('trim',1.14,.29,.05,0,.985,1.145,[.13,0,0]).sign(1.08,.235,0,.985,1.176,[.13,0,0]);
  for(const x of o.engines||[-.27,.27])k.cyl('trim',.17,.16,x,.6,1.06,[Q+.42,0,0]).cyl(S,.175,.05,x,.565,1.12,[Q+.42,0,0]).cyl(glow(o.flame||0xff7a24,1.9),.125,.17,x,.598,1.066,[Q+.42,0,0]).cyl(glow(0xfff0b8,1.9),.055,.176,x,.597,1.068,[Q+.42,0,0]);
  // inside
  k.box('trim',1.16,.05,1.5,0,.3,.12).box('trim',1.18,.75,.08,0,.62,-.56).seat(0,.7,.46).box('trim',.4,.35,.4,0,.46,.46);
  for(const s of[-1,1])k.box('trim',.17,.58,.62,s*.5,.6,-.2).box(S,.17,.02,.62,s*.5,.9,-.2).box('trim',.17,.26,.3,s*.5,.78,.2);
  const ph=k.phone&&o.simple;if(ph)thumbs(k,o.yoke);
  else if(o.yoke)k.part('stick',[0,1.0,.06],k=>k.cyl('trim',.02,.2,0,.9,.06).box('trim',.34,.04,.04,0,1.0,.06).box('trim',.04,.15,.04,-.16,1.05,.06).box('trim',.04,.15,.04,.16,1.05,.06)).cyl('trim',.05,.55,0,.58,.04);
  // a stick with a red and a yellow button on its head (they are parts of their own, and move with it). The throttle is the only other control
  else if(o.simple){k.part('stick',[0,.76,.12],k=>k.cyl('metal',.026,.2,0,.84,.12).cyl('acc',.08,.03,0,.93,.12).box('trim',.075,.19,.08,0,1.04,.125,[.12,0,0]).box('trim',.2,.06,.1,0,1.15,.137,[.5,0,0])).cyl('trim',.09,.46,0,.52,.12,[0,0,0],.06);for(const[n,c,x]of[['red',0xff2a1a,-.05],['yel',0xffc81a,.05]])k.part(n,[x,1.18,.155],k=>k.cyl('metal',.043,.012,x,1.176,.152,[.5,0,0]).cyl(glow(c,1.25),.035,.034,x,1.186,.158,[.5,0,0]))}
  else k.part('stick',[0,.76,.12],k=>k.cyl('metal',.024,.2,0,.84,.12).cyl('acc',.075,.03,0,.93,.12).box('trim',.066,.19,.075,0,1.04,.125,[.12,0,0]).box('trim',.1,.045,.085,0,1.14,.137,[.12,0,0]).cyl('red',.018,.02,-.024,1.168,.14).cyl(0xffd23f,.014,.018,.026,1.167,.13).box('red',.02,.045,.02,0,1.08,.088,[.12,0,0])).cyl('trim',.09,.46,0,.52,.12,[0,0,0],.06);
  const levers=o.yoke?[-.52,-.48,-.44,-.4]:[-.46];if(!ph)k.box('trim',.18,.1,.3,-.46,.95,.16).part('throttle',[-.46,.96,.16],k=>{for(const x of levers)k.box('metal',.02,.2,.03,x,1.06,.16,k.rig?[0,0,0]:[.4,0,0]).box(o.yoke?'white':'red',o.yoke?.032:.11,.045,.05,x,1.16,k.rig?.16:.2)});
  if(k.rig&&!o.simple)for(const[n,s]of[['rudl',-1],['rudr',1]])k.part(n,[s*.27,.84,-.3],k=>k.box('metal',.02,.14,.02,s*.27,.78,-.28).box('trim',.15,.12,.03,s*.27,.72,-.25,[-.5,0,0]).box('metal',.12,.015,.032,s*.27,.73,-.248,[-.5,0,0]));
  if(!ph)k.part('start',[.455,.93,-.2],k=>k.cyl('trim',.05,.03,.455,.92,-.2).cyl(glow(0xffd23f,1.5),.038,.04,.455,.94,-.2));
  k.box('trim',1.16,.82,.2,0,1.42,-.5).screen(1.0,.67,0,1.42,-.375).box('trim',1.12,.25,.12,0,1.9,-.42).sign(1.08,.235,0,1.9,-.355).box('trim',.9,.16,.12,0,.98,-.4,[-.4,0,0]);
  if(!o.simple)for(let i=0;i<5;i++)k.part('p'+i,[-.32+i*.16,1.0,-.335],k=>k.cyl(glow(k.rig?[0xff4a3a,0x4dffb0,0xffc04d,0x4dc8ff,0xffffff][i]:[0x4dffb0,0xffc04d][i%2],.8),.04,k.rig?.03:.014,-.32+i*.16,1.0,-.335,[Q-.4,0,0]));
  for(const s of[-1,1])k.tube(a,[s*.545,1.1,-.38],[s*.545,1.76,-.38],.009);
  // what stays on the floor
  const foot=o.base||'acc';k.base(k=>{const W=[[-1.42,.08],[1.2,.08],[1.2,.27],[-.86,.27],[-1.08,.56],[-1.2,.56],[-1.42,.27]];k.side(foot,W,1.4,0).box('trim',1.2,.12,1.7,0,.33,.12).tube('white',[-.55,.425,-1.318],[.55,.425,-1.318],.012);
    for(const x of[-.6,.6])for(const z of[-1.2,1.02])k.cyl('tyre',.045,.08,x,.045,z,[0,0,Q]);for(const s of[-1,1])k.box('white',.006,.025,2.1,s*.716,.2,.05);
    // coin tower
    k.box(foot,.24,.92,.36,-.9,.48,.0).box('trim',.18,.42,.012,-.9,.62,.182).box(glow(0xff3b2e,1.6),.05,.05,.01,-.93,.74,.19).box(glow(0xff3b2e,1.6),.05,.05,.01,-.87,.74,.19).box('metal',.012,.05,.01,-.93,.64,.19).box('metal',.012,.05,.01,-.87,.64,.19).box('metal',.13,.09,.01,-.9,.5,.19)});
  o.more?.(k);
  return{lift:.3,view:[0,1.45,.62],look:[0,1.36,-.35],size:[1.95,2.75],stand:2.1,side:-1.25}}
// A giant open mouth: glossy lips and teeth around the screen, and a rainbow road of a tongue that rolls out to the floor
function mouth(k){
  const A=.98,B=1.0,cy=1.65,n=k.low?44:84,m=k.low?8:14,F=.3;
  const at=t=>{const s=Math.sin(t),x=A*Math.cos(t);return[x,cy+B*Math.sign(s)*Math.abs(s)**1.2-(s>0?.12*Math.exp(-((x/.2)**2)):0)]},fat=t=>.05+.145*Math.abs(Math.sin(t))**.7;
  const T0=[...Array(n)].map((_,i)=>(i+.5)/n*PI*2),P=T0.map(at),N=P.map((_,i)=>{const a=P[(i+n-1)%n],b=P[(i+1)%n],x=b[1]-a[1],y=a[0]-b[0],l=Math.hypot(x,y);return[x/l,y/l]}),off=d=>P.map((p,i)=>[p[0]+N[i][0]*d,p[1]+N[i][1]*d]);
  const mesh=(rows,cols,at,wrap,wc=wrap)=>{const v=[],q=[];for(let i=0;i<rows;i++)for(let j=0;j<cols;j++)v.push(...at(i,j));for(let i=0;i<rows-(wrap?0:1);i++)for(let j=0;j<cols-(wc?0:1);j++){const a=i*cols+j,b=i*cols+(j+1)%cols,c=(i+1)%rows*cols+j,d=(i+1)%rows*cols+(j+1)%cols;q.push(a,b,c,b,d,c)}const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(q);g.computeVertexNormals();return g};
  // lips
  k.put(mesh(n,m,(i,j)=>{const a=j/m*PI*2,r=fat(T0[i]);return[P[i][0]+N[i][0]*Math.cos(a)*r,P[i][1]+N[i][1]*Math.cos(a)*r,F+Math.sin(a)*r*1.1]},1),'lip');
  for(const[x,y,z,w,r]of[[-.37,2.62,F+.17,.12,-.14],[-.56,2.48,F+.15,.045,-.36],[.35,.74,F+.17,.11,.14]])k.ball('white',.1,x,y,z,[w*10,.22,.22].map((s,q)=>q?s:w*8));
  // the head behind them, hollow, and the back of the throat
  const ring=(a,b,c,z,d)=>{const s=new T.Shape(off(a).map(p=>new T.Vector2(...p)));s.holes=[new T.Path(off(b).map(p=>new T.Vector2(...p)))];k.put(new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}),c,[0,0,z])};
  const wall=(d,c,out)=>{const o=off(d);k.put(mesh(n,2,(i,j)=>[...o[i],(out?1-j:j)?F:-.62],1,0),c)};wall(.1,'body',1);wall(.0,0x8c1230,0);ring(.1,0,'body',-.62,.02);k.front('body',off(.1),.02,0,0,-.66);k.front(0x3a0616,off(.09),.03,0,0,-.64);
  // teeth, top and bottom, set in a curve
  for(let i=-5;i<=5;i++)for(const s of[1,-1]){const x=i*.134,t=s*Math.acos(x/A),[,y]=at(t),r=fat(t)*.6,h=fat(t)*.4+(s>0?.14:.12)*(1-Math.abs(i)*.06);k.box('tooth',.126,h,.09,x,y-s*(r+h/2),F-.05-x*x*.16,[0,x*.35,0])}
  // the set in the mouth: a CRT in its case, with a small camera under the glass
  k.box('trim',.88,1.4,.5,0,1.62,-.29).box(0x2a2630,.72,.12,.03,0,.99,-.035).screen(.69,1.15,0,1.66,-.02).cyl('metal',.03,.03,0,1.03,-.015,[Q,0,0]).cyl('glass',.022,.036,0,1.03,-.014,[Q,0,0]).cyl(0x3a5cff,.008,.04,0,1.03,-.0135,[Q,0,0]);
  // tongue: half width, height and distance from the wall along its length
  const C=new T.CatmullRomCurve3([[.36,.9,-.05],[.4,.945,.1],[.43,.955,.3],[.45,.935,.5],[.47,.83,.65],[.49,.64,.73],[.51,.4,.79],[.54,.18,.88],[.57,.06,1.03],[.59,.025,1.22],[.6,.018,1.5]].map(p=>new T.Vector3(...p))).getPoints(k.low?20:40),road=(u0,u1,c,q,dy=0,flip)=>{const g=mesh(C.length,q+1,(i,j)=>{const u=u0+(u1-u0)*(flip?j:q-j)/q,p=C[i];return[u*p.x,p.y+dy+.022*(1-u*u)*Math.min(1,p.y*6),p.z]});k.put(g,c)};
  [0xff3b4e,0xff9a2e,0xffe14a,0x4bd86a,0x3b9bff,0xa45bff].forEach((c,i)=>road(-.94+i*.3133,-.94+(i+1)*.3133,c,2));road(-1.06,1.06,'lip',6,-.012);road(-1.06,1.06,'lip',6,-.03,1);
  for(const s of[-1,1])for(let i=2;i<C.length;i++)k.tube('lip',[s*C[i-1].x*1.05,C[i-1].y-.012,C[i-1].z],[s*C[i].x*1.05,C[i].y-.012,C[i].z],.02);
  // sugar bricks on their way in
  for(const[x,z,r,c]of[[-.34,1.12,.3,0xffffff],[.1,1.26,-.4,0xff6fb0],[.38,1.05,.7,0xffd426],[-.12,1.0,1.1,0x58c2ae]])k.box(c,.15,.06,.08,x,.085,z,[0,r,0]).cyl(c,.02,.02,x+Math.cos(r)*.036,.123,z-Math.sin(r)*.036).cyl(c,.02,.02,x-Math.cos(r)*.036,.123,z+Math.sin(r)*.036);
  // controls on the flat of the tongue
  if(k.rig)k.cyl('trim',.075,.02,-.31,.965,.29).joy(-.31,.975,.29,0xffd426).push('chomp',0xff4fa0,-.07,.99,.3,.058).go(.12,.99,.3,.034)
    .part('cam',[.3,.985,.3],k=>k.cyl('trim',.056,.02,.3,.979,.3).cyl(glow(0x4bd8ff,1.1),.042,.034,.3,.985,.3).box('trim',.044,.006,.03,.3,1.003,.3).cyl('white',.009,.008,.3,1.004,.3));
  // stand and sign
  k.box('body',1.2,.56,.66,0,.28,-.2).box('trim',1.24,.06,.7,0,.03,-.2).sides(.56,.4,.606,.3,-.2).box('trim',.5,.3,.12,0,2.76,-.2)
   .box('acc',1.24,.52,.1,0,3.1,-.12).sign(1.14,.44,0,3.1,-.065);const g=glow(0xff8fd0,1.7);for(const s of[-1,1])k.tube(g,[s*.64,2.83,-.07],[s*.64,3.37,-.07],.012).tube(g,[-.64,3.1+s*.27,-.07],[.64,3.1+s*.27,-.07],.012);
  return{view:[0,1.65,1.5],look:[0,1.6,0],size:[2.3,2],stand:1.95}}
// Smash machines: a big sloping bed to hit, a hammer on a hook, and the screen behind. arcade/smash.js puts the things to hit on the bed
const BED={th:.6,w:.94,h:.8,p:[0,1.004,.31]},onBed=(u,v,n=0)=>[u,BED.p[1]+v*Math.sin(BED.th)+n*Math.cos(BED.th),BED.p[2]-v*Math.cos(BED.th)+n*Math.sin(BED.th)];
const GRAVES=[...Array(9)].map((_,i)=>[(i%3-1)*.3,(1-(i/3|0))*.255-.035]);
const smasher=tree=>k=>{
  const a=glow(k.g.acc,1.7),hole=glow(0x0a0610,1),r=[BED.th-Q,0,0],flat=[BED.th,0,0],P=[[-.5,0],[.7,0],[.7,.62],[.78,.68],[.78,.745],[.66,.745],[-.02,1.21],[-.06,1.26],[-.185,2.33],[.06,2.4],[.06,2.72],[-.5,2.72]],F=P.map(([z,y])=>[y>1.2&&z>-.3?z+.03:z>.6?z+.02:z,y>.7&&z>-.1?y+.045:y]);
  k.side('trim',P,.98,0).side('body',F,.05,.515).side('body',F,.05,-.515).screen(.6,1,0,1.795,-.107,-.117).sides(.66,.5,.556,.42,.08).pic('side',.86,.46,0,.36,.713);
  for(const s of[-1,1])k.tube(a,[s*.515,.8,.675],[s*.515,1.268,-.01],.011).tube(a,[s*.515,1.3,-.03],[s*.515,2.36,-.145],.009);
  // bulbs up both sides of the tall screen
  for(const s of[-1,1])for(let i=0;i<9;i++)k.ball(glow(tree?[0xff3b4e,0xffd34d,0x46b8ff,0x3fd86a][i%4]:[0xff7a14,0xa86bff][i%2],1.5),.024,s*.385,1.36+i*.108,-.058-i*.0127);
  k.tube(a,[-.47,.665,.79],[.47,.665,.79],.009).box('acc',1.02,.035,.12,0,.752,.722).go(.4,.782,.722,.034,0xffffff);
  k.box(tree?0x0b1a3c:0x1c1226,.98,.03,.84,...onBed(0,0,-.012),flat);
  if(tree){const g=[0x0a4a22,0x0d5a2a,0x116a33];
    // the same tree the game grows its baubles on: tip at the top, 1.2 times as tall as wide
    k.box('wood',.1,.02,.07,...onBed(0,-.385,.006),flat);[[-.4,.05,.46],[-.17,.22,.345],[.05,.4,.225]].forEach(([y0,y1,w],i)=>{const n=7,p=[];for(let j=0;j<=n;j++){const x=-w+2*w*j/n;p.push([x,y0+(j%2?.028:0)])}p.push([.02+.0*i,y1],[-.02,y1]);k.front(g[i],p,.012+i*.008,...onBed(0,0,.002),r)});
    k.front(glow(0xffd24a,1.7),[...Array(10)].map((_,i)=>{const q=i%2?.018:.042,b=Q+i*PI/5;return[Math.cos(b)*q,Math.sin(b)*q]}),.012,...onBed(0,.375,.03),r);
    for(let i=0;i<16;i++){const y=-.33+(i%8)*.09,w=(.4-y)*.52,x=(i<8?-1:1)*w*.93;k.ball(glow([0xff3b4e,0xffd34d,0x46b8ff,0xff5fc0][i%4],1.6),.009,...onBed(x,y-.03,.02))}
    for(let i=0;i<22;i++){const x=((i*.377)%1-.5)*.9,y=((i*.619)%1-.5)*.74;if(Math.abs(x)>(.4-y)*.6)k.ball('white',.007+i%3*.003,...onBed(x,y,.004),[1,.6,1])}
    k.part('show',[0,1,0],k=>[[0,.17],[-.13,.02],[.12,.0],[-.24,-.2],[-.02,-.17],[.21,-.22]].forEach(([x,y],i)=>k.ball([0xe0263c,0xffc23d,0x3b7bff,0x9a4dff,0xff4fa0,0x2fc46a][i],.066,...onBed(x,y,.05)).cyl('metal',.016,.02,...onBed(x,y+.07,.05),flat)))}
  else for(const[i,[x,y]]of GRAVES.entries()){k.cyl(0x33231a,.118,.012,...onBed(x,y,.006),flat).cyl(hole,.098,.016,...onBed(x,y,.006),flat);
    // a headstone behind each grave
    const s=onBed(x,y+.125,.02);k.box(0x5c586e,.13,.085,.03,s[0],s[1],s[2],[-.12,0,0]);if(i%3!==1)k.cyl(0x5c586e,.065,.03,s[0],s[1]+.04,s[2]-.005,[Q-.12,0,0]);else k.box(0x5c586e,.035,.13,.03,s[0],s[1]+.05,s[2]-.006,[-.12,0,0]);
  }
  if(!tree)k.part('show',[0,1,0],k=>{for(const i of[0,2,4,6,8]){const q=onBed(...GRAVES[i],.05);k.ball(0xff7a14,.086,...q,[1.08,.82,1.08]).cyl(0x3f7a2a,.013,.045,q[0],q[1]+.08,q[2]);for(const s of[-1,1])k.ball(glow(0xffd34d,1.5),.015,q[0]+s*.032,q[1]+.02,q[2]+.082)}});
  // the hammer, on its hook
  k.box('metal',.1,.03,.05,.59,.98,.3).part('tool',[.63,1.06,.3],k=>k.cyl('wood',.017,.42,.63,.86,.3).cyl(tree?'red':0x8a5a2e,.062,.15,.63,1.06,.3,[Q,0,0]).cyl(tree?'white':0x3a2a1c,.065,.022,.63,1.06,.365,[Q,0,0]).cyl(tree?'white':0x3a2a1c,.065,.022,.63,1.06,.235,[Q,0,0]).cyl('trim',.021,.13,.63,.72,.3));
  k.box('acc',1.08,.32,.06,0,2.56,.065).sign(1.0,.27,0,2.56,.098);
  if(tree){for(const[r,h,y]of[[.46,.4,2.9],[.37,.36,3.13],[.26,.32,3.34]])k.cyl(0x1c7a40,r,h,0,y,-.2,[0,0,0],r*.35);
    for(let i=0;i<14;i++){const b=i*2.4,y=2.78+i*.048,r=.44-i*.025;k.ball(glow([0xff3b4e,0xffd34d,0x46b8ff,0xff5fc0][i%4],1.7),.026,Math.cos(b)*r,y,-.2+Math.sin(b)*r)}
    k.front(glow(0xffd24a,1.9),[...Array(10)].map((_,i)=>{const r=i%2?.045:.105,b=Q+i*PI/5;return[Math.cos(b)*r,Math.sin(b)*r]}),.03,0,3.55,-.215)}
  else{k.ball(0xff7a14,.24,0,2.88,-.2,[1.15,.85,1]).cyl(0x3f7a2a,.035,.12,0,3.11,-.2);for(const s of[-1,1])k.front(glow(0xffd34d,1.8),[[-.05,0],[.05,0],[0,.08]],.01,s*.09,2.89,.035);k.box(glow(0xffd34d,1.8),.22,.028,.01,0,2.8,.04)}
  return{view:[0,1.95,1.55],look:[0,1.45,.1],size:[1.25,1.35],stand:1.6,bed:{p:BED.p,rx:BED.th-Q,w:BED.w,h:BED.h,tree,at:GRAVES,r:.088}}};
const flat=(k,w,h,y)=>k.pic('screen',w,h,0,y,0,[-Q,0,0]);
const table=(k,rim)=>flat(k.cyl('body',.52,.07,0,.735,0).ring(rim,.51,0,.755,0,[Q,0,0],.035).cyl('trim',.1,.7,0,.36,0).cyl('trim',.36,.04,0,.02,0,[0,0,0],.3).box('glass',.72,.012,.55,0,.772,0),.62,.46,.781);
const stool=(k,x,z,c='acc')=>k.cyl(c,.19,.07,x,.5,z).ring('metal',.19,x,.47,z,[Q,0,0],.07).cyl('metal',.03,.48,x,.24,z).cyl('metal',.17,.03,x,.015,z,[0,0,0],.12);
const post=(k,h=1.75,z=-.45)=>k.cyl('metal',.028,h,0,h/2,z).cyl('trim',.16,.03,0,.015,z).box('trim',.96,.3,.07,0,h,z).sign(.9,.25,0,h,z+.037).tube(glow(k.g.acc,1.8),[-.48,h-.16,z+.03],[.48,h-.16,z+.03]);
const chair=(k,z,c='seat')=>k.box(c,.48,.08,.46,0,.47,z).box(c,.46,.5,.07,0,.84,z+.24).cyl('metal',.03,.44,0,.23,z).cyl('trim',.26,.04,0,.03,z,[0,0,0],.2);
function desk(k,wide,top,beige){
  k.box(top,wide,.05,.75,0,.74,0);for(const x of[-wide/2+.05,wide/2-.05])k.box('trim',.05,.72,.7,x,.36,0);
  k.box(beige,.56,.48,.4,0,1.06,-.13).box(beige,.3,.06,.28,0,.79,-.13).screen(.46,.345,0,1.075,.105).part('board',[0,.78,.26],k=>k.box(beige,.46,.03,.17,0,.78,.26).box('white',.42,.012,.13,0,.8,.26)).part('mouse',[.34,.785,.26],k=>k.box(beige,.07,.035,.11,.34,.785,.26)).part('start',[-.5,.98,.13],k=>k.cyl('trim',.028,.02,-.5,.98,.125,[Q,0,0]).cyl(glow(0x59ff6a,1.4),.02,.026,-.5,.98,.13,[Q,0,0]))
   .box(beige,.2,.46,.45,-.5,1,-.1).box('trim',.15,.02,.01,-.5,1.14,.13).box('trim',.15,.02,.01,-.5,1.08,.13).ball(glow(0x59ff6a,1.8),.01,-.44,.84,.13);return k}
const arrow=(k,c,x,y,z,a)=>k.front(c,[[0,.15],[.15,0],[.06,0],[.06,-.15],[-.06,-.15],[-.06,0],[-.15,0]],.012,x,y,z,[-Q,0,a]);
const speaker=(k,x,y,z,w,h)=>{k.box('trim',w,h,.34,x,y,z);const n=Math.max(2,Math.round(h/w));for(let i=0;i<n;i++){const yy=y-h/2+h*(i+.5)/n,r=Math.min(w,h/n)*.38;k.cyl(0x2c2733,r,.03,x,yy,z+.172,[Q,0,0]).cyl('metal',r*.35,.04,x,yy,z+.18,[Q,0,0]).ring(glow(k.g.acc,1.3),r,x,yy,z+.185,[0,0,0],.05)}return k};
const board=(k,w,y,z,d=.3)=>{const h=.31;return k.box('acc',w,h+.03,d,0,y,z).sign(w*.95,h*.88,0,y,z+d/2+.006)};
const TET=[[0x25d3ff,[[0,0],[0,1],[0,2],[0,3]]],[0xffd23f,[[0,0],[1,0],[0,1],[1,1]]],[0xff7a1a,[[0,0],[1,0],[2,0],[2,1]]],[0xb04dff,[[0,0],[1,0],[2,0],[1,1]]],[0x4be36a,[[0,0],[1,0],[1,1],[2,1]]],[0xff3850,[[0,1],[1,1],[1,0],[2,0]]]];
const B={
 bellhop:k=>up(k,k=>{one('acc')(k);k.cyl('trim',.1,.02,.24,2.41,-.05).ball(0xffc34d,.085,.24,2.42,-.05,[1,.8,1]).ball('metal',.016,.24,2.495,-.05)},{scr:[.56,.933],e:.42}),
 moonpaw:k=>up(k,k=>{one(0x151020)(k);k.ring(glow(0xfff0c0,1.6),.1,-.2,2.54,-.05,[0,0,0],.2);for(const s of[-1,1])k.front(0x151020,[[-.07,0],[.07,0],[s*.02,.14]],.05,.2+s*.1,2.4,-.05)},{scr:[.56,.933],e:.42}),
 sketchbound:k=>up(k,k=>{one('red')(k);k.cyl(0xf0b323,.035,.5,.1,2.45,-.02,[0,0,Q]).cyl(0xf4d9b0,.035,.09,-.195,2.45,-.02,[0,0,Q],.004).cyl('red',.036,.06,.37,2.45,-.02,[0,0,Q])},{scr:[.56,.933],e:.42}),
 tinselpatrol:k=>{const v=up(k,k.rig?k=>k.go(.05,1.045,.36).tool([.52,1.2,.36],k=>k.ball('red',.05,.52,1.2,.36,[1,1.25,.55]).ball('red',.022,.472,1.19,.36).cyl('white',.042,.045,.52,1.13,.36)):one('red')),x=.95;
  for(let r=0;r<8;r++)for(let i=0;i<4;i++){const o=r%2?.1:0,xx=x-.4+i*.2+o;if(xx>x+.36||r<4&&Math.abs(xx-x)<.24)continue;k.box([0x9b3b28,0x86301f,0xab4a31][(r*3+i)%3],.185,.12,.36,xx+.02,.07+r*.135,-.15)}
  k.box(0x6a2a1c,.78,1.08,.3,x,.54,-.2).box(0x0c0808,.5,.5,.03,x,.28,-.035).box('wood',.98,.08,.5,x,1.16,-.13);
  for(const[a,h]of[[-.12,.2],[0,.32],[.11,.22]])k.cyl(glow(0xff7a1a,1.9),.065,h,x+a,.12+h/2,-.0,[0,0,0],.004).cyl(glow(0xffd84d,2),.035,h*.6,x+a,.1+h*.3,.045,[0,0,0],.003);
  k.cyl('wood',.04,.44,x,.07,.02,[0,0,Q]).cyl(0x1c7a40,.2,.26,x+.2,1.35,-.13,[0,0,0],.05).cyl(0x1c7a40,.14,.24,x+.2,1.52,-.13,[0,0,0],.01).ball(glow(0xffd24a,1.9),.03,x+.2,1.66,-.13);
  for(const[a,c]of[[-.28,0xd81f2a],[-.02,0x2f8f4a]])k.box(c,.13,.24,.05,x+a,1.0,.13).box('white',.15,.06,.06,x+a,1.1,.13);
  return{...v,size:[2.7,1]}},
 bubblebauble:k=>up(k,k=>{k.cyl('red',.1,.05,-.18,1.04,.35).part('cannon',[-.18,1.05,.35],k=>k.cyl('white',.046,.09,-.18,1.1,.33,[-.5,0,0]).cyl('red',.048,.09,-.18,1.18,.286,[-.5,0,0]).cyl('white',.046,.07,-.18,1.25,.248,[-.5,0,0])).part('fire',[.12,1.045,.36],k=>k.buttons(1,k.rig?.12:.2,1.045,k.rig?.36:.34));if(k.rig)k.part('start',[.28,1.045,.36],k=>k.cyl('trim',.034,.02,.28,1.035,.36).cyl(glow(0xffffff,1.3),.025,.03,.28,1.042,.36));[0xe0263c,0x2fc46a,0xffc23d,0x3b7bff,0xe0263c].forEach((c,i)=>k.ball(c,.085,-.3+i*.15,2.06,.05).cyl('metal',.02,.03,-.3+i*.15,2.15,.05))}),
 typerush:k=>up(k,k=>{if(k.rig)k.go(.33,1.04,.36,.026);for(let i=0;i<4;i++)k.part('k'+i,[-.225+i*.15-(k.rig?.06:0),1.04,.35],k=>{const X=k.rig?-.285+i*.15:-.225+i*.15;k.box('trim',.13,.04,.14,X,1.03,.35,[.2,0,0]).box([0xb9a1ff,0xffffff,0x1a1a1a,0xff7a5a][i],.1,.05,.11,X,1.05,.35,[.2,0,0]).box(glow([0xb9a1ff,0xffffff,0x59d8ff,0xff7a5a][i],1.4),.1,.012,.012,X,1.045,.412,[.2,0,0])});for(let i=0;i<0;i++)k.box('trim',.13,.04,.14,-.225+i*.15,1.03,.35,[.2,0,0]).box([0xb9a1ff,0xffffff,0x1a1a1a,0xff7a5a][i],.1,.05,.11,-.225+i*.15,1.05,.35,[.2,0,0]);[0xb9a1ff,0xffffff,0xff7a5a].forEach((c,i)=>k.box(c,.2,.27,.025,-.2+i*.2,2.53,.02,[0,0,.18-i*.18]))},{scr:[.56,.933],e:.42}),
 striketris:GUN==='slide'?k=>up(k,k=>{
  // the gun stands on a carriage: rails across the panel for left and right, rails on the carriage for push and pull
  k.box('trim',.4,.045,.31,0,1.035,.335);for(const z of[.215,.455])k.cyl('metal',.008,.38,0,1.068,z,[0,0,Q]);for(const x of[-.19,.19])k.box('metal',.014,.03,.27,x,1.068,.335);
  const A=glow(0xffcf33,1.5),t=[[-.016,0],[.016,0],[0,.024]];for(const[x,z,r]of[[0,.198,0],[0,.472,PI],[-.168,.335,Q],[.168,.335,-Q]])k.front(A,t,.002,x,1.059,z,[-Q,0,r]);
  k.part('sled',[0,1.075,.335],k=>{k.box('metal',.13,.014,.27,0,1.082,.335);for(const x of[-.045,.045])k.box('trim',.014,.012,.25,x,1.094,.335)});
  k.part('gun',[0,1.1,.345],k=>k.box('metal',.11,.016,.08,0,1.106,.345).cyl('trim',.034,.05,0,1.125,.345).ball('metal',.036,0,1.14,.345).box('trim',.064,.07,.29,0,1.18,.365).box('metal',.026,.026,.09,0,1.184,.185).cyl('trim',.019,.035,0,1.184,.15,[Q,0,0]).box('trim',.05,.12,.05,0,1.105,.485,[.25,0,0]).box('metal',.02,.02,.07,0,1.222,.42).box(glow(0xffcf33,1.6),.016,.014,.16,0,1.218,.31).box(glow(0xff4a3a,1.6),.01,.012,.01,0,1.2,.16));
  if(k.rig)k.push('jump',0x31c5ff,.3,1.045,.36,.036).go(-.29,1.045,.38,.03);else k.buttons(1,.3,1.045,.36,.055,[0x31c5ff])}):k=>up(k,k=>{if(k.rig)k.joy(-.27,1.01,.36,'red').push('jump',0x31c5ff,.27,1.045,.36,.036).go(-.14,1.045,.4,.024);const gun=k=>k.cyl('trim',.05,.1,0,1.07,.36).box('trim',.07,.09,.42,0,1.17,.34,[.1,0,0]).box('metal',.03,.03,.24,0,1.19,.1,[.1,0,0]).box('trim',.06,.17,.07,0,1.08,.48).box(glow(0xffcf33,1.6),.02,.02,.2,0,1.225,.34,[.1,0,0]);k.part('gun',[0,1.07,.36],gun);
  TET.forEach(([c,q],i)=>{for(const[a,b]of q)k.box(glow(c,.95),.074,.074,.074,-.36+(i%3)*.28+a*.078-(i>2?.0:0),2.02+b*.078+(i>2?0:0),i>2?-.22:.08)})}),
 outbackrun:k=>racer(k,{base:0x5f636e,more(k){k.box(0xffd23f,.3,.3,.02,.5,2.52,-.4,[0,0,PI/4]).box('trim',.24,.24,.022,.5,2.52,-.399,[0,0,PI/4]).box(0xffd23f,.21,.21,.026,.5,2.52,-.398,[0,0,PI/4]).cyl('metal',.015,.2,.5,2.38,-.42)}}),
 handbrakehero:k=>racer(k,{hand:1,rim:'white',stripe:0xffd21f,base:0x2b3040,tower:1,more(k){k.box('trim',1.3,.05,.08,0,2.38,-.4);for(const x of[-.45,-.15,.15,.45])k.cyl('trim',.095,.08,x,2.46,-.4,[Q,0,0]).cyl(glow(0xfff0c0,1.5),.076,.086,x,2.46,-.397,[Q,0,0]);k.box('white',.16,.02,.5,-.22,.945,.98,[-.15,0,0]).box('white',.16,.02,.5,.22,.945,.98,[-.15,0,0])}}),
// a stand-up racer: a wheel, a brake button and a row of rally lamps
 tiltrally:k=>up(k,k=>{const W=0xfff3cf;k.part('tail',[0,1.1,.2],k=>{for(const s of[-1,1])k.box(glow(0xff0606,1.5),.05,.42,.02,s*.4,1.42,.098,[-.23,0,0])});
  // a chequered strip each side of the tall screen, over the brake lights
  for(const s of[-1,1])for(let i=0;i<10;i++)for(let j=0;j<2;j++){const y=1.665+i*.042;k.box((i+j)%2?'white':'trim',.042,.042,.008,s*(.379+j*.042),y,.05-(y-1.58)*.234,[-.23,0,0])}
  // the wheel stands off the front on its column, brake to the right of it
  k.cyl('trim',.045,.24,0,1.0,.47,[1.0,0,0]).box('trim',.22,.14,.14,0,.98,.42,[.3,0,0]).wheel(.165,0,1.05,.57,-.62)
   .push('brake',0xff2a20,.34,1.05,.36,.05).go(-.34,1.05,.36,.036);
  k.box('trim',.98,.05,.08,0,2.44,.1);for(const x of[-.36,-.12,.12,.36])k.cyl('trim',.095,.08,x,2.52,.1,[Q,0,0]).cyl(glow(W,1.7),.076,.086,x,2.52,.105,[Q,0,0]);
  for(const s of[-1,1])k.box('acc',.012,.1,.76,s*.538,.1,.02)},{w:1,scr:[.58,.967],e:.42}),
// a skate ramp to stand on, with a board you ride
 kickflipcity:k=>{const ramp=[[-1.1,0],[.55,0],[.55,.03],...[...Array(9)].map((_,i)=>{const a=i/8*Q;return[.45-Math.sin(a)*1.0,.03+(1-Math.cos(a))*.95]}),[-1.1,.98]];
  k.box(0xd9cdb8,2.3,.12,2.5,0,.06,.2).box('acc',2.34,.05,2.54,0,.03,.2);for(const s of[-1,1])k.side(0x7cc4d8,ramp.map(([z,y])=>[z,y+.12]),.32,s*.94).tube('metal',[s*.78,1.12,-.6],[s*1.1,1.12,-.6],.028);
  // the hand rails
  for(const s of[-1,1])k.tube('metal',[s*.62,.12,1.15],[s*.62,1.0,1.15],.024).tube('metal',[s*.62,1.0,1.15],[s*.62,1.0,-.1],.024).tube('metal',[s*.62,1.0,-.1],[s*.62,.12,-.1],.024).tube('acc',[s*.62,1.0,.95],[s*.62,1.0,.4],.034);
  k.box('body',1.5,2.5,.5,0,1.35,-.75).box('trim',1.02,1.62,.04,0,1.73,-.49).screen(.9,1.5,0,1.73,-.44);for(const s of[-1,1])[0xe8705a,0xffd23f,0x2fd6c3].forEach((c,i)=>k.box(c,.05,1.62,.012,s*(.56+i*.055),1.73,-.494));for(const s of[-1,1])k.tube(glow(k.g.acc,1.8),[s*.74,.2,-.49],[s*.74,2.58,-.49],.012);
  k.pic('side',1.1,.5,0,.56,-.492);board(k,1.5,2.76,-.75,.42);
  k.cyl('trim',.16,.05,0,.14,.42).cyl('metal',.05,.16,0,.2,.42);
  // each end curves up
  const kick=(k,s)=>{const P=[[.18,0]];for(let i=0;i<=14;i++){const a=i/14*PI;P.push([Math.cos(a)*.18,.08+Math.sin(a)*.16])}P.push([-.18,0]);const g=(c,h,y,q)=>{const m=new T.ExtrudeGeometry(new T.Shape(P.map(p=>new T.Vector2(p[0]*q,p[1]*q))),{depth:h,bevelEnabled:false});m.rotateX(-Q);if(s>0)m.rotateY(PI);m.rotateX(-s*.32);k.put(m,c,[0,y,.42+s*.405])};g('acc',.024,.323,1);g('trim',.008,.347,.96)};
  k.part('deck',[0,.27,.42],k=>{k.box('acc',.36,.024,.82,0,.335,.42).box('trim',.345,.012,.82,0,.352,.42);kick(k,-1);kick(k,1);
    for(const s of[-1,1]){k.box('metal',.1,.04,.09,0,.305,.42+s*.27).cyl('metal',.014,.34,0,.285,.42+s*.27,[0,0,Q]);for(const x of[-.155,.155])k.cyl('cream',.05,.055,x,.275,.42+s*.27,[0,0,Q])}
    k.box(glow(k.g.acc,1.3),.02,.004,.5,0,.36,.42)});
  for(const[n,s,c]of[['tail',1,0x2fd6c3],['nose',-1,0xffd23f]])k.part(n,[0,.4,.42+s*.52],k=>k.put(new T.CylinderGeometry(.1,.1,.012,24),glow(c,1.2),[0,.405,.42+s*.52],[-s*.32,0,0]).put(new T.TorusGeometry(.125,.008,8,28),glow(c,1.6),[0,.405,.42+s*.52],[Q-s*.32,0,0]));
  k.box('trim',1.36,.07,.12,0,.9,-.45);if(k.rig)k.part('start',[.46,.945,-.44],k=>k.cyl('trim',.066,.03,.46,.935,-.44,[.3,0,0]).cyl(glow(0xffffff,1.4),.05,.04,.46,.95,-.436,[.3,0,0]));
  // a board on the roof
  k.box('acc',.96,.03,.26,0,3.09,-.75,[0,0,.1]).box('trim',.94,.012,.25,0,3.11,-.75,[0,0,.1]);for(const s of[-1,1])k.cyl('acc',.13,.03,s*.48,3.09+s*.048,-.75,[0,0,.1]);for(const x of[-.3,.3])for(const z of[-.1,.1])k.cyl('cream',.055,.05,x,3.025+x*.1,-.75+z,[Q,0,0]);
  return{view:[0,1.75,1],look:[0,1.5,-.5],size:[2.4,2.6],stand:1.95}},
// an arched kiosk with a goblet drum on a stand in front
 tablahero:k=>{const G=0xd9a531,a=glow(k.g.acc,1.6),pk=glow(0xff2fa0,1.8),cy=glow(0x3ff3ff,1.8);
  k.box('body',1.0,2.1,.46,0,1.05,-.42).box('trim',.8,1.2,.03,0,1.42,-.182).screen(.72,1.08,0,1.42,-.14).box('trim',1.06,.1,.52,0,.05,-.42).box(G,1.04,.04,.5,0,.76,-.42).pic('side',.84,.44,0,.45,-.186);
  for(const s of[-1,1]){k.lathe(G,[[.0,0],[.075,0],[.075,.06],[.045,.1],[.05,.9],[.036,1.0],[.05,1.06],[.036,1.12],[.045,1.9],[.075,1.95],[.075,2.02],[0,2.02]],s*.52,.04,-.12).tube(s<0?pk:cy,[s*.44,.8,-.165],[s*.44,2.05,-.165],.009)}
  const arch=[[-.56,0],[.56,0],[.56,.12]];for(let i=0;i<=14;i++){const t=i/14*PI;arch.push([Math.cos(t)*.56,.12+Math.sin(t)*.3+Math.exp(-((t-Q)**2)*14)*.12])}
  k.front('body',arch,.4,0,2.06,-.6);for(let i=0;i<14;i++){const f=arch.slice(3);k.tube(a,[f[i][0]*.97,2.06+f[i][1]*.97,-.19],[f[i+1][0]*.97,2.06+f[i+1][1]*.97,-.19],.01)}
  k.sign(.92,.3,0,2.24,-.185);k.cyl(G,.012,.2,0,2.68,-.4).ball(G,.035,0,2.66,-.4).ring(G,.05,0,2.82,-.4,[0,0,0],.22);
  // the drum
  const t=.62,n=[0,Math.cos(t),Math.sin(t)],C=[0,.98,.5],at=(d,x=0,u=0)=>[x,C[1]+n[1]*d+u*n[2],C[2]+n[2]*d-u*n[1]],r=[t,0,0],R=.235;
  k.put(new T.LatheGeometry([[.13,-.66],[.15,-.64],[.12,-.5],[.075,-.4],[.08,-.34],[.16,-.2],[R-.012,-.1],[R,-.03],[R,0],[R-.02,.004]].map(p=>new T.Vector2(...p)),k.low?20:36),0x7a3fd0,C,r);
  k.put(new T.TorusGeometry(R,.014,8,40),G,at(0),[t+Q,0,0]).put(new T.TorusGeometry(R+.002,.008,8,40),G,at(-.05),[t+Q,0,0]).put(new T.TorusGeometry(.079,.012,8,28),G,at(-.37),[t+Q,0,0]).put(new T.TorusGeometry(.2,.006,8,36),cy,at(-.14),[t+Q,0,0]).put(new T.TorusGeometry(.142,.006,8,30),pk,at(-.58),[t+Q,0,0]);
  k.cyl(0xe9dcc0,R-.006,.008,...at(.002),r).put(new T.RingGeometry(.1,.104,36),0xc9b48c,at(.0072),[t-Q,0,0]);
  const arc=(k,c,a0,len,i,o,h)=>k.put(new T.RingGeometry(i,o,28,1,a0,len),c,at(h),[t-Q,0,0]);
  // a pale skin, with the three places to strike marked on it
  for(const[n,c,a0,x]of[['ka',0xff2fa0,Q+.12,-.16],['tek',0x3ff3ff,-Q+.12,.16]])k.part(n,at(.008,x),k=>{arc(k,glow(c,n==='ka'?.85:.6),a0,PI-.24,.168,.212,.008);arc(k,glow(c,1.9),a0,PI-.24,.162,.169,.0095)});
  k.part('doum',at(.008),k=>{arc(k,glow(0xffcf4a,.8),0,PI*2,.0,.07,.008);arc(k,glow(0xffcf4a,1.8),0,PI*2,.088,.095,.0095)});
  // the stand holds it by the waist
  const w=at(-.37);k.cyl('metal',.022,w[1]-.05,0,w[1]/2,w[2]).cyl('trim',.2,.03,0,.02,w[2],[0,0,0],.12);
  if(k.rig)k.box('trim',.1,.07,.1,.36,.84,-.1).part('start',[.36,.89,-.09],k=>k.cyl('trim',.045,.02,.36,.885,-.09,[.4,0,0]).cyl(glow(0xffffff,1.3),.034,.03,.36,.892,-.088,[.4,0,0]));
  return{view:[0,1.7,1.05],look:[0,1.35,.0],size:[1.2,1.35],stand:1.45,drum:{p:at(.012),rx:t-Q,r:.224}}},
 kestrelstrike:k=>up(k,k=>{const c=glow(0x20f0e0,1.8),m=glow(0xff2fb0,1.8);
  for(const s of[-1,1])for(const[q,x]of[[c,.335],[m,.365],[c,.395]])k.tube(q,[s*x,1.14,.2],[s*x,2.0,-.0],.005);
  // an 8-way stick in an eight-sided gate, a light for each way
  k.put(new T.CylinderGeometry(.085,.095,.022,8),'trim',[-.21,1.03,.35],[.2,PI/8,0]);for(let i=0;i<8;i++){const q=i*PI/4;k.cyl(i%2?m:c,.007,.01,-.21+Math.sin(q)*.07,1.043-Math.cos(q)*.014,.35+Math.cos(q)*.07)}
  k.joy(-.21,1.03,.35,0xff2fb0).push('p0',0xff4a3a,.03,1.045,.385,.042).push('p1',0xffc04d,.17,1.05,.35,.042).go(.35,1.045,.36,.03);
  // a neon jet on the roof
  const J=[[0,.3],[.05,.16],[.3,-.04],[.3,-.1],[.07,-.06],[.14,-.16],[0,-.12]],p=(q,s)=>[q[0]*s*1.0,2.62+q[1]*.8,.05];k.box('trim',.5,.05,.2,0,2.42,.03);for(const s of[-1,1])J.slice(1).forEach((q,i)=>k.tube(i>2?m:c,p(J[i],s),p(q,s),.011))},{w:.92,scr:[.56,.933],e:.42}),
 hornetbay:k=>plane(k,{simple:HORNET==='arcade',hull:0x8f9db0,rays:['white',0xc8202c],keel:0x1f4f9a,base:0x1f4f9a}),
 ranairwing:k=>plane(k,{simple:RAN==='arcade',rays:['white',0x1f3f8a],keel:0x1f3f8a,base:0x24407e,engines:[0],more(k){for(const s of[-1,1])k.cyl(0x1f3f8a,.1,.012,s*.655,.74,-.86,[0,0,Q]).cyl('white',.072,.014,s*.655,.74,-.86,[0,0,Q]).cyl('red',.04,.016,s*.655,.74,-.86,[0,0,Q])},plan:[[0,.4],[.035,.22],[.05,.08],[.3,-.16],[.3,-.22],[.05,-.2],[.05,-.28],[.14,-.36],[.14,-.39],[0,-.36]]}),
 projectx15:k=>jet(k,{few:3,one:1,long:1,wing:.5,sweep:-.3,more(k){k.box('white',.4,.03,.2,0,1.05,-1.0,[.3,0,0]).cyl('trim',.26,.12,0,.66,1.16,[Q,0,0]).cyl(glow(0xff9a3c,2),.2,.14,0,.66,1.165,[Q,0,0]);for(const s of[-1,1])k.box('white',.008,.09,1.3,s*.643,.55,.2)}}),
 flykaitak:k=>jet(k,{simple:KAITAK==='arcade',yoke:1,one:1,wing:1.05,sweep:-.35,more(k){for(const s of[-1,1]){for(const[x,z]of[[.95,-.1],[1.35,.12]])k.cyl('metal',.11,.36,s*x,.48,z,[Q,0,0]).cyl('trim',.09,.37,s*x,.48,z,[Q,0,0]);k.box('acc',.01,.09,1.7,s*.645,.95,.2);for(let i=0;i<9;i++)k.box('glass',.012,.05,.06,s*.646,1.02,-.5+i*.18)}for(let r=0;r<2;r++)for(let i=0;i<10;i++)k.box((i+r)%2?0xf0641e:0xffffff,.112,.06,.02,-.504+i*.112,2.14+r*.06,-.4)}}),
 jingleflip:k=>{const t=[.11,0,0];k.box('body',.74,.34,1.35,0,.86,0,t).box('metal',.78,.03,1.39,0,1.022,0,t).box('body',.78,.74,.22,0,1.5,-.6);
  k.pic('side',1.15,.27,.374,.86,0,[0,Q,0]).pic('side',1.15,.27,-.374,.86,0,[0,-Q,0]);
  k.pic('screen',.64,1.2,0,1.043,0,[-Q+.11,0,0]);
  for(const s of[-1,1])k.box('metal',.035,.05,1.3,s*.345,1.05,0,t).part(s<0?'fl':'fr',[s*.385,.95,.5],k=>k.cyl('red',k.rig?.036:.025,k.rig?.06:.04,s*(k.rig?.395:.385),k.rig?.97:.93,.5,[0,0,Q]).ring(glow(0xff5a4a,1.4),k.rig?.038:.027,s*(k.rig?.41:.4),k.rig?.97:.93,.5,[0,Q,0],.14)).tube(glow(0xffd86b,1.7),[s*.39,1.16,-.48],[s*.39,1.85,-.48]);
  k.part('plunger',[.28,.86,.7],k=>k.cyl('metal',.018,.16,.28,k.rig?.9:.86,.72,[Q,0,0]).ball(k.rig?'red':'trim',.03,.28,k.rig?.9:.855,.81));if(k.rig)k.part('start',[-.27,.93,.68],k=>k.cyl('trim',.042,.02,-.27,.93,.685,[Q,0,0]).cyl(glow(0xffd23f,1.5),.032,.05,-.27,.93,.69,[Q,0,0]));k.box(0x2a2630,.26,.24,.02,-.05,.78,.68).box(glow(0xff5a2a,1.4),.05,.06,.02,-.05,.82,.69);
  for(const x of[-.31,.31])k.box('metal',.05,.72,.05,x,.35,.58).box('metal',.05,.86,.05,x,.43,-.58);
  k.sign(.72,.26,0,1.68,-.485).pic('side',.72,.34,0,1.36,-.485);for(let i=0;i<7;i++)k.ball(glow([0xff3b4e,0xffd34d,0x46b8ff,0x5fe06a][i%4],1.7),.024,-.33+i*.11,1.9-Math.sin(i/6*PI)*.035,-.47);
  return{view:[0,1.75,.95],look:[0,.95,-.15],size:[.9,1.6],stand:1.35}},
 baublesmash:smasher(1),pumpkinsmash:smasher(0),
 santaputt:k=>{k.box('body',2,.12,3.6,0,.06,0).box(0x2f9c4c,1.72,.04,3.32,0,.12,0).cyl(0x0a0a0a,.09,.012,0,.137,-1.0).cyl('metal',.012,.95,0,.6,-1.0).front('red',[[0,0],[.34,.11],[0,.22]],.012,.01,.84,-1);
  for(const s of[-1,1]){k.box('white',.12,.1,3.5,s*.92,.15,0);for(let i=0;i<6;i++)k.ball(0xf6fbff,.1+i%3*.025,s*.93,.17,-1.5+i*.6,[1.1,.6,1.6]);k.cyl(0x1c7a40,.2,.34,s*.72,.32,-1.3,[0,0,0],.07).cyl(0x1c7a40,.15,.3,s*.72,.53,-1.3,[0,0,0],.01).ball('white',.04,s*.72,.69,-1.3)}
  for(const[z,s]of[[.35,-1],[-.35,1]])k.box('white',1.0,.07,.1,s*.36,.17,z).box('red',.16,.075,.104,s*.36-.3,.17,z).box('red',.16,.075,.104,s*.36+.02,.17,z).box('red',.16,.075,.104,s*.36+.34,.17,z);
  k.ball('white',.04,0,.18,1.1);if(k.rig)k.box('trim',.2,.8,.16,.5,.5,-.6).go(.5,.92,-.6,.055).part('putter',[-.1,1.02,-.3],k=>k.tube('metal',[-.1,1.02,-.3],[-.1,.2,-.72],.014).box('metal',.24,.07,.06,-.06,.19,-.73).cyl('red',.026,.3,-.1,.9,-.36,[.48,0,0]));else k.tube('metal',[.7,.16,1.15],[.86,1.05,1.25],.013).box('metal',.14,.05,.04,.66,.17,1.14);k.box('trim',1.74,1.66,.14,0,1.2,-1.72).screen(1.4,.86,0,1.32,-1.62).pic('side',1.6,.36,0,.62,-1.645);k.box('acc',1.74,.44,.2,0,2.19,-1.72).sign(1.62,.38,0,2.19,-1.614);for(let i=0;i<9;i++)k.ball(0xf6fbff,.09,-.8+i*.2,2.42,-1.7,[1.3,.6,1]);
  return{view:[0,1.6,.4],look:[0,1.25,-1.6],size:[2.1,3.8],stand:2.4}},
 // trackball to look about, two buttons to zoom, and a big one to pick somebody
 findbarry:k=>up(k,k=>{if(k.rig)k.push('zout',0x3fb0ff,-.375,1.045,.36,.036).push('zin',0x5fe07a,-.25,1.045,.36,.036).orb(0xffd24a,-.03,1.045,.36,.07).push('sel','red',.205,1.045,.36,.054).go(.38,1.045,.36,.028);
  else k.buttons(2,-.375,1.045,.36,.125,[0x3fb0ff,0x5fe07a]).cyl('trim',.095,.02,-.03,1.03,.36).ball(0xffd24a,.07,-.03,1.045,.36).cyl('trim',.071,.02,.205,1.039,.36).cyl(glow(0xff3a2e,1.05),.054,.034,.205,1.045,.36).cyl('trim',.039,.02,.38,1.039,.36).cyl(glow(0xffffff,1.3),.028,.032,.38,1.045,.36);
  // Barry's hat on the roof
  k.cyl(0xe5bd3a,.3,.03,0,2.545,-.04).cyl(0xe5bd3a,.19,.2,0,2.655,-.04,[0,0,0],.165).cyl('trim',.196,.045,0,2.585,-.04,[0,0,0],.19)},{w:1,scr:[.64,1.067],e:.54}),
 // a coin-operated tower viewer, life size, with its screen built in: the game shows in its two lenses and on the plate under them. It is drawn
 // at twice the size round y 1.5 and brought down by `fit`. The head turns and tips on its pivot (machine.js), and the yoke only turns
 freohunt:k=>{const s0=.52,Y0=1.4,X=p=>[p[0]*s0,Y0+(p[1]-1.5)*s0,p[2]*s0],V=[0,1.5,-.06],BK=0x17181d,a=glow(k.g.acc,1.7),U=.42,CY=1.59;Object.assign(k.m,{steel:[0xa9afba,.26,.6],dimple:[0xc6ccd6,.22,.55],shell:[0x6d7480,.3,.6],brass:[0xd9a441,.3,.7],lens:[0x3a86bd,.07,.35]});
  k.fit=new T.Matrix4().makeScale(s0,s0,s0).setPosition(0,Y0-1.5*s0,0);
  const spin=new T.SplineCurve([[0,2.09],[.2,2.085],[.38,2.035],[.475,1.9],[.495,1.7],[.488,1.45],[.465,1.25],[.395,1.06],[.265,.92],[.11,.84],[0,.825]].map(q=>new T.Vector2(...q))).getPoints(k.low?22:40).map(v=>[v.x,v.y]);
  const shape=f=>{const r=spin.map(([x,y])=>[x*f,1.5+(y-1.5)*f]);return[...r,...r.slice(1,-1).reverse().map(([x,y])=>[-x,y])]};
  // the two holes in the face: a pair of lenses run together, and the plate. The same shapes as the shader in machine.js
  const eyes=q=>{const c=.202*U,R=q*U,t=Math.acos(-c/R),n=k.low?16:28,o=[];for(let i=0;i<=n;i++){const z=-t+2*t*i/n;o.push([c+Math.cos(z)*R,CY+.3*U+Math.sin(z)*R])}for(let i=1;i<n;i++){const z=PI-t+2*t*i/n;o.push([-c+Math.cos(z)*R,CY+.3*U+Math.sin(z)*R])}return o};
  const plate=(w,h)=>[[-w,-h],[w,-h],[w,h],[-w,h]].map(([x,y])=>[x*U,CY-.72*U+y*U]),vec=l=>l.map(q=>new T.Vector2(...q));
  const sheet=(k,c,out,holes,z,d)=>{const S=new T.Shape(vec(out));for(const h of holes)S.holes.push(new T.Path(vec(h)));return k.put(new T.ExtrudeGeometry(S,{depth:d,bevelEnabled:false}),c,[0,0,z])};
  k.part('head',V,k=>{k.front('shell',shape(.97),.36,0,0,-.27);const H=[eyes(.675),plate(.845,.258)];sheet(k,'steel',shape(1),H,.09,.07);sheet(k,0x3a3f49,shape(.945),H,.16,.012);
    // what you see in them before the demo has loaded
    sheet(k,'lens',eyes(.69),[],.1,.004);sheet(k,'cream',plate(.87,.27),[],.1,.004);
    // the eyepieces stand out round the lenses, and a brass edge round the plate
    sheet(k,'steel',eyes(.775),[eyes(.69)],.17,.05);sheet(k,'trim',eyes(.75),[eyes(.7)],.22,.03);sheet(k,'brass',plate(.9,.295),[plate(.858,.27)],.17,.022);
    // hammered metal
    const R=spin.map(([x,y])=>[x*.91,1.5+(y-1.5)*.91]),half=y=>{if(y>R[0][1])return -1;for(let i=1;i<R.length;i++)if(R[i][1]<=y){const[x0,y0]=R[i-1],[x1,y1]=R[i];return x0+(x1-x0)*(y0-y)/(y0-y1||1)}return 0},st=k.low?.05:.04;
    for(let y=.9,j=0;y<2.06;y+=st*.87,j++){const w=half(y);for(let x=-w+(j%2)*st/2;x<=w;x+=st){if(Math.hypot(Math.abs(x)-.202*U,y-CY-.3*U)<.8*U||Math.abs(x)<.92*U&&Math.abs(y-CY+.72*U)<.32*U)continue;k.put(new T.SphereGeometry(st*.5,k.low?5:6,k.low?2:3,0,PI*2,0,Q).rotateX(Q).scale(1,1,.2),'dimple',[x,y,.17])}}
    // the coin plate the controls sit on
    k.box('steel',.66,.15,.02,0,1.085,.186);
    // the front lenses, looking out at the harbour
    for(const s of[-1,1])k.cyl('shell',.15,.1,s*.19,1.66,-.3,[Q,0,0]).ring('steel',.15,s*.19,1.66,-.35,[0,0,0],.1).ball('lens',.14,s*.19,1.66,-.34,[1,1,.2]).cyl('steel',.05,.16,s*.53,1.5,-.06,[0,0,Q])});
  // the yoke and its knurled knobs
  k.part('yoke',V,k=>{const C=new T.CatmullRomCurve3([[-.6,1.53],[-.6,1.36],[-.52,1.1],[-.32,.84],[0,.7],[.32,.84],[.52,1.1],[.6,1.36],[.6,1.53]].map(([x,y])=>new T.Vector3(x,y,-.06)));
    k.put(new T.TubeGeometry(C,k.low?24:48,.042,k.low?7:10),BK);for(const s of[-1,1])k.ball(BK,.062,s*.6,1.52,-.06).cyl('steel',.06,.05,s*.675,1.5,-.06,[0,0,Q]).cyl('steel',.04,.04,s*.64,1.5,-.06,[0,0,Q]);k.cyl(BK,.085,.14,0,.66,-.06)});
  // two handles to swing it by
  k.part('stick',[-.5,1.3,.1],k=>{for(const s of[-1,1])k.tube('steel',[s*.47,1.42,.08],[s*.53,1.41,.24],.014).tube('steel',[s*.44,1.2,.08],[s*.51,1.2,.25],.014).put(new T.CylinderGeometry(.026,.026,.25,14),'trim',[s*.52,1.305,.245],[0,0,0]).ball('steel',.03,s*.52,1.435,.245).ball('steel',.03,s*.52,1.175,.245)});
  // zoom wheel, Tag it and Start, along the bottom of the face
  k.part('zoom',[0,1.085,.19],k=>{k.cyl('brass',.066,.1,0,1.085,.19,[0,0,Q]).cyl('steel',.072,.012,-.056,1.085,.19,[0,0,Q]).cyl('steel',.072,.012,.056,1.085,.19,[0,0,Q]);const n=k.low?12:18;for(let i=0;i<n;i++){const q=i/n*PI*2;k.box(i%6?'trim':a,.1,.012,.012,0,1.085+Math.cos(q)*.067,.19+Math.sin(q)*.067,[q,0,0])}});
  const knob=(n,x,r,c)=>k.part(n,[x,1.085,.196],k=>k.cyl('trim',r*1.25,.02,x,1.085,.2,[Q,0,0]).cyl(glow(c,n==='start'?1.3:1.05),r,.04,x,1.085,.21,[Q,0,0]));knob('sel',.235,.055,0xff3a2e);knob('start',-.235,.04,0xffffff);
  k.fit=null;
  // the pedestal with its compass ring, and the name on a lookout's signpost
  const z=-.03;k.cyl(BK,.25,.035,0,.018,z,[0,0,0],.235).cyl(BK,.13,.06,0,.06,z,[0,0,0],.075).cyl(BK,.062,.9,0,.5,z).cyl('steel',.07,.015,0,.3,z).cyl('steel',.115,.014,0,.935,z).cyl('steel',.1,.008,0,.946,z);if(!k.low)for(let i=0;i<24;i++){const q=i/24*PI*2;k.box(BK,.004,.003,i%6?.012:.024,Math.sin(q)*.085,.951,z+Math.cos(q)*.085,[0,q,0])}
  k.cyl('white',.022,2.1,0,1.05,-.33).ball('brass',.035,0,2.12,-.33).cyl(BK,.1,.03,0,.015,-.33).box('body',.84,.25,.05,0,1.95,-.3).sign(.8,.21,0,1.95,-.273).pic('side',.62,.21,0,1.95,-.327,[0,PI,0]);
  k.pic('screen',.76*s0,.84*s0,...X([0,CY,.135]));
  return{view:[0,1.6,1],look:[0,1.45,0],size:[.8,.72],mid:-.06,stand:1,pivot:X(V),lens:{w:.76*s0,h:.84*s0,p:X([0,CY,.188]),r:[0,0,0]}}},
 // one giant touch screen on a foot, and nothing else to work
 findbarrytouch:k=>{const a=glow(k.g.acc,1.7),t=-.06,at=(x,y,z)=>[x,1.38+y*Math.cos(t)-z*Math.sin(t),y*Math.sin(t)+z*Math.cos(t)],r=[t,0,0];
  k.box('trim',1.24,.07,.8,0,.035,-.05).box('body',.62,.5,.2,0,.3,-.12).box('body',1.22,1.94,.16,...at(0,0,-.09),r).box('trim',1.12,1.8,.03,...at(0,0,0),r).screen(1.02,1.7,...at(0,0,.026),t);
  for(const s of[-1,1])k.tube(a,at(s*.585,-.93,.0),at(s*.585,.93,.0),.011).tube(a,at(-.585,s*.93,0),at(.585,s*.93,0),.011);
  k.pic('side',.92,1.2,...at(0,.1,-.176),[t,PI,0]);
  k.box('acc',1.22,.36,.14,0,2.55,-.14).sign(1.1,.29,0,2.55,-.065);
  // Barry's hat on top
  k.cyl(0xe5bd3a,.32,.03,0,2.745,-.14).cyl(0xe5bd3a,.2,.2,0,2.86,-.14,[0,0,0],.175).cyl('trim',.206,.045,0,2.785,-.14,[0,0,0],.2);
  return{view:[0,1.5,1.9],look:[0,1.42,0],size:[1.24,.85],stand:2.1}},
 breakdancehero:k=>{k.box('body',2.2,.16,2.2,0,.08,.3).box('trim',2.0,.02,2.0,0,.168,.3);
  for(const[x,z,a,c]of[[0,-.36,0,0xb8ff2e],[0,.44,PI,0x22d8ff],[-.47,.04,Q,0xff2fb0],[.47,.04,-Q,0xffc02e]]){k.part('pad'+(x<0?0:x>0?3:z>.3?1:2),[x,.18,z],k=>arrow(k.box(0x2b2440,.46,.03,.46,x,.18,z),glow(c,1.5),x,.198,z,a))}
  if(k.rig)k.box('trim',.2,.8,.14,.7,.56,-.5).part('start',[.7,.985,-.48],k=>k.cyl('trim',.075,.03,.7,.97,-.48,[.4,0,0]).cyl(glow(0xffd23f,1.5),.056,.04,.7,.985,-.474,[.4,0,0]));
  for(const s of[-1,1])k.tube(glow(0x22d8ff,1.9),[s*1.1,.17,-.78],[s*1.1,.17,1.4],.014);k.tube(glow(0xff2fb0,1.9),[-1.1,.17,1.4],[1.1,.17,1.4],.014);
  k.box('trim',1.7,2.1,.4,0,1.05,-1.0).screen(.9,1.56,0,1.24,-.76);for(const s of[-1,1])k.pic('side',.36,1.5,s*.655,1.24,-.795).tube(glow(s<0?0xff2fb0:0x22d8ff,1.8),[s*.465,.46,-.785],[s*.465,2.02,-.785],.01);board(k,1.7,2.27,-1,.42);for(const x of[-1.02,1.02])speaker(k,x,.8,-.98,.34,1.6);return{view:[0,1.75,.65],look:[0,1.4,-.8],size:[2.4,2.7],stand:1.95}},
 sausagesizzlehero:k=>{k.box('body',1.5,.35,.7,0,.75,0).box('trim',1.44,.03,.64,0,.93,0).pic('side',.8,.3,0,.75,.353);for(let i=0;i<12;i++)k.box(glow(0xff5a1e,.7),.05,.008,.56,-.62+i*.113,.948,0);for(let i=0;i<13;i++)k.box('metal',.012,.02,.6,-.66+i*.11,.96,0);
  for(let i=0;i<6;i++)k.put(new T.CapsuleGeometry(.036,.26,4,10),[0x8a3d1c,0x9c4a22,0x7a3216][i%3],[-.5+i*.2,1.0,.02],[Q,0,.08*(i%3-1)]);
  for(const x of[-.65,.65])k.box('trim',.05,.6,.05,x,.3,.25).cyl('tyre',.13,.06,x,.13,-.25,[0,0,Q]).cyl('metal',.022,.03,x*.8,.75,.36,[Q,0,0]);
  k.box('wood',.4,.04,.6,.95,.9,0).tube('metal',[.86,.94,-.18],[.93,.95,.22],.01).tube('metal',[1.0,.94,-.18],[.95,.95,.22],.01).cyl('red',.035,.16,1.06,1.0,-.15).cyl('white',.02,.05,1.06,1.1,-.15,[0,0,0],.006).cyl(0xffc72e,.035,.16,.84,1.0,-.2);
  k.box('trim',1.5,.95,.1,0,1.48,-.4).screen(...(k.rig?[.52,.9]:[1.16,.72]),0,1.48,-.32);if(k.rig){for(const s of[-1,1])k.pic('side',.36,.8,s*.52,1.48,-.345);k.box('trim',1.3,.05,.15,0,.985,-.2).go(0,1.02,-.2,.05).tool([.62,1.0,.2],k=>{for(const s of[-1,1])k.box('metal',.014,.006,.36,.62+s*.016,1.0,.36,[0,s*.05,0]).box('metal',.026,.012,.05,.62+s*.026,1.0,.19)})}for(let i=0;i<10;i++)k.box(i%2?'white':'acc',.155,.03,.62,-.7+i*.155,2.44,-.14,[.28,0,0]);k.box('acc',1.5,.42,.1,0,2.12,-.4).sign(1.42,.38,0,2.12,-.34);return{view:[0,1.65,.85],look:[0,1.3,-.3],size:[2.1,1.1],stand:1.2}},
 sugarbrickroad:k=>mouth(k),
 stuckinline:k=>{k.box('body',.7,1.55,.45,0,.775,-.4).screen(.54,.43,0,1.25,-.155).box('trim',.24,.03,.03,.12,k.rig?.78:.93,-.17).box('white',.15,.12,.004,.12,k.rig?.72:.87,-.15,[.2,0,0]);if(k.rig)k.box('trim',.62,.05,.17,0,.93,-.1).joy(-.12,.955,-.1,'red').go(.15,.97,-.1,.032);else k.buttons(1,-.16,.93,-.17);k.pic('side',.6,.36,0,.55,-.172).sides(.4,.9,.353,.9,-.4).box('acc',.8,.3,.3,0,1.72,-.4).sign(.76,.26,0,1.72,-.245);k.box('trim',.36,.16,.06,0,1.97,-.4);for(let i=0;i<3;i++)k.box(glow(0xff3b2e,1.7),.06,.09,.01,-.1+i*.1,1.97,-.366);
  for(const x of[-.55,.55]){for(const z of[.1,1.1,2.1])k.cyl('metal',.024,.95,x,.48,z).cyl('metal',.14,.03,x,.015,z,[0,0,0],.1).ball('metal',.038,x,.97,z);for(const z of[.1,1.1])for(let i=0;i<8;i++){const f=u=>.88-Math.sin(u*PI)*.16;k.tube(0xb5162a,[x,f(i/8),z+i/8],[x,f((i+1)/8),z+(i+1)/8],.022)}}return{view:[0,1.5,.55],look:[0,1.2,-.2],size:[.8,.6],stand:.95}},
 lanparty1998:k=>{desk(k,1.6,'wood','body');chair(k,.7);k.box('trim',1.0,.28,.06,0,1.58,-.3).sign(.94,.25,0,1.58,-.265).box('trim',.05,.7,.05,0,1.15,-.34).cyl('red',.033,.12,.55,.83,.1).cyl('metal',.034,.01,.55,.89,.1).box(0xf0a52e,.16,.24,.07,.66,.88,-.15,[-.15,-.3,0]).tube(0x3a62d8,[-.5,.8,-.32],[-.75,.02,-.36],.012).box(0x2f3a7a,.12,.04,.2,.02,.03,-.2);return{view:[0,1.22,.62],look:[0,1.03,0],size:[1.7,.9],stand:1.35}},
 crossfaderhero:k=>{k.box('body',2,.95,.75,0,.48,0).box('trim',1.94,.06,.72,0,.98,0).pic('side',1.7,.7,0,.5,.378);for(const x of[-.6,.6]){k.cyl('metal',.27,.03,x,1.02,.03).part(x<0?'pa':'pb',[x,1.02,.03],k=>k.cyl('trim',.25,.035,x,1.024,.03).cyl(glow(x<0?0x31c5ff:0xff9a2e,1.3),.085,.038,x,1.025,.03).box('white',.004,.002,.13,x,1.0425,.17));if(k.rig&&DECKS==='sim')k.push(x<0?'ga':'gb',x<0?0x31c5ff:0xff9a2e,x*.56,1.03,.3,.03);k.ring(glow(x<0?0x31c5ff:0xff9a2e,1.7),.275,x,1.02,.03,[Q,0,0],.03).tube('metal',[x+.3,1.06,-.2],[x+.2,1.05,.14],.012)}
  k.box(0x2a2636,.4,.05,.6,0,1.03,.03);for(let i=0;i<3;i++)for(let j=0;j<3;j++)k.cyl('metal',.018,.03,-.1+i*.1,1.065,-.2+j*.09);for(let i=0;i<8;i++)k.box(glow(i>5?0xff3b2e:0x4bff6a,1.5),.02,.01,.014,0,1.058,.2-i*.022);k
   .box('trim',.24,.006,.02,0,1.057,.25).part('fader',[0,1.065,.25],k=>k.box('white',.04,.035,.05,0,1.07,.25));if(k.rig)k.go(.155,1.07,.19,.022);k.box('trim',1.3,.86,.08,0,1.6,-.4).screen(1.2,.76,0,1.6,-.345);board(k,1.42,2.22,-.4,.1);for(const x of[-1.25,1.25])speaker(k,x,.75,-.15,.42,1.5);return{view:[0,1.65,.85],look:[0,1.35,-.3],size:[3,1],stand:1.15}}
};
// The three drawing games share one machine: a big screen, and under it a sloping desk with a tablet and stylus
const DESK=[[-.42,0],[.5,0],[.5,.72],[.6,.8],[.62,.875],[.02,1.22],[-.02,1.27],[-.1,1.96],[.1,2.02],[.1,2.36],[-.42,2.36]],EDGE=[[-.44,0],[.53,0],[.53,.71],[.64,.79],[.665,.9],[.05,1.255],[.02,1.29],[-.05,1.95],[.13,2],[.13,2.39],[-.44,2.39]];
const SLOPE=PI/6,on=(u,v,n)=>[u,1.037+v*Math.sin(SLOPE)+n*Math.cos(SLOPE),.34-v*Math.cos(SLOPE)+n*Math.sin(SLOPE)];
function easel(k){const r=[SLOPE,0,0],a=glow(k.g.acc,1.7),knob=(n,c,u,s)=>k.part(n,on(u,.3,.01),k=>k.cyl('trim',s*1.35,.02,...on(u,.3,.004),r).cyl(glow(c,n==='start'?1.3:1.05),s,.034,...on(u,.3,.012),r));
  k.side('trim',DESK,.9,0).side('body',EDGE,.05,.475).side('body',EDGE,.05,-.475).screen(.8,.6,0,1.62,-.028,-.115).sign(.88,.3,0,2.19,.116).sides(.6,.62,.513,.5,.02);
  k.box('white',.7,.022,.54,...on(0,-.02,.008),r).box('glass',.63,.024,.475,...on(0,-.02,.01),r).tube(a,[-.44,1.262,.06],[.44,1.262,.06],.007);
  for(const s of[-1,1])k.tube(a,[s*.475,.915,.67],[s*.475,1.268,.058],.009).tube(a,[s*.475,2.02,.135],[s*.475,2.37,.135],.009);
  // shapes that glow on the tablet until somebody plays
  const z=(u,v)=>on(u,v-.02,.026);k.part('idle',[0,0,0],k=>{for(let i=0;i<20;i++){const p=j=>z(-.18+Math.cos(j/10*PI)*.075,Math.sin(j/10*PI)*.075);k.tube(a,p(i),p(i+1),.004)}
  for(const[P,c]of[[[[0,.08],[.08,-.07],[-.08,-.07]],0xffb02e],[[[.12,.07],[.26,.07],[.26,-.07],[.12,-.07]],0x35e0ff]])P.forEach((p,i)=>{const q=P[(i+1)%P.length];k.tube(glow(c,1.6),z(...p),z(...q),.004)})});
  knob('start',0xffffff,-.36,.034);if(k.g.slug!=='shaperush')knob('b1',0xffd23f,-.18,.034);if(k.g.slug==='shaperecall')knob('b2',0x3fd0ff,0,.034);
  k.cyl('trim',.034,.05,...on(.3,.3,.02),r).cyl('acc',.036,.012,...on(.3,.3,.045),r);
  // its tip is where it turns, and it leans the way a right hand holds it
  k.part('pen',on(.3,.3,.03),k=>{const o=new T.Vector3(...on(.3,.3,.03)),d=new T.Vector3(.42,.8,.42).normalize(),t=s=>o.clone().addScaledVector(d,s).toArray();k.tube('trim',t(0),t(.018),.0035).tube('acc',t(.016),t(.05),.0085).tube('white',t(.05),t(.17),.0105).tube('acc',t(.17),t(.19),.0095)});
  // a crayon on the roof
  const q=(s)=>[-.42+s*.84,2.44+s*.1,-.14];k.tube(0xffc72e,q(.1),q(.82),.055).tube('trim',q(.18),q(.2),.057).tube('trim',q(.72),q(.74),.057).tube(0xf3d6a4,q(.82),q(.9),.04).tube('red',q(.9),q(.96),.02).tube('red',q(.04),q(.1),.056);
  return{view:[0,1.76,1],look:[0,1.36,.05],size:[1.04,1.14],stand:1.6,tablet:{w:.6,h:.45,p:on(0,-.02,.0262),rx:SLOPE-Q}}}
for(const s of['shaperush','shaperecall','doodleduel'])B[s]=easel;
if(BARRY==='touch')B.findbarry=B.findbarrytouch;
// The cabinets a copy of the arcade can pick for its own games (my-arcade.json). Their controls are for show: the game on the screen is played directly.
const OWNS={upright:k=>up(k,k=>k.stick(-.2,1.01,.36).buttons(3,.04,1.045,.34)),tall:k=>up(k,k=>k.stick(-.2,1.01,.36).buttons(3,.04,1.045,.34),{scr:[.56,.933],e:.42}),car:k=>racer(k,{}),plane:k=>plane(k,{}),jet:k=>jet(k,{one:1})};
// One solid geometry, one glowing geometry and the artwork panels of a cabinet.
// With rig, the working controls come back as separate parts, and a cabinet on rams is lifted off its base.
export function build(slug,low,rig,phone){const g=GAMES.find(g=>g.slug===slug),k=new Kit(g,low,rig,phone),v=(OWNS[g.cabinet]||B[slug])(k),y=rig&&v.lift||0,m=l=>l.length?mergeGeometries(l):null;
  const r={...v,lift:y,solid:m(k.solid),lit:m(k.lit),bulbs:m(k.bulbs),art:k.art,parts:k.parts.map(p=>({...p,solid:m(p.solid),lit:m(p.lit)})),under:k.under&&{solid:m(k.under.solid),lit:m(k.under.lit)}};
  if(y){r.solid.translate(0,y,0);r.lit?.translate(0,y,0);r.bulbs?.translate(0,y,0);for(const p of r.parts)p.p=[p.p[0],p.p[1]+y,p.p[2]];for(const a of r.art)a.p=[a.p[0],a.p[1]+y,a.p[2]];r.look=[v.look[0],v.look[1]+y,v.look[2]]}
  return r}
