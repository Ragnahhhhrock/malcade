// RAN Air Wing Arcade: the missions of ranairwing.com, a minute each, flown off HMAS Melbourne and back onto her deck.
// The controls are a stick, a gun button, a button for whatever the mission carries, and a throttle that springs back to cruise.
// You fly freely over the sea. Lining up behind the ship is done for you, and from there it is stick only down to the wires.
// Fuel is the clock. The ship, aircraft and targets are baked from ranairwing.com (see bake/). Metres and seconds; the ship heads along -z.
import {NAME,SAVE,TABLE,W,H} from 'game/config.js';import {MISSIONS} from './missions.js';import {cl,rnd,lerp,ease,wrap} from './kit.js';import * as snd from '../../shooter/sound.js';
import {T,R,S,C,U,sky,ground,city,hills,models,solid,Puffs,Bits,Kit,amb,key} from '../../shooter/gfx.js';import {AZ} from '../../shooter/ui.js';import {hud} from './hud.js';
document.title=NAME.join(' ');document.body.append(R.domElement);const draw=hud(document.body);
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(SAVE+k))??d}catch{return d}},save=(k,v)=>{try{localStorage.setItem(SAVE+k,JSON.stringify(v))}catch{/* private window: not kept */}};
export const G={mode:'title',t:0,t0:0,score:0,n:0,tour:0,lives:3,fuel:60,full:60,table:load('table',TABLE),say:null,pops:[],demo:true,targets:[],gates:[],got:0,passed:0,hits:0,watch:0,found:false,saved:false,thr:.5,fade:0,tank:{},lock:null,tone:0,app:null};
const I={r:0,p:0,thr:.5,gun:false,arm:false},P={x:0,y:200,z:0,h:0,v:170,w:0,g:0,bank:0,cd:0};const M=()=>MISSIONS[G.n];
const fwd=(h=P.h,g=P.g)=>[-Math.sin(h)*Math.cos(g),Math.sin(g),-Math.cos(h)*Math.cos(g)];
// ---- the ship. The angled deck runs from A along D; wires[2] is the one to catch
const DECK=12.2,WHEELS={a4:1.95,s2:1.75},A=[3,100],D=(l=>[-12.5/l,-130/l])(Math.hypot(12.5,130)),WIRE=[22,28,34,40,46],SPOT=[A[0]+D[0]*34,A[1]+D[1]*34],HEAD=Math.atan2(-D[0],-D[1]),SLOPE=.075;
const mesh=n=>new T.Mesh(models[n].geo,solid),ship=new T.Group;ship.add(mesh('ship'));S.add(ship);
{const q=[[-9.5,-107],[9.5,-107],[11.5,-104.5],[12.8,-96],[13.2,-80],[13.2,-33],[17.5,-30],[17.5,6],[13.2,10],[13.2,96],[11.5,104],[-11.5,104],[-13.2,96],[-13.2,72],[-15.5,64],[-21,47],[-21.5,-20],[-19,-32],[-13.2,-40],[-13.2,-80],[-12.8,-96],[-11.5,-104.5]],g=new T.ShapeGeometry(new T.Shape(q.map(p=>new T.Vector2(p[0],-p[1])))).rotateX(-Math.PI/2),p=g.attributes.position;for(let i=0;i<p.count;i++)g.attributes.uv.setXY(i,(p.getX(i)+30)/60,1-(p.getZ(i)+110)/220);
  const t=new T.TextureLoader().load('files/deck.webp');t.anisotropy=8;const d=new T.Mesh(g,new T.MeshLambertMaterial({map:t,side:T.DoubleSide}));d.position.y=DECK+.06;ship.add(d);for(const z of[-74,-86]){const a=mesh('a4b'),w=mesh('a4g');a.position.set(8.2,DECK+WHEELS.a4,z);a.rotation.y=.62;a.add(w);ship.add(a)}
  const k=new Kit;for(const w of WIRE){const x=A[0]+D[0]*w,z=A[1]+D[1]*w;k.bar(0x17191b,[x+D[1]*11,DECK+.14,z-D[0]*11],[x-D[1]*11,DECK+.14,z+D[0]*11],.16)}ship.add(k.mesh())}
// the landing light: a ball that shows high or low
const ball=new T.Mesh(new T.SphereGeometry(1,10,8),new T.MeshBasicMaterial({color:0xffb22e,fog:false})),datum=new T.Mesh(new T.BoxGeometry(9,.5,.3),new T.MeshBasicMaterial({color:0x35ff7a,fog:false})),mirror=new T.Group;mirror.add(ball,datum);mirror.position.set(-24,DECK+2,24);ship.add(mirror);
const foam=(l,w)=>{const g=new T.PlaneGeometry(w,l,1,8).rotateX(-Math.PI/2).translate(0,0,l/2),p=g.attributes.position,c=new Float32Array(p.count*4);for(let i=0;i<p.count;i++){const f=p.getZ(i)/l;p.setX(i,p.getX(i)*(.5+f*.9));c.set([1,1,1,.55*(1-f)],i*4)}g.setAttribute('color',new T.BufferAttribute(c,4));return new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false}))};
const wake=foam(900,26);wake.position.set(0,.5,70);S.add(wake);const bow=foam(230,44);bow.position.set(0,.55,-108);S.add(bow);
const guard=mesh('seaking'),escort=mesh('perth'),oiler=mesh('supply');escort.position.set(-620,0,-300);oiler.position.set(760,0,250);S.add(guard,escort,oiler);const w1=foam(400,16),w2=foam(400,24);w1.position.set(-620,.5,-240);w2.position.set(760,.5,330);S.add(w1,w2);
city.visible=hills.visible=false;C.near=.8;C.far=14000;C.updateProjectionMatrix();sky.scale.setScalar(4);ground.geometry=new T.PlaneGeometry(20000,20000).rotateX(-Math.PI/2);
// ---- the aircraft you fly
const jet=new T.Group,skins={};for(const n of['a4','s2']){const g=new T.Group,b=mesh(n),w=mesh(n+'g'),h=mesh(n+'h');g.add(b,w,h);g.legs=w;g.hook=h;skins[n]=g;jet.add(g)}S.add(jet);
const props=[-1,1].map(s=>{const m=new T.Mesh(new T.CircleGeometry(1.7,20),new T.MeshBasicMaterial({color:0x30363c,transparent:true,opacity:.28,side:T.DoubleSide,depthWrite:false}));m.position.set(s*3.35,.3,-4.7);skins.s2.add(m);return m});
const shadow=new T.Mesh(new T.CircleGeometry(1,18).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0,transparent:true,opacity:.35,depthWrite:false}));S.add(shadow);
const puffs=new Puffs(1300,1e9),shots=new Bits(80,new T.MeshBasicMaterial({blending:T.AdditiveBlending,transparent:true,depthWrite:false}));S.add(puffs.mesh,shots.m);
const pilot=new T.Group;{const k=new Kit;k.put(new T.SphereGeometry(4.6,14,6,0,6.3,0,1.35),0xf2efe6,[0,7,0]);for(const[x,z]of[[1,0],[-1,0],[0,1],[0,-1]])k.bar(0xd8d4c8,[x*4.2,8,z*4.2],[0,.7,0],.07);const c=k.mesh();c.material=solid.clone();c.material.side=T.DoubleSide;pilot.chute=c;pilot.add(mesh('pilot'),c);pilot.visible=false;S.add(pilot)}
// the tanker: another Skyhawk with a hose and basket
const tanker=new T.Group,basket=new T.Group,hose=new T.Mesh(new T.CylinderGeometry(.07,.07,1,6).rotateX(Math.PI/2),new T.MeshLambertMaterial({color:0x15181a}));{const k=new Kit;k.put(new T.CylinderGeometry(.42,.34,4.4,10).rotateX(Math.PI/2),0xd9dde0,[0,-1.3,.4]);tanker.add(mesh('a4b'),k.mesh(),hose);const c=new T.Mesh(new T.CylinderGeometry(1.15,.25,1.5,14,1,true).rotateX(Math.PI/2),new T.MeshLambertMaterial({color:0xf2f2f2,side:T.DoubleSide})),r=new T.Mesh(new T.TorusGeometry(1.15,.12,6,18),new T.MeshBasicMaterial({color:0xff8a32}));r.position.z=.75;basket.add(c,r);tanker.add(basket);S.add(tanker)}
// rings to fly through, and the path down to the deck
const RN=10,hoop=new T.InstancedMesh(new T.TorusGeometry(42,2.6,8,36),new T.MeshBasicMaterial({fog:false}),RN),o3=new T.Object3D,cc=new T.Color;hoop.instanceColor=new T.InstancedBufferAttribute(new Float32Array(RN*3),3);hoop.frustumCulled=false;S.add(hoop);
const gate=[];for(let i=0;i<9;i++){const k=new Kit,s=9;for(const[a,b]of[[[-s,-s*.6,0],[s,-s*.6,0]],[[-s,s*.6,0],[s,s*.6,0]],[[-s,-s*.6,0],[-s,s*.6,0]],[[s,-s*.6,0],[s,s*.6,0]]])k.bar(0x7dff9a,a,b,.45);const m=k.mesh();m.material=new T.MeshBasicMaterial({color:0x7dff9a,transparent:true,opacity:.6,fog:false,depthWrite:false});m.d=140+i*170;gate.push(m);S.add(m)}
const pool={};const take=n=>{const m=(pool[n]||=[]).pop()||mesh(n);m.visible=true;S.add(m);return m},give=(n,m)=>{S.remove(m);pool[n].push(m)};
// ---- smoke, splashes and fire
const smoke=(x,y,z,s=1,c=.85,l=1)=>puffs.add({x,y,z,vx:rnd(-2,2),vy:rnd(0,3),vz:rnd(-2,2),size:1.3*s,grow:4*s,life:rnd(.6,1)*l,r:c,g:c,b:c,a:.55});
function splash(x,z,s=1){for(let i=0;i<14;i++)puffs.add({x:x+rnd(-3,3)*s,y:1,z:z+rnd(-3,3)*s,vx:rnd(-7,7)*s,vy:rnd(10,34)*s,vz:rnd(-7,7)*s,size:rnd(2,4)*s,grow:6*s,life:rnd(.6,1.4),r:.93,g:.97,b:1,a:.8,drag:1.5})}
function blast(x,y,z,s=1){for(let i=0;i<14;i++){const a=rnd(0,6.3),v=rnd(4,22)*s;puffs.add({x,y,z,vx:Math.cos(a)*v,vy:rnd(-6,24)*s,vz:Math.sin(a)*v,size:rnd(4,8)*s,grow:9*s,life:rnd(.35,.8),r:1,g:rnd(.45,.8),b:.18,glow:1,drag:2.4})}for(let i=0;i<10;i++){const a=rnd(0,6.3),v=rnd(3,14)*s;puffs.add({x,y,z,vx:Math.cos(a)*v,vy:rnd(4,18)*s,vz:Math.sin(a)*v,size:rnd(4,7)*s,grow:9*s,life:rnd(1,2.2),r:.17,g:.16,b:.18,a:.8,drag:1.4})}puffs.add({x,y,z,size:16*s,grow:50*s,life:.16,r:1,g:.95,b:.8,glow:1});snd.play('boom',cl(1.1-Math.hypot(x-P.x,z-P.z)/2600,.2,.9),rnd(.8,1.15))}
// ---- setting up a mission. These are what missions.js calls
const bullets=[],stores=[];let hoops=null;
const g={get tank(){return G.tank},get gates(){return G.gates},get got(){return G.got},get passed(){return G.passed},get hits(){return G.hits},get watch(){return G.watch},get found(){return G.found},get saved(){return G.saved},left:()=>G.targets.filter(t=>!t.dead).length,
  target(kind,o){const t={kind,x:0,y:0,z:0,h:0,hp:1,dead:0,s:1,m:take(kind),on:!o.wait,flash:0,next:2,...o};t.max=t.hp;G.targets.push(t);return t},
  from(x,y,z){Object.assign(P,{x,y,z,h:0})},rings(l){G.gates=l.map(([x,y,z],i)=>{const a=l[i-1]||[-7,30,-200],b=l[i+1]||[180,160,2300];return{x,y,z,h:Math.atan2(-(b[0]-a[0]),-(b[2]-a[2]))}})},
  // flies round a circle; sway: how much it climbs, dives and weaves
  orbit(t,cx,cz,R,y,v,a,sway=0){t.v=v;t.upd=(t,dt)=>{if(t.on)a+=v/R*dt;const r=R+Math.sin(G.t*.7+y)*sway;t.x=cx+Math.cos(a)*r;t.z=cz+Math.sin(a)*r;t.y=y+Math.sin(G.t*.9)*sway*.5;const h=Math.atan2(Math.sin(a),-Math.cos(a));t.bank=wrap(h-t.h)<0?-.45:.45;t.h=h};t.upd(t,0)},
  weave(t,x,z,y,h,v){Object.assign(t,{x,y,z,h,v});const h0=h,k=rnd(0,6);t.upd=(t,dt)=>{t.h=h0+Math.sin(G.t*.45+k)*.75;t.bank=Math.cos(G.t*.45+k)*.6;if(t.on){t.x-=Math.sin(t.h)*v*dt;t.z-=Math.cos(t.h)*v*dt;t.y=y+Math.sin(G.t*.6+k)*40}}}};
function wipe(){for(const t of G.targets)give(t.kind,t.m);for(const b of stores)give(b.n,b.m);G.targets=[];stores.length=bullets.length=0;G.gates=[];puffs.clear();G.pops=[]}
function go(m){G.mode=m;G.t0=G.t}
function shout(s,t=2,k=''){G.say={s,t,k,at:G.t}}
function look(){const f=M().sky;for(const n of['top','low','sun','gA','gB'])U[n].value.set(f[n]);U.sunAt.value.set(...f.sunAt);U.night.value=f.night;U.stars.value=0;U.haze.value=f.haze;U.kind.value=0;U.mixk.value=0;S.fog.color.copy(U.low.value);S.fog.near=f.haze*.25;S.fog.far=f.haze*2.1;amb.color.copy(U.top.value).lerp(cc.set(0xffffff),.65);amb.groundColor.set(0x8899a4);amb.intensity=f.rain?1.9:2.2;key.color.copy(U.sun.value);key.intensity=f.rain?1.1:2.1;key.position.set(...f.sunAt).multiplyScalar(100).add(new T.Vector3(0,60,40))}
// at: 'app' starts again from behind the ship, when the mission itself is already done
function mission(n,at){wipe();G.n=n;const m=M();look();Object.assign(G,{got:0,chain:0,passed:0,hits:0,watch:0,found:false,saved:false,out:0,lock:null,tone:0,app:null,tank:{},wire:0,done:at==='app',hold:0,told:{},demoT:0});
  G.full=m.fuel*(1-Math.min(.35,G.tour*.12));G.fuel=at==='app'?Math.max(G.full*.45,G.fuel):G.full;for(const k in skins)skins[k].visible=k===m.ac;I.thr=G.thr=.5;I.gun=I.arm=false;
  Object.assign(P,{x:0,y:200,z:0,h:0,v:cruise(),w:0,g:0,bank:0,cd:0});if(!at)m.setup(g);jet.visible=true;pilot.visible=false;tanker.visible=false;cam=null;
  const s=at||m.start;if(s==='cat')catapult();else if(s==='app')approach();else if(s==='tank')refuel();else go('fly');
  if(!at||m.start==='app'){G.after=G.mode;go('brief')}G.fade=1}
const cruise=()=>M().ac==='s2'?115:170,fast=()=>M().ac==='s2'?165:265,slow=()=>M().ac==='s2'?75:105;
function catapult(){Object.assign(P,{x:-7,y:DECK+WHEELS[M().ac],z:-56,h:0,v:0,g:0});G.shot=0;go('cat')}
function approach(){const s=M().ac==='s2'?54:66;G.app={d:M().easy?1500:M().start==='app'?1900:1300,x:rnd(20,34)*(Math.random()<.5?-1:1),e:rnd(4,9)*(Math.random()<.6?1:-1),vx:0,ve:0,v:s,e0:0};I.thr=.5;go('app')}
function refuel(){G.fuel=M().first;G.tank={x:rnd(9,14)*(Math.random()<.5?-1:1),y:rnd(-7,-4),z:62,conn:false,full:false,vx:0,vy:0,bx:0,by:0,at:[0,330,-2600]};tanker.visible=true;P.v=130;go('tank')}
// ---- weapons
const ANG=(t)=>{const dx=t.x-P.x,dy=t.y-P.y,dz=t.z-P.z,l=Math.hypot(dx,dy,dz),f=fwd();return[Math.acos(cl((dx*f[0]+dy*f[1]+dz*f[2])/l,-1,1)),l]};
let gunT=0,gunS=0,side=1;
function hurt(t,n){if(t.dead||!t.on)return;t.hp-=n;t.flash=.1;if(n>=1)G.hits++;if(!G.demo)G.score+=100;if(t.hp<=0){t.dead=G.t;const big=t.kind==='big';if(t.kind==='sleeve')t.flash=0;blast(t.x,t.y+(t.air?0:3),t.z,big?3:t.air?1.2:1.7);if(!G.demo){const s=big?10000:5000;G.score+=s;pop(t,s.toLocaleString('en'))}if(big)shout('SHE IS SINKING',2);const n=G.targets.find(q=>!q.on);if(n)n.on=true}}
const pop=(t,s,c)=>{const v=V.set(t.x,t.y+8,t.z).project(C);G.pops.push({x:cl((v.x+1)/2*W,120,W-120),y:cl((1-v.y)/2*H,150,H-200),t:0,s,c})};
function guns(dt){gunT-=dt;if(!I.gun||M().ac==='s2'||G.mode!=='fly')return;while(gunT<=0){gunT+=.055;side=-side;let t=null,m=.1;for(const q of G.targets){if(q.dead||!q.on||q.find||q.watch)continue;const[a,l]=ANG(q);if(l<950&&a<Math.max(.075,q.r/l*1.4)&&a<m+.05){m=a;t=q}}
    const f=fwd(),L=t?Math.hypot(t.x-P.x,t.y-P.y,t.z-P.z):800,to=t?[t.x+rnd(-3,3),t.y+rnd(-2,2),t.z+rnd(-3,3)]:[P.x+f[0]*L+rnd(-6,6),P.y+f[1]*L+rnd(-6,6),P.z+f[2]*L+rnd(-6,6)],c=Math.cos(P.h),s=-Math.sin(P.h);bullets.push({a:[P.x+side*1.2*c+f[0]*5,P.y-.4,P.z+side*1.2*s+f[2]*5],b:to,t:0,l:Math.max(.12,L/1500),q:t})}
  if((gunS-=dt)<0){gunS=.12;if(!G.demo){snd.play('gun',.5,.5);snd.beep(95,.06,.12,'sawtooth',60)}}}
// where a rocket or bomb let go now would come down
const GRAV=18,muzzle=()=>{const f=fwd(),k=P.v+(M().arm==='rkt'?380:0);return[f[0]*k,f[1]*k,f[2]*k]};
// close is good enough: anything released with the sight near a target is nudged onto it
const LEN=()=>M().arm==='bomb'?85:65,onto=i=>{const q=near(i[0],i[2],LEN());return q&&q[1]};
function aimed(){const v=muzzle(),i=impact(),t=onto(i);if(t){v[0]+=(t.x-i[0])/i[3];v[2]+=(t.z-i[2])/i[3]}return v}
function impact(){const v=muzzle(),t=(v[1]+Math.sqrt(v[1]*v[1]+2*GRAV*Math.max(P.y,1)))/GRAV;return[P.x+v[0]*t,0,P.z+v[2]*t,t]}
function arm(first){const k=M().arm;if(!k||G.mode!=='fly'||P.cd>0)return;const f=fwd(),c=Math.cos(P.h),s=-Math.sin(P.h);side=-side;
  const drop=(n,v,o)=>stores.push({n,m:take(n),x:P.x+side*2*c,y:P.y-1.4,z:P.z+side*2*s,v,t:0,...o});
  if(k==='rkt'){P.cd=.17;drop('rkt',aimed(),{});snd.play('whoosh',.45,1.3)}else if(k==='bomb'&&first){P.cd=.45;drop('bomb',aimed(),{});if(!G.demo)snd.beep(240,.1,.1,'triangle',120)}
  else if(k==='aim'&&first){if(!G.lock||G.tone<.6){if(!G.demo){shout(G.lock?'WAIT FOR LOCK':'NO TARGET AHEAD',.9);snd.beep(180,.12,.1)}return}P.cd=.8;drop('aim9',[f[0]*(P.v+60),f[1]*P.v,f[2]*(P.v+60)],{q:G.lock});snd.play('whoosh',.7);G.tone=0}
  else if(k==='torp'&&first){if(P.y>130){if(!G.demo){shout('TOO HIGH. GO LOWER',1.2,'warn');snd.beep(180,.12,.1)}return}P.cd=1.6;drop('torp',[f[0]*P.v*.8,-6,f[2]*P.v*.8],{});if(!G.demo)snd.beep(200,.12,.1,'triangle',90)}}
const V=new T.Vector3,near=(x,z,k)=>G.targets.filter(t=>!t.dead&&t.on&&!t.air).map(t=>[Math.hypot(t.x-x,t.z-z)-(t.kind==='big'?32:0),t]).filter(a=>a[0]<k).sort((a,b)=>a[0]-b[0])[0];
function flyStores(dt){for(const b of stores){b.t+=dt;const v=b.v;
    if(b.n==='aim9'){const q=b.q;if(q&&!q.dead){const d=[q.x-b.x,q.y-b.y,q.z-b.z],l=Math.hypot(...d),s=Math.min(620,P.v+90+b.t*420);for(let i=0;i<3;i++)v[i]+=(d[i]/l*s-v[i])*Math.min(1,dt*7);if(l<16+s*dt){hurt(q,99);b.gone=1}}for(let i=0;i<2;i++)smoke(b.x-v[0]*dt*i/2,b.y-v[1]*dt*i/2,b.z-v[2]*dt*i/2,.7,.95);if(b.t>5)b.gone=1}
    else if(b.run){const q=near(b.x,b.z,650);if(q){const t=q[1],h=Math.atan2(t.x-b.x,t.z-b.z);v[0]=Math.sin(h)*62;v[2]=Math.cos(h)*62;if(q[0]<9){splash(b.x,b.z,2.4);hurt(t,9);b.gone=1}}if(Math.random()<dt*30)puffs.add({x:b.x,y:.8,z:b.z,size:1.4,grow:2.5,life:1.4,r:.95,g:.98,b:1,a:.6});if(b.run<G.t-11){b.gone=1}}
    else v[1]-=GRAV*dt;
    b.x+=v[0]*dt;b.y+=v[1]*dt;b.z+=v[2]*dt;if(b.n==='rkt')smoke(b.x,b.y,b.z,.5,.95,.7);
    if(b.y<=0&&!b.run&&b.n!=='aim9'){if(b.n==='torp'){b.run=G.t;b.y=-1.4;v[1]=0;splash(b.x,b.z,.7);if(!near(b.x,b.z,650)&&!G.demo)shout('TOO FAR AWAY',1.2)}else{const bomb=b.n==='bomb',q=near(b.x,b.z,bomb?38:27);b.gone=1;if(q){hurt(q[1],bomb?4:1);blast(b.x,3,b.z,bomb?1.5:.6)}else{splash(b.x,b.z,bomb?2:.8);if(bomb)snd.play('boom',.45,.8)}}}
    b.m.position.set(b.x,b.y,b.z);V.set(b.x-v[0],b.y-v[1],b.z-v[2]);b.m.lookAt(V)}
  for(let i=stores.length;i--;)if(stores[i].gone){give(stores[i].n,stores[i].m);stores.splice(i,1)}
  shots.begin();for(let i=bullets.length;i--;){const b=bullets[i];b.t+=dt;if(b.t>=b.l){if(b.q){hurt(b.q,b.q.air?1:.12);puffs.add({x:b.b[0],y:b.b[1],z:b.b[2],size:1.6,life:.1,r:1,g:.85,b:.4,glow:1})}else if(b.b[1]<4)splash(b.b[0],b.b[2],.25);bullets.splice(i,1);continue}const k=b.t/b.l,p=b.a.map((v,n)=>lerp(v,b.b[n],k));shots.put(...p,.16,.16,9,[1,.8,.3],V.set(...b.b))}
  for(const f of flak){f.t-=dt;shots.put(lerp(f.x,f.a.x,f.t/f.l),lerp(f.y,f.a.y+12,f.t/f.l),lerp(f.z,f.a.z,f.t/f.l),.5,.5,14,[1,.4,.2],V.set(f.x,f.y,f.z));if(f.t<=0){f.gone=1;const d=Math.hypot(f.x-P.x,f.y-P.y,f.z-P.z);for(let i=0;i<4;i++)smoke(f.x+rnd(-3,3),f.y+rnd(-3,3),f.z+rnd(-3,3),2,.13,1.6);puffs.add({x:f.x,y:f.y,z:f.z,size:7,life:.12,r:1,g:.6,b:.2,glow:1});if(!G.demo)snd.play('boom',.3,1.7);if(d<16&&G.mode==='fly'){shake=.8;jolt=.3;G.fuel-=4;G.red=1;if(!G.demo)shout('HIT! LOSING FUEL',1.4,'warn')}}}
  for(let i=flak.length;i--;)if(flak[i].gone)flak.splice(i,1);shots.end()}
const flak=[];
function moveTargets(dt){for(const t of G.targets){if(t.upd)t.upd(t,dt);t.flash=Math.max(0,t.flash-dt);
    if(t.dead){const e=G.t-t.dead;if(t.air){t.vy=(t.vy||0)-26*dt;t.y+=t.vy*dt;t.spin=(t.spin||0)+dt*5;if(t.y>0&&Math.random()<dt*40)smoke(t.x,t.y,t.z,1.6,.2);if(t.y<0&&!t.sunk){t.sunk=1;splash(t.x,t.z,1.6)}}else{t.sink=(t.sink||0)+dt*(t.kind==='big'?3.4:2.4);if(e<7&&Math.random()<dt*14)smoke(t.x+rnd(-6,6),5,t.z+rnd(-6,6),3,.2,1.8)}}
    else if(t.kind==='big'&&t.find&&Math.random()<dt*9)smoke(t.x,22,t.z,3.4,.3,3);
    if(t.flak&&!t.dead&&G.mode==='fly'){const d=Math.hypot(t.x-P.x,t.z-P.z);if(d<2700&&d>800&&(t.next-=dt)<0){t.next=.62-Math.min(.2,G.tour*.06);const l=.5+d/1500,f=fwd(),s=15+Math.abs(P.w)*46+Math.abs(P.g)*22;flak.push({a:t,x:P.x+f[0]*P.v*l+rnd(-s,s),y:P.y+f[1]*P.v*l+rnd(-s,s),z:P.z+f[2]*P.v*l+rnd(-s,s),t:l,l})}}
    t.m.position.set(t.x,t.y+(t.air?0:Math.sin(G.t*.8+t.x)*.5-(t.sink||0)),t.z);t.m.rotation.set(t.sink?-t.sink*.012:0,t.h+(t.spin||0),(t.bank||0)+(t.sink?t.sink*.02:0)+(t.spin||0),'YXZ');t.m.scale.setScalar(t.s);t.m.visible=t.on&&t.y>-30&&(t.sink||0)<30}}
function seek(dt){if(M().arm!=='aim'||G.mode!=='fly'){G.lock=null;return}let b=null,m=.3;for(const t of G.targets){if(t.dead||!t.on||!t.air)continue;const[a,l]=ANG(t);if(l<1500&&l>60&&a<m&&Math.abs(wrap(t.h-P.h))<1.35){m=a;b=t}}if(b!==G.lock){G.lock=b;G.tone=0}if(b){const was=G.tone;G.tone+=dt;if(!G.demo&&(G.tone>.6?(G.t%.12<dt):(G.t%.3<dt)))snd.beep(G.tone>.6?1500:760,.06,.07);if(was<=.6&&G.tone>.6&&!G.demo)snd.beep(1900,.15,.1)}}
// ---- flying
let shake=0,jolt=0,cam=null;const once=(k,when,f)=>{if(when&&!G.told[k]){G.told[k]=1;f()}},auto=()=>G.demo||window.__ai;
function fly(dt){let r=cl(I.r,-1,1),p=cl(I.p,-1,1);if(auto())[r,p]=brain();const e=G.t-G.t0;G.thr=I.thr;
  // left alone, the throttle settles you in behind whatever you are chasing
  let calm=0;if(Math.abs(G.thr-.5)<.12)for(const t of G.targets)if(t.air&&!t.dead&&t.on){const[a,l]=ANG(t);if(a<.5&&l<700)calm=cl(t.v+(l-260)*.18,100,cruise())}
  P.v+=((calm?calm:G.thr>.5?lerp(cruise(),fast(),G.thr*2-1):lerp(slow(),cruise(),G.thr*2))-P.v)*Math.min(1,dt*(P.v<60?2:.9));
  const agile=M().ac==='s2'?.5:.62;P.w+=(-r*agile-P.w)*Math.min(1,dt*3.4);let up=p*.44;if(P.y<45&&up<0)up*=cl((P.y-14)/31,0,1);if(P.y>620&&up>0)up*=cl((700-P.y)/80,0,1);if(e<1.4&&M().start==='cat'&&!G.passed)up=Math.max(up,.16);
  P.g+=(up-P.g)*Math.min(1,dt*3);P.h+=P.w*dt;const f=fwd();P.x+=f[0]*P.v*dt;P.y=Math.max(12,P.y+f[1]*P.v*dt);P.z+=f[2]*P.v*dt;P.bank+=(-r*1.05-P.bank)*Math.min(1,dt*4.5);
  P.cd-=dt;if(I.arm&&M().arm==='rkt')arm(false);guns(dt);seek(dt);
  if(M().fail&&e>M().fail&&!G.out){G.out=G.t;shake=.6;snd.play('boom',.7,1.4)}
  if(G.out)return;
  // rings
  const n=G.gates[G.passed];if(n){const nx=-Math.sin(n.h),nz=-Math.cos(n.h),d=(P.x-n.x)*nx+(P.z-n.z)*nz,was=n.was??-1;n.was=d;const m=Math.hypot(P.x-n.x,P.y-n.y,P.z-n.z);if(d>=0&&was<0&&m<48){n.ok=1;G.got++;G.chain++;G.passed++;const s=500*G.chain;if(!G.demo){G.score+=s;G.pops.push({x:W/2+130,y:H/2-40,t:0,s:'+'+s});snd.beep(600+G.chain*90,.1,.1,'triangle');snd.beep(900+G.chain*135,.16,.08,'triangle')}}else if(d>=0&&m<420||d>420){G.passed++;G.chain=0;if(!G.demo)shout('MISSED THE RING',1)}}
  for(const t of G.targets){const d=Math.hypot(t.x-P.x,t.z-P.z);if(t.find&&!t.seen&&d<420&&P.y<260){t.seen=1;t.tag=t.find===2?'IMPALA PRINCESS':t.who;if(t.find===2)G.found=true;if(!G.demo){shout(t.who,2.2);G.score+=t.find===2?10000:2000;snd.tune(t.find===2?[[660,0,.1],[880,.1,.1],[1320,.2,.25]]:[[520,0,.1],[390,.12,.15]])}}}
  const w=G.targets.filter(t=>t.watch);if(w.length){const d=Math.min(...w.map(t=>Math.hypot(t.x-P.x,t.z-P.z)));G.range=d;G.near=d<420?'TOO CLOSE':d>1300?'':'WATCHING';if(G.near==='WATCHING'){const a=Math.floor(G.watch);G.watch+=dt;if(!G.demo){G.score+=Math.round(dt*600);if(Math.floor(G.watch)>a)snd.beep(880,.05,.06)}}else if(G.near==='TOO CLOSE')once('close'+Math.floor(G.t/3),true,()=>!G.demo&&shout('TOO CLOSE. BACK OFF',1.5,'warn'))}
  if(!G.done&&M().tick(g)){G.done=true;G.hold=M().land?1.8:2.2;if(!G.demo){if(!M().fail)shout(M().land?'GOOD WORK. BACK TO THE SHIP':'MISSION COMPLETE',2.2);snd.tune([[523,0,.12],[659,.12,.12],[784,.24,.2]])}}
  if(G.done&&(G.hold-=dt)<0){if(M().land){for(const t of G.targets)give(t.kind,t.m);G.targets=[];for(const b of stores)give(b.n,b.m);stores.length=flak.length=0;approach();G.fade=1;cam=null}else win()}}
// the wrong moment to have an engine failure
function bail(dt){const e=G.t-G.out;P.v=Math.max(62,P.v-dt*20);P.g+=((e<1.2?-.02:-.13)-P.g)*Math.min(1,dt*2);if(Math.random()<dt*30)smoke(P.x,P.y,P.z,1.4,.2);if(!G.demo&&(G.t%.25<dt))snd.beep(900,.1,.1,'square',500);if(G.demo&&e>1)return eject();if(window.__ai&&e>.8)return eject();if(P.y<14||e>3.2){G.out=0;splash(P.x,P.z,3);lose('TOO LATE TO EJECT')}}
function eject(){const e=G.t-G.out;G.out=0;G.bonus1=Math.round(cl(3.4-e,.2,3)*4000/100)*100;const f=fwd();pilot.p={x:P.x,y:P.y+3,z:P.z,vx:f[0]*22,vy:46,vz:f[2]*22};pilot.visible=true;pilot.chute.visible=false;snd.play('whoosh',.9,.8);shake=.8;for(let i=0;i<12;i++)smoke(P.x+rnd(-1,1),P.y+2,P.z+rnd(-1,1),1.6,.95);P.w=rnd(-.2,.2);go('eject')}
function hang(dt){const e=G.t-G.t0,q=pilot.p,f=fwd();if(jet.visible){P.g+=(-.5-P.g)*dt;P.bank+=dt*.5;P.x+=f[0]*P.v*dt;P.y+=f[1]*P.v*dt;P.z+=f[2]*P.v*dt;if(P.y<0){jet.visible=false;splash(P.x,P.z,3.4);snd.play('boom',.8,.7)}}
  const open=e>1.1;if(open&&!pilot.chute.visible){pilot.chute.visible=true;if(!G.demo){snd.play('whoosh',.5,.6);shout('GOOD CHUTE!',1.6)}}q.vy=open?q.vy+(-7-q.vy)*Math.min(1,dt*3):q.vy-26*dt;const k=Math.exp(-dt*(open?1.6:.4));q.vx*=k;q.vz*=k;q.x+=q.vx*dt;q.y=Math.max(2,q.y+q.vy*dt);q.z+=q.vz*dt;pilot.position.set(q.x,q.y,q.z);pilot.rotation.set(Math.sin(G.t*1.7)*.12*open,0,Math.sin(G.t*1.3)*.14*open);if(e>5.6){G.saved=G.done=true;win()}}
// ---- the basket behind the tanker: everything is measured from the tanker, z is how far the probe is behind the basket
function refuelling(dt){let r=cl(I.r,-1,1),p=cl(I.p,-1,1);const q=G.tank;if(auto()){r=cl((q.bx-q.x)/3-q.vx/6,-1,1);p=cl((q.by-q.y)/3-q.vy/6,-1,1)}G.thr=I.thr;const k=G.t,s=(q.conn?1:.8)*(1+G.tour*.25);q.bx=Math.sin(k*.8)*s+Math.sin(k*1.9)*.35;q.by=Math.sin(k*1.1+1)*s*.7;
  q.vx+=(r*9-q.vx)*Math.min(1,dt*3);q.vy+=(p*7.5-q.vy)*Math.min(1,dt*3);q.x=cl(q.x+q.vx*dt+Math.sin(k*2.7)*.4*dt,-22,22);q.y=cl(q.y+q.vy*dt,-16,9);const shut=q.back>0?-9:(G.thr>.5?lerp(6,17,G.thr*2-1):lerp(-8,6,G.thr*2)),off=Math.hypot(q.x-q.bx,q.y-q.by);q.back=(q.back||0)-dt;q.shut=shut;q.off=off;
  if(!q.conn){q.z-=shut*dt;if(q.z>80)q.z=80;if(q.z<=0){if(off>2.2){q.back=1.6;if(!G.demo){shout('MISSED THE BASKET',1.3);snd.beep(200,.15,.1)}}else if(shut>11){q.back=2;shake=.4;if(!G.demo){shout('TOO FAST. EASE OFF',1.4,'warn');snd.play('boom',.3,2)}}else{q.conn=true;q.z=0;shake=.25;if(!G.demo){shout('CONTACT! HOLD IT THERE',1.8);G.score+=2000;snd.tune([[660,0,.1],[990,.1,.15]])}}}}
  else if(!q.full){q.z=0;G.fuel=Math.min(G.full,G.fuel+dt*(G.full-M().first)/6.5+dt);if(!G.demo&&(G.t%.4<dt))snd.beep(500+G.fuel/G.full*600,.05,.06);if(off>3.6){q.conn=false;q.back=1.2;if(!G.demo)shout('SLIPPED OUT. TRY AGAIN',1.4,'warn')}if(G.fuel>=G.full-.6){q.full=true;G.fuel=G.full;G.done=true;G.hold=2;if(!G.demo){G.score+=8000;shout('TANKS FULL. BACK TO THE SHIP',2.2);snd.tune([[523,0,.12],[659,.12,.12],[784,.24,.2]])}}}
  else{q.z+=9*dt;q.y-=2*dt;if((G.hold-=dt)<0){tanker.visible=false;approach();G.fade=1;cam=null;return}}
  const a=q.at;a[2]-=130*dt;tanker.position.set(...a);tanker.rotation.z=Math.sin(k*.5)*.03;basket.position.set(q.bx,-1.9+q.by,17);hose.position.set(q.bx/2,-1.6+q.by/2,10);hose.scale.z=14.4;hose.rotation.set(-q.by/16,q.bx/16,0);
  P.x=a[0]+q.x-.62;P.y=a[1]-1.9+q.y+.05;P.z=a[2]+17+6.7+q.z;P.h=0;P.g=q.vy*.012;P.w=0;P.v=130;P.bank+=(-r*.22-P.bank)*Math.min(1,dt*4)}
// ---- down to the deck. d: metres to the wire you want, x: right of the line, e: above the path
const heave=(t=G.t)=>{const s=M().sea*(1+G.tour*.25);return(Math.sin(t*.62)*1.5+Math.sin(t*.97+1)*.8)*s};
function landing(dt){const a=G.app,w=M().ac;let r=cl(I.r,-1,1),p=cl(I.p,-1,1);if(auto()){r=cl(-a.x/9-a.vx/10,-1,1);p=cl(-a.e/3.5-a.ve/6,-1,1)}G.thr=.5;const s=M().sea*(1+G.tour*.3),t=G.t,close=cl(a.d/500,.25,1);
  // the wind pushes, more in bad weather; on the first flight the aircraft helps
  const gx=(Math.sin(t*.7)*2.4+Math.sin(t*1.7+2)*1.5)*s*2.1,ge=(Math.sin(t*.9+4)*1.6+Math.sin(t*2.1)*1)*s*1.7,help=M().easy?.16:.05;
  a.vx+=(r*15+gx-a.x*help-a.vx)*Math.min(1,dt*3);a.ve+=(p*8.5+ge-a.e*help-a.ve)*Math.min(1,dt*3.2);a.x+=a.vx*dt;a.e=Math.max(-(a.d*SLOPE+8),a.e+a.ve*dt);a.d-=a.v*dt;P.bank+=(-r*.38-a.vx*.008-P.bank)*Math.min(1,dt*4);P.g+=(p*.1+.06-P.g)*Math.min(1,dt*4);P.w=0;
  place();const lim=2.2+a.d*.012,ln=4+a.d*.03;G.ball=cl(a.e/lim/2.2,-1,1);
  if(!G.demo&&a.d>90){a.call=(a.call||.8)-dt;if(a.call<0){a.call=1.7;const c=a.e<-lim?['TOO LOW. PULL BACK','warn']:a.e>lim?['TOO HIGH. PUSH FORWARD']:a.x>ln?['COME LEFT']:a.x<-ln?['COME RIGHT']:['LOOKING GOOD'];shout(c[0],1.3,c[1]);snd.beep(c[1]?420:c[0]==='LOOKING GOOD'?880:640,.07,.07)}}
  if(a.d<44){const h=a.e-(heave()-heave(t-.6))*.5;if(Math.abs(a.x)>10.5||h>5.2)return round(Math.abs(a.x)>10.5?'OUT OF LINE':'TOO HIGH');if(h<-3.7){blast(P.x,P.y,P.z,2);return lose('HIT THE STERN')}
    G.wire=h<-2.2?1:h<-1.1?2:h<1.3?3:h<2.9?4:5;a.sink=a.e;a.at=34-WIRE[G.wire-1];go('trap');G.stop=0}}
function place(){const a=G.app,k=a.d,hv=heave()*cl(1-(k-40)/900,0,1);P.x=SPOT[0]-D[0]*k-D[1]*a.x;P.z=SPOT[1]-D[1]*k+D[0]*a.x;P.y=DECK+WHEELS[M().ac]+Math.max(0,k)*SLOPE+a.e+hv;P.h=HEAD;P.v=a.v}
function round(why){if(G.demo)return demo();shout(why+'. GO AROUND',2.4,'warn');snd.beep(300,.4,.12,'sawtooth',200);G.wave=1;go('round')}
function trapped(dt){const a=G.app,e=G.t-G.t0;if(!G.stop){a.e=lerp(a.sink,0,ease((44-a.d)/(44-a.at)))-Math.max(0,a.d)*SLOPE*0;if(a.d<=a.at){G.stop=G.t;shake=.9;jolt=.3;snd.play('boom',.6,1.5);snd.beep(1300,.35,.09,'sawtooth',260);for(let i=0;i<8;i++)smoke(P.x+rnd(-2,2),P.y-1.6,P.z+rnd(-2,2),.9,.9)}a.d-=a.v*dt}else{a.v=Math.max(0,a.v-dt*(20+a.v*1.15));a.d-=a.v*dt;a.e=0}
  P.bank*=Math.exp(-dt*6);P.g+=((G.stop?0:.06)-P.g)*Math.min(1,dt*7);a.x*=Math.exp(-dt*.8);place();if(a.d<0)P.y=DECK+WHEELS[M().ac]+heave();if(G.stop&&G.t-G.stop>1.7)win()}
function goAround(dt){const a=G.app,e=G.t-G.t0;a.v+=dt*24;a.e+=dt*(6+e*12);a.d-=a.v*dt;P.g+=(.24-P.g)*Math.min(1,dt*3);P.bank*=Math.exp(-dt*3);place();if(e>2.6){approach();G.app.d=1050;G.fade=1;cam=null}}
function launch(dt){let on=I.thr>.8||auto()&&G.t-G.t0>1.2;if(!G.shot&&on){G.shot=G.t;snd.play('whoosh',.8,.5);if(!G.demo)shout('FULL POWER',.7)}if(!G.shot&&!G.demo&&G.t-G.t0>14)G.shot=G.t;
  G.thr=G.shot?1:Math.max(.2,I.thr);if(G.shot&&G.t-G.shot>.75){if(!P.v){snd.play('boom',.8,.7);snd.play('whoosh',1,.7);shake=1}P.v=Math.min(78,P.v+dt*58);P.z-=P.v*dt;if(Math.random()<dt*26)smoke(P.x+rnd(-.5,.5),DECK+.5,P.z+rnd(0,4),.35,.97,.6)}
  P.y=DECK+WHEELS[M().ac]+heave()*.6;P.g=0;if(P.z<-113){go('fly');P.g=.05;I.thr=I.thr>.8?I.thr:.5}}
// ---- won and lost
function win(){if(G.demo)return demo();const m=M(),row=[];if(m.gates||G.gates.length)row.push([`Rings ${G.got} of ${G.gates.length}`,G.got===G.gates.length?10000:G.got*500]);if(m.fail)row.push(['Quick thinking',G.bonus1]);row.push(['Fuel left',Math.round(G.fuel/G.full*80)*100]);if(m.land)row.push([['','1 wire: too low','2 wire: fair','3 wire: OK!','4 wire: fair','5 wire: too high'][G.wire],[0,2000,6000,12000,6000,2000][G.wire]]);
  G.rows=row;G.star=m.land?[0,1,2,3,2,1][G.wire]:G.fuel>G.full*.4?3:G.fuel>G.full*.2?2:1;if(m.fail)G.star=G.bonus1>8000?3:G.bonus1>4000?2:1;G.bonus=row.reduce((a,b)=>a+b[1],0)*(1+G.tour);G.paid=0;go('win');snd.tune([[523,0,.15],[659,.15,.15],[784,.3,.15],[1047,.45,.5]])}
function lose(why){if(['lost','win'].includes(G.mode))return;if(G.demo)return demo();G.why=why;jolt=.4;shake=1;G.lives--;I.gun=I.arm=false;jet.visible=false;G.again=G.done&&M().land?'app':'';go('lost');snd.beep(220,.5,.14,'sawtooth',110)}
function begin(cont){G.demo=false;G.score=0;G.lives=3;if(!cont){G.n=0;G.tour=0}G.out=0;flak.length=0;mission(G.n);snd.music(true)}
let next=0;const SHOW=[2,0,4,12,3,1,5];function demo(){G.demo=true;G.tour=0;G.out=0;flak.length=0;const n=SHOW[next++%SHOW.length];mission(n,n===0?'app':undefined);G.demoT=G.t;if(G.mode==='brief')go(G.after)}
function start(){snd.wake();if(G.demo||G.mode==='title')return begin();if(G.mode==='over'){if(G.t-G.t0>.8)begin(true);return}if(G.mode==='name')return letter();if(G.mode==='brief'){if(G.t-G.t0>.5)G.t0=G.t-9;return}if(G.mode==='paused'){G.mode=G.was;snd.music(true);return}if(['cat','fly','tank','app'].includes(G.mode)){G.was=G.mode;G.mode='paused';snd.music(false);snd.engine(0,false)}}
let rep=0;function letter(){const n=G.name;if(n.i<2){n.i++;snd.beep(900,.08);return}n.done=1;G.table.splice(n.rank,0,[n.s.map(i=>AZ[i]).join(''),G.score]);G.table.length=5;save('table',G.table);snd.tune([[660,0,.12],[880,.12,.12],[1320,.24,.3]]);G.last=n.rank;go('table')}
function naming(dt){rep-=dt;const n=G.name,p=I.p,r=I.r;if(Math.abs(p)<.4&&Math.abs(r)<.4){rep=0;return}if(rep>0)return;rep=.16;snd.beep(600,.03,.07);if(Math.abs(p)>Math.abs(r))n.s[n.i]=(n.s[n.i]+(p>0?1:AZ.length-1))%AZ.length;else n.i=cl(n.i+Math.sign(r),0,2)}
function press(k){snd.wake();if(k==='start')return start();if(G.demo||G.mode==='title')return begin();if(G.mode==='name')return letter();if(G.mode==='brief')return start();if(G.out)return eject();if(k==='arm'){I.arm=true;arm(true)}}
// flies the demo, and tests every mission
function brain(){const m=M();let q=null;I.gun=false;const steer=(x,y,z)=>{const dx=x-P.x,dz=z-P.z,e=wrap(Math.atan2(-dx,-dz)-P.h);return[cl(-e*2.6-P.w*-.3,-1,1),cl(Math.atan2(y-P.y,Math.hypot(dx,dz))/.44*(Math.abs(e)<.8?1:.3),-1,1),e]};
  const n=G.gates[G.passed];if(n)return steer(n.x,n.y,n.z);const l=G.targets.filter(t=>!t.dead&&t.on&&!(t.find&&t.seen));if(!l.length)return steer(P.x-Math.sin(P.h)*900,200,P.z-Math.cos(P.h)*900);q=l.map(t=>[Math.hypot(t.x-P.x,t.z-P.z),t]).sort((a,b)=>a[0]-b[0])[0];const d=q[0],t=q[1];
  if(t.watch)return d<650?[1,0]:steer(t.x,160,t.z);if(t.find)return steer(t.x,130,t.z);
  if(t.air){const k=d/(P.v+60)*.5,a=steer(t.x-Math.sin(t.h)*115*k,t.y,t.z-Math.cos(t.h)*115*k);I.gun=!m.arm&&Math.abs(a[2])<.12&&d<900;I.thr=d>700?1:d<300?.2:.5;if(G.tone>.65&&Math.random()<.1)arm(true);return a}
  if(t.sub){if(P.y<125&&d<520&&d>180&&Math.random()<.05)arm(true);return steer(t.x,d<1400?90:140,t.z)}
  const i=impact(),along=(t.x-P.x)*-Math.sin(P.h)+(t.z-P.z)*-Math.cos(P.h);
  const s=steer(t.x,m.arm==='rkt'?300:220,t.z),i2=(i[0]-P.x)*-Math.sin(P.h)+(i[2]-P.z)*-Math.cos(P.h);if(d<650&&Math.abs(s[2])>.9)return[0,.3];
  if(m.arm==='rkt'){I.arm=!!onto(i);if(along>200&&d<1300)s[1]=cl(P.g/.44+(along-i2)/90,-1,1);return s}
  if(onto(i))arm(true);return t.flak&&d>1500?[cl(s[0]+Math.sin(G.t*1.5)*.6,-1,1),s[1]]:s}
// ---- where everything is drawn from
function pose(dt){const hv=heave();ship.position.y=hv*.55;ship.rotation.set(Math.sin(G.t*.62+.6)*.006*M().sea,0,Math.sin(G.t*.5)*.012*M().sea);
  guard.position.set(70,48+Math.sin(G.t*.8)*2,150);guard.rotation.set(0,.05,Math.sin(G.t)*.02);escort.position.y=Math.sin(G.t*.7)*.8;oiler.position.y=Math.sin(G.t*.6+1)*.6;
  if(G.mode==='eject'&&G.t-G.t0>1.6){const k=ease((G.t-G.t0-1.6)/3.4),q=pilot.p;guard.position.set(lerp(q.x+260,q.x+9,k),q.y+lerp(60,24,k),lerp(q.z+260,q.z+4,k));guard.rotation.y=lerp(.8,.2,k)}
  jet.position.set(P.x,P.y,P.z);jet.rotation.set(P.g*.95,P.h+P.w*.12,P.bank,'YXZ');const at=G.mode==='brief'?G.after:G.mode,hook=['app','trap','round'].includes(at)||at==='win'&&!!G.wire,down=hook||at==='cat'||M().start==='cat'&&G.mode==='fly'&&G.t-G.t0<1.6;for(const k in skins){skins[k].legs.visible=down;skins[k].hook.visible=hook}
  for(const p of props)p.rotation.z+=dt*30;
  if(jet.visible&&Math.abs(P.bank)>.75&&Math.random()<dt*50&&G.mode==='fly'){const c=Math.cos(P.h)*Math.cos(P.bank),s=-Math.sin(P.h)*Math.cos(P.bank),k=M().ac==='s2'?10.8:4.1;for(const q of[-1,1])puffs.add({x:P.x+q*k*c,y:P.y+q*k*Math.sin(P.bank),z:P.z+q*k*s,size:.25,grow:.7,life:.5,r:1,g:1,b:1,a:.4})}
  const deck=Math.abs(P.x)<14&&Math.abs(P.z)<106||G.mode==='trap',sy=deck?DECK+.2+ship.position.y:.8,hh=P.y-sy,k=M().ac==='s2'?9:4;shadow.position.set(P.x,sy,P.z);shadow.scale.set(k,1,k);shadow.material.opacity=cl(.42-hh*.0013,0,.42);shadow.visible=jet.visible;
  const lhm=G.mode==='brief'?G.after:G.mode,zoom=G.mode==='tank'?[14,3.4,0]:['app','trap','round'].includes(G.mode)||G.mode==='brief'&&G.after==='app'?[22,8,.05]:M().ac==='s2'?[31,8,0]:/rkt|bomb/.test(M().arm)&&lhm!=='cat'?[27,11,.07]:[22,5.4,0];if(!cam)cam={h:P.h,g:P.g,y:P.y,b:0,z:zoom[0]};const q=Math.min(1,dt*4.2);cam.h+=(P.h-cam.h)*q;cam.g+=(P.g-cam.g)*q;cam.b+=(P.bank*.3-cam.b)*q;cam.z+=(zoom[0]+(P.v-cruise())*.02*(G.mode==='fly')-cam.z)*q;
  shake=Math.max(0,shake-dt*1.5);const n=shake*shake*1.2+(M().sky.rain?.05:0);const ch=Math.cos(cam.h),shh=Math.sin(cam.h);let cx=P.x+shh*cam.z*Math.cos(cam.g*.75),cy=P.y+zoom[1]-Math.sin(cam.g*.75)*cam.z,cz=P.z+ch*cam.z*Math.cos(cam.g*.75),rx=cam.g*.75-.1-zoom[2],ry=cam.h;
  const lh=G.mode==='brief'?G.after:G.mode;if(lh==='cat'&&!G.shot){const e=G.mode==='brief'?0:ease((G.t-G.t0)/1.6);const a=lerp(.95,.0,e),d=lerp(30,cam.z,e);cx=P.x+Math.sin(a)*d;cz=P.z+Math.cos(a)*d;cy=P.y+lerp(4,zoom[1],e);ry=a;rx=lerp(-.06,-.1,e)}
  if(G.mode==='eject'){const q=pilot.p;cx=q.x+16;cy=q.y+7;cz=q.z+26;ry=.5;rx=-.08}
  if(G.mode==='win'&&G.wire){const a=.5+(G.t-G.t0)*.09;cx=P.x+Math.sin(a)*30;cz=P.z+Math.cos(a)*30;cy=P.y+7;ry=a;rx=-.12}
  C.position.set(cx+rnd(-n,n),Math.max(2.5,cy+rnd(-n,n)),cz+rnd(-n,n));C.rotation.set(rx,ry,cam.b,'YXZ');const fv=58+(P.v>cruise()?(P.v-cruise())*.08:0);if(Math.abs(C.fov-fv)>.05){C.fov+=(fv-C.fov)*Math.min(1,dt*3);C.updateProjectionMatrix()}
  const ap=G.mode==='app'||lh==='app';gate.forEach(m=>{const d=G.app?.d??0;m.visible=ap&&!!G.app&&m.d<d-15&&m.d<1500;if(m.visible){const hv2=heave()*cl(1-(m.d-40)/900,0,1);m.position.set(SPOT[0]-D[0]*m.d,DECK+WHEELS[M().ac]+m.d*SLOPE+hv2,SPOT[1]-D[1]*m.d);m.rotation.y=HEAD;m.material.opacity=.7*cl((1100-(d-m.d))/600,.08,1)}});
  mirror.visible=ap;if(ap){const s=cl((G.app?.d||0)/170,1,7);mirror.scale.setScalar(s*.55);ball.position.y=(G.ball||0)*3.4;ball.material.color.setHex(G.ball<-.45?0xff2a1f:0xffb22e)}
  hoop.count=G.gates.length;G.gates.forEach((r,i)=>{const on=i>=G.passed&&i<G.passed+3;o3.position.set(r.x,r.y,r.z);o3.rotation.set(0,r.h,0);o3.scale.setScalar(on?i===G.passed?1+.04*Math.sin(G.t*9):.9:1e-4);o3.updateMatrix();hoop.setMatrixAt(i,o3.matrix);cc.set(i===G.passed?0xffc83a:0x2fd6e8);hoop.instanceColor.setXYZ(i,cc.r,cc.g,cc.b)});hoop.instanceMatrix.needsUpdate=hoop.instanceColor.needsUpdate=true;hoop.visible=hoop.count>0&&G.mode!=='app';
  sky.position.copy(C.position);ground.position.set(C.position.x,0,C.position.z);C.updateMatrixWorld();S.updateMatrixWorld()}
const LIVE=['brief','cat','fly','tank','app','trap','round','eject','win','lost'];
const px=(x,y,z)=>{V.set(x,y,z).applyMatrix4(C.matrixWorldInverse);const back=V.z>-1;V.applyMatrix4(C.projectionMatrix);return[(V.x+1)/2*W,(1-V.y)/2*H,back]};
let last=performance.now();function frame(now){requestAnimationFrame(frame);const real=Math.min(.05,Math.max(0,(now-last)/1000));last=now;step(real)}
export function step(dt){if(G.mode==='paused'){draw(G,I,P,M(),px,impact,fwd,onto);return}
  G.t+=dt;const e=G.t-G.t0;jolt=Math.max(0,jolt-dt);G.fade=Math.max(0,G.fade-dt*1.8);if(G.red)G.red=Math.max(0,G.red-dt*2);
  if(G.mode==='title')demo();if(G.demo&&G.t-G.demoT>34)demo();
  if(G.mode==='brief'&&e>4)go(G.after);
  if(G.mode==='cat')launch(dt);else if(G.mode==='fly'){if(G.out){const f=fwd();P.x+=f[0]*P.v*dt;P.y+=f[1]*P.v*dt;P.z+=f[2]*P.v*dt;P.bank+=(0-P.bank)*dt;bail(dt)}else fly(dt)}else if(G.mode==='tank')refuelling(dt);else if(G.mode==='app')landing(dt);else if(G.mode==='trap')trapped(dt);else if(G.mode==='round')goAround(dt);else if(G.mode==='eject')hang(dt);
  if(['fly','tank','app','round'].includes(G.mode)&&!G.out&&!(G.done&&G.mode==='fly')&&!G.tank.conn){G.fuel-=dt*(G.thr>.8&&G.mode==='fly'?1.25:1);if(!G.demo){once('low',G.fuel<G.full*.2&&G.fuel>1,()=>{shout('LOW FUEL',1.6,'warn');snd.beep(520,.4,.12,'square',380)});if(G.fuel<=0){G.fuel=0;if(G.mode!=='app')splash(P.x,P.z,3);lose('OUT OF FUEL')}}else G.fuel=Math.max(G.fuel,5)}
  const e2=G.t-G.t0;if(G.mode==='lost'&&e2>3){if(G.lives>0){mission(G.n,G.again||undefined)}else{snd.music(false);G.rank=G.table.findIndex(v=>G.score>v[1]);if(G.rank>=0){G.name={s:[0,0,0],i:0,rank:G.rank};go('name')}else go('over')}}
  if(G.mode==='win'){if(e2>1&&!G.paid){G.paid=1;G.score+=G.bonus}if(e2>5){let n=G.n+1;if(n>=MISSIONS.length){n=0;G.tour++}mission(n)}}
  if(G.mode==='name'){if(e2>40)while(!G.name.done)letter();else naming(dt)}if(G.mode==='table'&&e2>5)go('over');if(G.mode==='over'&&G.t-G.t0>12){G.score=0;demo()}
  U.t.value=G.t;moveTargets(dt);flyStores(dt);pose(dt);puffs.step(dt,0);
  snd.engine(G.mode==='trap'&&G.stop?.1:G.thr,!G.demo&&['cat','fly','tank','app','trap','round'].includes(G.mode)&&!G.out);if(!window.__blind){R.render(S,C);draw(G,I,P,M(),px,impact,fwd,onto)}}
// ---- the cabinet's controls. The arcade calls set, start and get (see arcade/machine.js); its buttons arrive as key presses
window.__cab={set(n,v){if(n==='r')I.r=v;else if(n==='p')I.p=v;else if(n==='thr')I.thr=v},start(){press('start')},
  get(){return{on:!G.demo&&LIVE.includes(G.mode),air:!['cat','trap','brief'].includes(G.mode)&&!(G.mode==='win'&&G.wire),nose:P.g*1.4,wing:Math.sin(P.bank)*.9,rpm:G.thr,cat:G.mode==='cat'&&P.v>2,crash:jolt>0}}};
const KEYS={Space:'gun',KeyF:'arm',Enter:'start'},held=new Set,stick=()=>{const k=n=>+held.has(n);I.r=k('ArrowRight')-k('ArrowLeft');I.p=k('ArrowDown')-k('ArrowUp')};
addEventListener('keydown',e=>{if(/^Shift/.test(e.code)&&!e.repeat)I.thr=1;const k=KEYS[e.code];if(k&&!e.repeat){if(k==='gun')I.gun=true;press(k)}else if(/^Arrow/.test(e.code)){held.add(e.code);stick()}if(k||/^Arrow/.test(e.code))e.preventDefault()});
addEventListener('keyup',e=>{if(/^Shift/.test(e.code))I.thr=.5;const k=KEYS[e.code];if(k==='gun')I.gun=false;if(k==='arm')I.arm=false;if(held.delete(e.code))stick()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&['fly','tank','app'].includes(G.mode)&&!G.demo)start()});
window.__game={G,P,I,step,begin,go,mission,brain,arm,press,MISSIONS};
S.fog=new T.Fog(0xffffff,1000,9000);document.fonts.load('700 40px Rubik').catch(()=>{});demo();if(!window.__hold)requestAnimationFrame(frame);
