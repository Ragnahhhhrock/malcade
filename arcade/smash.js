// Bauble Smash and Pumpkin Smash: whatever the game puts on its screen also turns up on the machine's bed, in the same place,
// as a real thing to hit. A blow from the hammer lands on that same one in the game.
import * as T from 'three';
const Q=Math.PI/2,COL={gold:0xf0b92a,grinch:0x3ec43e,snow:0xf4f8ff,coal:0x1b1b1f};
const std=(color,roughness=.35,o={})=>new T.MeshStandardMaterial({color,roughness,...o}),lit=c=>new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(1.6),toneMapped:false});
const add=(g,geo,m,p=[0,0,0],r=[0,0,0],s=[1,1,1])=>{const q=new T.Mesh(geo,m);q.position.set(...p);q.rotation.set(...r);q.scale.set(...s);g.add(q);return q};
const ball=new T.SphereGeometry(1,28,18),stub=new T.CylinderGeometry(1,1,1,16),cone=new T.ConeGeometry(1,1,14),torus=new T.TorusGeometry(1,.12,8,28);
const tri=(w,h)=>new T.ShapeGeometry(new T.Shape([new T.Vector2(-w,0),new T.Vector2(w,0),new T.Vector2(0,h)]));
const STAR=new T.ExtrudeGeometry(new T.Shape([...Array(10)].map((_,i)=>{const r=i%2?.26:.62,a=Q+i*Math.PI/5;return new T.Vector2(Math.cos(a)*r,Math.sin(a)*r)})),{depth:.12,bevelEnabled:false});
const dark=std(0x14101a,.7),cap=std(0xd9dbe4,.25,{metalness:.7}),dull=std(0x34343c,.8),white=std(0xffffff,.4),carrot=std(0xff8a2a,.5),stalk=std(0x3f7a2a,.6),eye=lit(0xffd34d);
// Each thing is one unit in radius. Baubles face up out of the bed (+z), graveyard things stand up (+y) and look at the player
const MAKE={
  red:g=>{const m=std(0xffffff,.16);g.tint=m;add(g,ball,m);add(g,stub,cap,[0,1.03,0],[0,0,0],[.24,.22,.24]);add(g,torus,cap,[0,1.26,0],[0,0,0],[.13,.13,.13]);add(g,torus,white,[0,0,0],[Q,0,0],[.99,.99,.5])},
  gold:g=>{add(g,ball,std(COL.gold,.2,{metalness:.45}));add(g,stub,cap,[0,1.03,0],[0,0,0],[.24,.22,.24]);add(g,STAR,lit(0xfff2b0),[0,0,.92])},
  // the look-alike: dark cap, matt, no shine
  dud:g=>{const m=std(0xffffff,.95);g.tint=m;add(g,ball,m);add(g,stub,dull,[0,1.03,0],[0,0,0],[.26,.24,.26]);add(g,torus,dull,[0,1.26,0],[0,0,0],[.13,.13,.13]);add(g,torus,dull,[0,0,0],[Q,0,0],[1,1,.6])},
  grinch:g=>{add(g,ball,std(COL.grinch,.4));add(g,stub,cap,[0,1.03,0],[0,0,0],[.24,.22,.24]);for(const s of[-1,1]){add(g,ball,dark,[s*.33,.16,.9],[0,0,0],[.12,.14,.1]);add(g,stub,dark,[s*.36,.42,.86],[0,0,Q+s*.45],[.05,.42,.05])}add(g,new T.TorusGeometry(.42,.06,8,20,Math.PI*.9),dark,[0,-.12,.86],[-.2,0,Math.PI*1.05])},
  snow:g=>{const m=std(COL.snow,.6);add(g,ball,m,[0,-.35,0],[0,0,0],[.82,.82,.82]);add(g,ball,m,[0,.5,.1],[0,0,0],[.56,.56,.56]);add(g,stub,dark,[0,1.05,.1],[0,0,0],[.42,.4,.42]);add(g,stub,dark,[0,.88,.1],[0,0,0],[.62,.07,.62]);add(g,cone,carrot,[0,.5,.78],[Q,0,0],[.11,.5,.11]);for(const s of[-1,1])add(g,ball,dark,[s*.2,.66,.6],[0,0,0],[.07,.07,.07]);add(g,torus,std(0xd62828,.6),[0,.12,.1],[Q,0,0],[.52,.52,.9])},
  coal:g=>{const m=std(COL.coal,.75,{flatShading:true});add(g,new T.IcosahedronGeometry(.95,0),m,[0,0,0],[.4,.7,.2]);add(g,new T.IcosahedronGeometry(.5,0),m,[.5,-.3,.3],[.9,.1,.5]);add(g,torus,lit(0xe0322a),[0,0,.98],[0,0,0],[.5,.5,.5]);add(g,stub,lit(0xe0322a),[0,0,.98],[0,0,.8],[.06,.98,.03])},
  pumpkin:g=>gourd(g,0xff7a14),goldpumpkin:g=>{gourd(g,0xffc62e,.5);add(g,STAR,lit(0xfff2b0),[0,1.35,.1])},
  cat:g=>cat(g,0),rarecat:g=>cat(g,1),
  ghost:g=>{const m=std(0xf2f4ff,.5,{emissive:0x8fa0ff,emissiveIntensity:.35});add(g,ball,m,[0,.45,0],[0,0,0],[.72,.72,.66]);add(g,stub,m,[0,-.2,0],[0,0,0],[.72,1.3,.66]);for(const s of[-1,1]){add(g,ball,dark,[s*.25,.55,.6],[0,0,0],[.11,.17,.1]);add(g,ball,m,[s*.75,.1,.25],[0,0,0],[.2,.17,.2])}add(g,ball,dark,[0,.2,.64],[0,0,0],[.13,.17,.08])},
};
function gourd(g,c,metalness=0){const m=std(c,.4,{metalness});for(let i=0;i<8;i++){const a=i*Math.PI/4+.39;add(g,ball,m,[Math.sin(a)*.42,0,Math.cos(a)*.42],[0,a,0],[.44,.8,.6])}add(g,stub,stalk,[.04,.86,0],[0,0,-.2],[.13,.4,.13]);
  for(const s of[-1,1])add(g,tri(.17,.28),eye,[s*.34,.1,1.02],[-.1,s*.3,0]);add(g,tri(.09,.15),eye,[0,-.05,1.06]);add(g,new T.RingGeometry(.3,.5,20,1,Math.PI,Math.PI),eye,[0,-.12,1.07],[.15,0,0],[1.1,.8,1])}
function cat(g,rare){const m=std(0x17141d,.6),e=lit(rare?0x39ff14:0xffe14a);add(g,ball,m,[0,-.45,-.05],[0,0,0],[.7,.8,.6]);add(g,ball,m,[0,.42,.1],[0,0,0],[.64,.55,.55]);for(const s of[-1,1]){add(g,cone,m,[s*.38,.98,.08],[0,0,-s*.25],[.2,.5,.16]);add(g,ball,e,[s*.25,.5,.56],[0,0,0],[.14,.1,.08]);add(g,ball,dark,[s*.25,.5,.63],[0,0,0],[.03,.09,.03])}add(g,ball,std(0xff7aa0,.5),[0,.33,.65],[0,0,0],[.06,.05,.05]);add(g,torus,e,[0,-.02,.1],[Q,0,0],[.5,.45,.7]);if(rare)add(g,torus,e,[0,.2,-.1],[0,0,0],[1.15,1.35,.8])}
export class Smash{
  constructor(m,s){Object.assign(this,{m,s,tree:s.tree,seen:new Map,free:{},t:9,ham:m.controls.find(c=>c.t==='mallet')});const g=this.bed=new T.Group;g.position.set(...s.p);g.rotation.x=s.rx;m.cab.add(g);
    if(m.parts.show)m.parts.show.visible=false; // set out on the bed only while nobody is playing
    const c=this.bits=new T.InstancedMesh(new T.TetrahedronGeometry(.02),new T.MeshStandardMaterial({roughness:.3}),90);c.frustumCulled=false;c.visible=false;g.add(c);this.fly=[];for(let i=0;i<90;i++){c.setMatrixAt(i,new T.Matrix4().makeScale(0,0,0));c.setColorAt(i,new T.Color(1,1,1))}this.n=0;this.dummy=new T.Object3D}
  take(kind){const l=this.free[kind]??=[];let o=l.pop();if(!o){o=new T.Group;MAKE[kind](o);o.kind=kind;if(!this.tree)o.rotation.x=-this.s.rx-.55;this.bed.add(o)}o.visible=true;return o}
  give(o){o.visible=false;this.free[o.kind].push(o)}
  get live(){const w=this.m.w;if(!this.m.ready||!w)return false;return this.tree?w.__bauble?.state==='play':!w.document.querySelector('#game')?.hidden&&w.document.querySelector('#pauseOverlay')?.hidden}
  // What the game has out right now: a key for each, its kind, its place on the bed, its size and how far out it is
  now(){const w=this.m.w,s=this.s;if(!w)return[];if(this.tree){const W=w.innerWidth,H=w.innerHeight,k=s.h/(H*.82),wide=Math.max(1,H*.82*.6/(W*.5)),big=Math.min(1.2,wide); // on a tall screen the game's tree is slimmer than the one on the bed, so spread it sideways
      return(w.__bauble?.items||[]).filter(o=>!o.dead).map(o=>{const l=o.life-o.age,e=(1-(1-o.pop)**3)*(l<.4?Math.max(0,l/.4):1);return{key:o,kind:o.type,x:(o.x-W/2)*k*wide,y:(H*.49-o.y)*k,r:o.r*k*big,out:e,col:o.col,shake:l<.5}})}
    if(w.document.querySelector('#game')?.hidden)return[];return[...w.document.querySelectorAll('.plot')].map((el,i)=>{const c=el.querySelector('.critter').classList,kind=['rarecat','cat','ghost','gold','pumpkin'].find(k=>c.contains(k));return{key:i,el,kind:kind==='gold'?'goldpumpkin':kind,x:s.at[i][0],y:s.at[i][1],r:s.r,out:el.classList.contains('up')&&kind?1:0,boom:c.contains('boom')}})}
  burst(o){const k={red:o.col,dud:o.col,pumpkin:0xff7a14,goldpumpkin:COL.gold,cat:0x2a2433,rarecat:0x39ff14,ghost:0xdfe6ff}[o.kind]??COL[o.kind],P=o.g.position;this.bits.visible=true;for(let i=0;i<20;i++){const a=Math.random()*6.28,v=.35+Math.random()*.9,j=this.n++%90;this.fly[j]={p:[P.x,P.y,Math.max(.03,P.z)],v:[Math.cos(a)*v,Math.sin(a)*v,.5+Math.random()*1.1],t:0,s:.5+Math.random()*(this.tree?1:1.5)};this.bits.setColorAt(j,new T.Color(i%5?k:0xffffff))}this.bits.instanceColor.needsUpdate=true}
  ray(e){const r=new T.Raycaster;r.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),this.m.C);const R=r.ray.applyMatrix4(this.bed.matrixWorld.clone().invert());R.direction.normalize();return R}
  // the bed under a finger, and the thing on it that the finger is over, if there is one
  find(e){const R=this.ray(e),t=-R.origin.z/R.direction.z;if(!(t>0))return null;const p=R.at(t,new T.Vector3),{w,h}=this.s;let best=null,low=1;for(const o of this.seen.values()){if(o.out<.15||o.gone)continue;const q=Math.sqrt(R.distanceSqToPoint(o.g.position))/(o.r*1.2+(this.m.touch?.022:.01));if(q<low){low=q;best=o}}
    if(!best&&(Math.abs(p.x)>w/2+.04||Math.abs(p.y)>h/2+.06))return null;return{p:best?best.g.position.clone():p,o:best}}
  down(e){if(!this.m.ready)return false;const f=this.find(e);if(!f)return this.live&&this.block(e);this.tip=f.p;this.hit=f.p.clone();this.hr=f.o?f.o.r*(this.tree?1:.8):0;this.t=0;if(f.o&&this.live)this.strike(f.o);if(navigator.vibrate&&this.m.touch)navigator.vibrate(f.o?18:6);return true}
  // While a round is on, the hammer does the smashing: the glass only takes the game's own buttons
  block(e){const g=this.m.glassAt(e.clientX,e.clientY),el=g&&this.m.w.document.elementFromPoint(...g);return !!el&&!el.closest('button:not(.plot),a')}
  strike(o){const w=this.m.w;if(!this.tree){o.el.dispatchEvent(new w.PointerEvent('pointerdown',{bubbles:true,cancelable:true,pointerId:1,pointerType:'mouse',isPrimary:true,button:0,buttons:1,view:w}));if(o.el.querySelector('.boom')&&!o.gone){o.gone=1;o.out=0;this.burst(o)}return}
    // two can sit close enough to share a spot: aim where the game would pick this one
    const B=w.__bauble,L=B.items,i=o.key,over=(a,x,y)=>Math.hypot(a.x-x,a.y-y)<=a.r*(a.type==='coal'?1:1.12)+a.slop,later=L.slice(L.indexOf(i)+1).filter(a=>!a.dead);let at=[i.x,i.y];for(let n=0;n<32&&later.some(a=>over(a,...at));n++){const a=n%16*Math.PI/8,r=i.r*(n<16?.6:1);at=[i.x+Math.cos(a)*r,i.y+Math.sin(a)*r]}B.hit(...at)}
  move(e){const f=this.m.ready&&this.find(e);this.tip=f?f.p:null;return !!f}
  up(){if(this.m.touch)this.tip=null}
  update(dt){const list=this.now(),has=new Set;for(const n of list){has.add(n.key);let o=this.seen.get(n.key);
      if(o&&o.kind!==n.kind){if(!n.kind||n.boom){if(!o.gone){o.gone=1;o.out=0;this.burst(o)}n.out=0;n.kind=o.kind}else{this.give(o.g);this.seen.delete(n.key);o=null}}
      if(!o){if(!n.out||!n.kind)continue;o={...n,out:0,g:this.take(n.kind)};this.seen.set(n.key,o)}
      o.r=n.r;o.x=n.x;o.y=n.y;if(n.out)o.gone=0;o.out=this.tree?n.out:o.gone?0:o.out+Math.max(-dt*9,Math.min(dt*11,n.out-o.out));o.g.tint?.color.set(n.col);
      if(this.tree){o.g.position.set(o.x+(n.shake?Math.sin(this.m.t*70)*.004:0),o.y,o.r*.8*o.out);o.g.scale.setScalar(Math.max(.001,o.r*o.out))}else{o.g.position.set(o.x,o.y+o.r*.15,(o.out*2.05-1.25)*o.r);o.g.scale.setScalar(o.r);o.g.visible=o.out>.02}}
    // whatever left the bed: smashed ones fly apart, the ones that hid just go
    for(const[k,o]of this.seen)if(!has.has(k)){if(this.tree&&k.dead&&!k.gone)this.burst(o);this.give(o.g);this.seen.delete(k)}
    if(this.bits.visible){let any=false;const d=this.dummy;for(let i=0;i<90;i++){const f=this.fly[i];if(!f)continue;f.t+=dt;f.v[2]-=3.6*dt;f.v[1]-=.8*dt;for(let j=0;j<3;j++)f.p[j]+=f.v[j]*dt;const s=f.t>.75?0:f.s*(1-f.t);any||=s>0;d.position.set(...f.p);d.rotation.set(f.t*9+i,f.t*7,i);d.scale.setScalar(s);d.updateMatrix();this.bits.setMatrixAt(i,d.matrix);if(!s)this.fly[i]=null}this.bits.instanceMatrix.needsUpdate=true;this.bits.visible=any}
    this.swing(dt)}
  // The hammer hangs on its hook, waits over the bed under your hand, and comes down where you hit
  swing(dt){const c=this.ham,p=c.p,s=this.s;this.t+=dt;const on=this.t<.24,at=on?this.hit:this.tip,k=on?1-Math.exp(-dt*60):1-Math.exp(-dt*16);let to=c.rest,rx=0,rz=0;if(at){const lift=on?Math.max(0,(this.t-.1)/.14):1,d=on?this.hr:.05;to=new T.Vector3(at.x+(on?0:.07),at.y,d+.06+lift*.2).applyEuler(this.bed.rotation).add(this.bed.position);rx=s.rx+lift*.5;rz=on?0:-.12}
    p.position.lerp(to,k);p.rotation.x+=(rx-p.rotation.x)*k;p.rotation.z+=(rz-p.rotation.z)*k}
  leave(){for(const o of this.seen.values())this.give(o.g);this.seen.clear();this.fly=[];this.bits.visible=false;this.tip=null;this.t=9;this.ham.p.position.copy(this.ham.rest);this.ham.p.rotation.set(0,0,0)}
}
