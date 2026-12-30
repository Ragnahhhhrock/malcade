// Fly Kai Tak Arcade: one short flight after another through the rings over Kowloon, round the checkerboard and down onto Runway 13.
// The controls are a yoke and a throttle. The gear comes down by itself, and with the throttle right back the aircraft brakes on the runway.
// The city, airport and airliners are baked from flykaitak.com. d is metres to the runway threshold, x metres right of the path, y height.
import {NAME,SAVE,TABLE,FLIGHTS,RADIO,W,H} from 'game/config.js';import CITY from 'game/city.json';import * as snd from '../../shooter/sound.js';
import {T,R,S,C,U,sky,ground,city as box,hills,models,solid,Puffs,amb,key} from '../../shooter/gfx.js';import {AZ} from '../../shooter/ui.js';import {hud} from './hud.js';
const cl=(n,a,b)=>Math.max(a,Math.min(b,n)),rnd=(a,b)=>a+Math.random()*(b-a),lerp=(a,b,k)=>a+(b-a)*k,ease=k=>(k=cl(k,0,1))*k*(3-2*k);
document.title=NAME.join(' ');document.body.append(R.domElement);const draw=hud(document.body);
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(SAVE+k))??d}catch{return d}},save=(k,v)=>{try{localStorage.setItem(SAVE+k,JSON.stringify(v))}catch{/* private window: not kept */}};
const START=6300,AGAIN=4300,HALF=30,LEN=3390,ELEV=4,FAST=190,SLOW=95;
export const G={mode:'title',t:0,t0:0,score:0,flight:0,tour:0,lives:3,table:load('table',TABLE),say:null,demo:true,thr:.45,gear:false,chain:0,best:0,rings:[],pops:[],flash:0,loaded:0};
const I={r:0,p:0,thr:null},P={d:START,x:0,y:360,vx:0,vy:0,v:140,bank:0,pitch:0,roll:false,down:0};
// ---- the way in
const PATH=CITY.path,STEP=PATH[0][3]-PATH[1][3];
function at(d){const k=cl((PATH[0][3]-d)/STEP,0,PATH.length-1.001),i=k|0,f=k-i,a=PATH[i],b=PATH[i+1];return{x:lerp(a[0],b[0],f),z:lerp(a[1],b[1],f),h:lerp(a[2],b[2],f),alt:lerp(a[4],b[4],f),turn:(b[2]-a[2])/STEP}}
const world=(d,x,y,v=new T.Vector3)=>{const a=at(d);return v.set(a.x+Math.cos(a.h)*x,y,a.z+Math.sin(a.h)*x)};
// ---- the city
const site=new T.Group;S.add(site);box.visible=hills.visible=false;
let heights=null,HG=CITY.ground;const land=(x,z)=>{if(!heights)return 0;const i=Math.round((x-HG.x0)/HG.d),j=Math.round((z-HG.z0)/HG.d);return i<0||j<0||i>=HG.nx||j>=HG.nz?0:heights[j*HG.nx+i]/10};
const grid=new Map;function block(x,z,y){const l=grid.get((x/100|0)*1000+(z/100|0));if(l)for(const b of l)if(y<b[3]&&Math.hypot(x-b[0],z-b[1])<b[2])return true;return false}
const FOG='float fg=1.-exp(-pow(dz/haze,2.2));';
async function build(){
  const get=async f=>(await fetch('files/'+f)).blob(),pic=async f=>{const t=new T.Texture(await createImageBitmap(await get(f)));t.flipY=false;t.anisotropy=8;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true;return t};
  const [raw,atlas,aerial]=await Promise.all([get('city.bin').then(b=>new Response(b.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()),pic('atlas.webp'),pic('aerial.webp')]);
  heights=new Int16Array(raw,HG.h,HG.nx*HG.nz);
  {const g=new T.BufferGeometry,p=new Float32Array(HG.nx*HG.nz*3),u=new Float32Array(HG.nx*HG.nz*2),ix=[];for(let j=0;j<HG.nz;j++)for(let i=0;i<HG.nx;i++){const n=j*HG.nx+i;const x=HG.x0+i*HG.d,z=HG.z0+j*HG.d,h=heights[n]/10,a=x*.719-z*-.695,b=x*-.695+z*.719;p.set([x,h<9&&a>-700&&a<3700&&Math.abs(b)<1300?Math.min(h,1):h,z],n*3);u.set([i*HG.d/(HG.x1-HG.x0),j*HG.d/(HG.z1-HG.z0)],n*2);if(i&&j)ix.push(n-1-HG.nx,n-1,n,n-1-HG.nx,n,n-HG.nx)}
    g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('uv',new T.BufferAttribute(u,2));g.setIndex(ix);
    const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:{...U,map:{value:aerial}},vertexShader:'varying vec2 u;varying float dz;void main(){u=uv;vec4 m=viewMatrix*vec4(position,1.);dz=-m.z;gl_Position=projectionMatrix*m;}',
      fragmentShader:`uniform sampler2D map;uniform vec3 low,sun;uniform float haze,night;varying vec2 u;varying float dz;void main(){vec3 c=texture2D(map,u).rgb;c=mix(c*1.12*mix(vec3(1.),sun,.35),c*vec3(.13,.15,.28),night);${FOG}gl_FragColor=vec4(mix(c,low,fg),1.);}`,polygonOffset:true,polygonOffsetFactor:2,polygonOffsetUnits:6}));m.frustumCulled=false;site.add(m)}
  const mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{...U,map:{value:atlas}},vertexShader:'attribute vec4 tint;varying vec2 u;varying vec4 c;varying float dz;varying vec3 w;void main(){u=uv;c=tint;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;vec4 m=viewMatrix*p;dz=-m.z;gl_Position=projectionMatrix*m;}',
    fragmentShader:`uniform sampler2D map;uniform vec3 low,sun;uniform float haze,night;varying vec2 u;varying vec4 c;varying float dz;varying vec3 w;void main(){vec4 t=texture2D(map,u);if(t.a<.4)discard;vec3 n=normalize(cross(dFdx(w),dFdy(w)));float l=.66+.34*abs(n.y)+.12*n.x;vec3 o=t.rgb*c.rgb,a=o*l*mix(vec3(1.),sun,.3);vec3 nt=mix(o*vec3(.2,.22,.36)*l,min(o*1.7+.04,1.),c.a);o=mix(a,nt,night);${FOG}fg*=1.-.45*night*c.a;gl_FragColor=vec4(mix(o,low,fg),1.);}`});
  for(const c of CITY.cells){const g=new T.BufferGeometry,q=new Int16Array(raw,c.p,c.n*3),p=new Float32Array(c.n*3);for(let i=0;i<p.length;i+=3){p[i]=q[i]/25;p[i+1]=q[i+1]/50;p[i+2]=q[i+2]/25}
    g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('uv',new T.BufferAttribute(new Uint16Array(raw,c.u,c.n*2),2,true));g.setAttribute('tint',new T.BufferAttribute(new Uint8Array(raw,c.c,c.n*4),4,true));const m=new T.Mesh(g,mat);m.position.set(c.x,0,c.z);site.add(m)}
  const B=CITY.boxes,q=new Int16Array(raw,B.p,B.n*7),k=new Uint8Array(raw,B.c,B.n*3),o=new T.Object3D,cells=new Map;
  for(let i=0;i<B.n;i++){const b=[...q.subarray(i*7,i*7+7)],x=b[0]/4,y=b[1]/20,z=b[2]/4,s=[b[4]/50,b[5]/50,b[6]/50],e=[x,z,Math.min(s[0],s[2])/2+4,y+s[1]-3];
    for(const i of[-1,0,1])for(const j of[-1,0,1]){const n=((x/100|0)+i)*1000+(z/100|0)+j;(grid.get(n)||grid.set(n,[]).get(n)).push(e)}
    const n=Math.floor(x/1500)+','+Math.floor(z/1500);(cells.get(n)||cells.set(n,[]).get(n)).push([x,y,z,b[3]/5000,...s,...k.subarray(i*3,i*3+3)])}
  for(const l of cells.values()){const m=new T.InstancedMesh(box.geometry,box.material,l.length);m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(l.length*3),3);l.forEach((b,i)=>{o.position.set(b[0],b[1],b[2]);o.rotation.set(0,b[3],0);o.scale.set(b[4],b[5],b[6]);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.instanceColor.setXYZ(i,b[7]/255,b[8]/255,b[9]/255)});m.computeBoundingSphere();site.add(m)}
  G.loaded=1}
const dot=()=>{const c=Object.assign(document.createElement('canvas'),{width:32,height:32}),x=c.getContext('2d'),g=x.createRadialGradient(16,16,3,16,16,16);g.addColorStop(0,'#fff');g.addColorStop(.35,'#fff');g.addColorStop(1,'#000');x.fillStyle=g;x.fillRect(0,0,32,32);return new T.CanvasTexture(c)};
// lights along the runway
{const p=[],c=[],put=(d,x,y,r,g,b)=>{const v=world(d,x,y);p.push(v.x,Math.max(v.y,y),v.z);c.push(r,g,b)};for(let d=0;d>=-LEN;d-=60)for(const s of[-1,1]){put(d,s*31,ELEV+.8,...d<-2800?[1,.7,.2]:[1,.95,.8]);if(d>-900)put(d,s*9,ELEV+.4,1,1,1)}for(let x=-30;x<=30;x+=6){put(2,x,ELEV+.8,.2,1,.4);put(-LEN,x,ELEV+.8,1,.15,.1)}
  const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));var lamps=new T.Points(g,new T.PointsMaterial({size:5,map:dot(),vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false}));lamps.frustumCulled=false;S.add(lamps)}
// ---- the airliner
const jet=new T.Group,body=new T.Mesh(models.b744.geo,solid),legs=new T.Mesh(models.b744g.geo,solid);jet.add(body,legs);S.add(jet);const CY={b744:5.75,a333:4.72,b772:5.1,a343:4.72},SPAN={b744:32,a333:30,b772:30,a343:30};let kind='b744';
const shadow=new T.Mesh(new T.CircleGeometry(1,20).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0,transparent:true,opacity:.32,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8}));S.add(shadow);
const puffs=new Puffs(700,1e9);S.add(puffs.mesh);
// ---- the rings
const RN=18,hoop=new T.InstancedMesh(new T.TorusGeometry(44,2.6,8,40),new T.MeshBasicMaterial({fog:false}),RN),o3=new T.Object3D,cc=new T.Color;hoop.instanceColor=new T.InstancedBufferAttribute(new Float32Array(RN*3),3);hoop.frustumCulled=false;S.add(hoop);
function rings(from){const F=FLIGHTS[G.flight],w=.65+G.flight*.22+Math.min(.5,G.tour*.2),a=rnd(0,6.3),b=rnd(0,6.3);G.rings=[];for(let d=Math.min(from-650,5700);d>650;d-=380){const near=ease((d-500)/1500);G.rings.push({d,x:Math.sin(d/520+a)*105*w*near,y:at(d).alt+(Math.sin(d/610+b)*26*w+8)*near,got:0})}}
function hoops(){hoop.count=G.rings.length;const next=G.rings.find(r=>!r.got&&r.d<P.d);G.rings.forEach((r,i)=>{const a=at(r.d);world(r.d,r.x,r.y,o3.position);o3.rotation.set(0,-a.h,0);const far=cl((3300-(P.d-r.d))/900,0,1),s=r.got||P.d<r.d?0:far*(r===next?1+.04*Math.sin(G.t*9):1);o3.scale.setScalar(Math.max(s,.0001));o3.updateMatrix();hoop.setMatrixAt(i,o3.matrix);cc.set(r===next?0xffc83a:0x2fd6e8);hoop.instanceColor.setXYZ(i,cc.r,cc.g,cc.b)});hoop.instanceMatrix.needsUpdate=hoop.instanceColor.needsUpdate=true}
// ---- the light of each flight
function look(){const f=FLIGHTS[G.flight];for(const n of['top','low','sun','gA','gB'])U[n].value.set(f[n]);U.sunAt.value.set(...f.sunAt);U.night.value=f.night;U.stars.value=f.rain?0:1;U.haze.value=f.haze;U.kind.value=0;U.mixk.value=0;S.fog.color.copy(U.low.value);S.fog.near=f.haze*.3;S.fog.far=f.haze*2;amb.color.set(0xffffff);amb.groundColor.set(0x8899aa);amb.intensity=lerp(2.4,1.3,f.night);key.color.copy(U.sun.value);key.intensity=lerp(2,1,f.night);key.position.set(f.sunAt[0],f.sunAt[1]+.5,f.sunAt[2]);lamps.material.size=3+f.night*7;lamps.material.opacity=.35+.65*f.night;
  kind=f.jet;body.geometry=models[kind].geo;legs.geometry=models[kind+'g'].geo}
C.near=2;C.far=9500;sky.scale.setScalar(2.8);ground.scale.set(3,1,3);ground.position.y=-1;
const smoke=(v,n,s,c=.9,up=2)=>{for(let i=0;i<n;i++)puffs.add({x:v.x+rnd(-s,s),y:v.y+rnd(0,1),z:v.z+rnd(-s,s),vx:rnd(-6,6),vy:rnd(0,up),vz:rnd(-6,6),size:rnd(1.5,3)*s/3,grow:4*s/3,life:rnd(.7,1.6),r:c,g:c,b:c,a:.6})};
// ---- the run of the game
function shout(s,t=2,k=''){G.say={s,t,k,at:G.t}}
const radio=(n,v=.85)=>{if(!G.demo)snd.play(RADIO[n],v)};
function go(m){G.mode=m;G.t0=G.t}
function flight(from=START){const a=at(from);Object.assign(P,{d:from,x:0,y:a.alt+10,vx:0,vy:0,v:140,bank:0,pitch:0,roll:false,down:0,air:G.t});G.gear=false;G.told={};G.chain=0;G.hit=0;G.clock=0;rings(from);look();cam=null}
function begin(cont){G.demo=false;G.score=0;G.lives=3;G.best=0;if(!cont){G.flight=0;G.tour=0}flight();go('intro');setTimeout(()=>radio('hello'),500)}
function demo(){G.demo=true;G.tour=0;G.flight=G.next=((G.next??-1)+1)%3;flight(5600);G.mode='play'}
// a missed landing: climb away and come round again
function miss(why,how){if(G.mode==='miss')return;jolt=.4;shake=1;G.why=why;G.how=how;if(G.demo)return demo();if(how!=='swim')radio('round');snd.beep(220,.5,.14,'sawtooth',110);G.lives--;go('miss')}
function landed(){const ax=Math.abs(P.x),s=G.sink,row=[];const spot=-P.at,long=Math.abs(spot-420);
  row.push(['Centre line',Math.round(cl(1-ax/26,0,1)*100)*100],['Touchdown '+(s<2.2?'like butter':s<4?'smooth':s<7?'firm':'hard'),s<2.2?12000:s<4?8000:s<7?4000:1000],['Runway to spare',Math.round((LEN+P.d)/50)*50*2],['Rings '+G.hit+' of '+G.rings.length,G.hit===G.rings.length?20000:G.hit*500]);
  G.rows=row;G.bonus=row.reduce((a,b)=>a+b[1],0)*(1+G.tour);G.star=(s<2.2)+(ax<9)+(long<260)+(G.hit>=G.rings.length*.8)+(P.d>-2600);G.paid=0;G.pops=[];go('clear');radio('off');snd.tune([[523,0,.15],[659,.15,.15],[784,.3,.15],[1047,.45,.5]])}
function start(){snd.wake();if(!G.loaded)return;if(G.demo||G.mode==='title')return begin();if(G.mode==='over'){if(G.t-G.t0>.8)begin(true);return}if(G.mode==='name')return letter();if(G.mode==='paused'){G.mode=G.was;return}if(['play','roll'].includes(G.mode)){G.was=G.mode;G.mode='paused';snd.engine(0,false)}}
let rep=0;function letter(){const n=G.name;if(n.i<2){n.i++;snd.beep(900,.08);return}n.done=1;G.table.splice(n.rank,0,[n.s.map(i=>AZ[i]).join(''),G.score]);G.table.length=5;save('table',G.table);snd.tune([[660,0,.12],[880,.12,.12],[1320,.24,.3]]);G.last=n.rank;go('table')}
function naming(dt){rep-=dt;const n=G.name,p=I.p,r=I.r;if(Math.abs(p)<.4&&Math.abs(r)<.4){rep=0;return}if(rep>0)return;rep=.16;snd.beep(600,.03,.07);if(Math.abs(p)>Math.abs(r))n.s[n.i]=(n.s[n.i]+(p>0?1:AZ.length-1))%AZ.length;else n.i=cl(n.i+Math.sign(r),0,2)}
function press(k){snd.wake();if(k==='start')return start();}
// flies the demo and the first seconds
function brain(){const n=G.rings.find(r=>!r.got&&r.d<P.d-40),a=at(P.d),tx=n?n.x:0,ty=n?n.y:a.alt+(P.d<300?-6:0),turn=a.turn*P.v*600/62;if(G.demo)G.thr=P.d<1500?.05:.45;return[cl((tx-P.x)/45-P.vx/70+turn*.6,-1,1),P.down?0:P.d<0&&P.y-CY[kind]-ELEV<7?.12:cl((ty-P.y)/22,-1,1)]}
const once=(k,when,f)=>{if(when&&!G.told[k]){G.told[k]=1;f()}};
let jolt=0,shake=0,gx=0,gy=0;
function fly(dt){const auto=G.demo||G.mode==='intro',F=FLIGHTS[G.flight],a=at(P.d),cy=CY[kind];let r=cl(I.r,-1,1),p=cl(I.p,-1,1);if(auto)[r,p]=brain();if(window.__ai&&!auto)[r,p]=window.__ai(G,P,at);
  if(I.thr!==null&&!G.demo)G.thr=I.thr;const w=F.wind*1.5*(1+G.tour*.4),t=G.t;gx=w*(Math.sin(t*.9)*9+Math.sin(t*2.3+1)*7+Math.sin(t*.31+2)*7);gy=w*(Math.sin(t*1.3+4)*4+Math.sin(t*3.1)*3);
  if(P.down){const wet=F.rain?.75:1,dec=(P.d<-LEN?6:G.thr<.15?36:5+(1-G.thr)*6)*wet;P.v=Math.max(0,P.v-dec*dt);P.vx+=(r*22*cl(P.v/60,0,1)+gx*.12-P.vx)*Math.min(1,dt*4);P.x+=P.vx*dt;P.d-=P.v*dt;P.y=ELEV+cy;P.bank+=(0-P.bank)*Math.min(1,dt*6);P.pitch+=(0-P.pitch)*Math.min(1,dt*3);
    if(G.thr<.15&&P.v>20&&Math.random()<dt*40){const v=world(P.d+18,P.x,ELEV);smoke(v,1,4,F.rain?.75:.85)}
    if(Math.abs(P.x)>HALF+4)return miss('OFF THE RUNWAY','turf');if(P.d<-LEN-60){splash();return miss('INTO THE HARBOUR','swim')}if(P.v<3){if(G.demo)return demo();landed()}return}
  const want=lerp(SLOW,FAST,G.thr)-(G.gear?6:0);P.v+=(want-P.v)*Math.min(1,dt*.9);
  const push=a.turn*P.v*600,low=P.y-cy-ELEV,flare=P.d<250?cl(1-low/26,0,1):0,slope=P.d<-200?.054:(at(P.d+25).alt-at(P.d-25).alt)/50;
  P.vx+=(r*66-push+gx-P.vx)*Math.min(1,dt*3.2);const up=p*(flare?20:34)-slope*P.v*(1-.25*flare)+gy*(1-.6*flare)+(P.d>250?Math.max(0,a.alt-10-P.y)*.8:0);
  // over the runway, pulling back softens the landing and never floats you off again
  P.vy+=((P.d<0?Math.min(up,-.9-Math.max(0,low)*.2):up)-P.vy)*Math.min(1,dt*(flare?4.5:3.4));
  P.x=cl(P.x+P.vx*dt,-260,260);P.y+=P.vy*dt;P.d-=P.v*dt;P.bank+=(-r*.6-push*.004-P.bank)*Math.min(1,dt*4);P.pitch+=(p*.16+.05+flare*.05-P.pitch)*Math.min(1,dt*4);
  if(P.y>a.alt+140)P.y=a.alt+140;
  for(const g of G.rings)if(!g.got&&!g.lost&&P.d<g.d){const m=Math.hypot(P.x-g.x,P.y-g.y);if(m<40){g.got=1;if(!G.demo){G.chain++;G.hit++;G.best=Math.max(G.best,G.chain);const n=250*Math.min(G.chain,12);G.score+=n;G.pops.push({t:0,s:'+'+n});snd.beep(600+G.chain*70,.1,.1,'triangle');snd.beep(900+G.chain*105,.16,.08,'triangle')}}else{g.lost=1;if(!G.demo&&G.chain>2)shout('CHAIN LOST',.9);G.chain=0}}
  if(P.d<2700&&!G.gear){G.gear=true;if(!G.demo){snd.play('whoosh',.35,.6);shout('GEAR DOWN',1.2)}}
  if(!G.demo){G.clock+=dt;G.score+=Math.round(P.v*dt*.5)*(1+G.tour);const hi=P.y-a.alt;
    once('turn',P.d<3750,()=>{shout('CHECKERBOARD! TURN RIGHT',2.6,'warn');radio('board')});once('land',P.d<1900,()=>{radio('land');setTimeout(()=>radio('ok'),1500)});once('slow',P.d<1500&&G.thr>.45,()=>shout('THROTTLE BACK',1.8,'warn'));once('low',hi<-38&&P.d>900,()=>radio('low'));once('high',hi>70&&P.d>900&&P.d<5000,()=>radio('high'));once('flare',P.d<260&&low<30,()=>shout('PULL BACK GENTLY',1.4));
}
  const v=world(P.d,P.x,P.y,V);
  if(P.d<40){if(low<=0){const sink=-P.vy;if(Math.abs(P.x)>HALF)return miss('MISSED THE RUNWAY','turf');P.y=ELEV+cy;if(sink>15){smoke(v,24,5);return miss('TOO HARD','bounce')}
      P.down=1;P.at=P.d;G.sink=Math.max(0,sink);shake=cl(sink/14,.12,.7);jolt=.15;snd.play('boom',.35+sink*.03,1.7);snd.beep(1400,.18,.06,'sawtooth',700);for(const s of[-6,6])smoke(world(P.d+4,P.x+s,ELEV),9,4);if(!G.demo){shout(G.sink<2.2?'LIKE BUTTER!':G.sink<4?'SMOOTH':G.sink<7?'TOUCHDOWN':'HARD LANDING',1.5);G.mode='roll'}return}
    if(P.d<-1900)return miss('TOO LONG','round')}
  else{const g=land(v.x,v.z);if(P.y-cy<g+3||P.d>120&&block(v.x,v.z,P.y-cy))return G.demo?(P.y+=20):miss('TOO LOW','round')}}
function splash(){const v=world(P.d,P.x,0);for(let i=0;i<60;i++)puffs.add({x:v.x+rnd(-24,24),y:1,z:v.z+rnd(-24,24),vx:rnd(-14,14),vy:rnd(10,46),vz:rnd(-14,14),size:rnd(4,9),grow:7,life:rnd(.9,2),r:.9,g:.96,b:1,a:.75,drag:1.4});snd.play('boom',.9,.7)}
// ---- where everything is drawn from
const V=new T.Vector3,V2=new T.Vector3;let cam=null;
function pose(dt){const a=at(P.d);world(P.d,P.x,P.y,V);jet.position.copy(V);const yaw=-a.h-Math.atan2(P.vx+a.turn*P.v*600-gx*.7,Math.max(P.v,60))*.55;jet.rotation.set(P.pitch,yaw,P.bank,'YXZ');legs.visible=G.gear;
  const g=P.d<120&&Math.abs(P.x)<200?ELEV:land(V.x,V.z);shadow.position.set(V.x,g+.5,V.z);const hgt=P.y-g,s=SPAN[kind]*.8;shadow.scale.set(s,1,s);shadow.material.opacity=cl(.38-hgt*.0016,0,.38)*(1-U.night.value*.7);
  const D=[122,24,54],b=at(P.d+D[0]),k=.86,ty=a.alt+(P.y-a.alt)*k+D[1]+(b.alt-a.alt)*.35;world(P.d+D[0],P.x*k,Math.max(ty,g+10),V2);if(!cam)cam={r:0,y:V2.y};
  cam.r+=(P.bank*.32-cam.r)*Math.min(1,dt*5);cam.y+=(V2.y-cam.y)*Math.min(1,dt*9);shake=Math.max(0,shake-dt*1.4);const q=shake*shake*3+FLIGHTS[G.flight].wind*(P.down?.02:.12);C.position.set(V2.x+rnd(-q,q),cam.y+rnd(-q,q),V2.z+rnd(-q,q));
  C.rotation.set(-.115,-lerp(a.h,b.h,.5),cam.r,'YXZ');const fv=D[2]+(P.v-140)*.06;if(Math.abs(C.fov-fv)>.05){C.fov+=(fv-C.fov)*Math.min(1,dt*3);C.updateProjectionMatrix()}
  if((G.t%1.1)<.07)for(const s of[-1,1]){V.set(s*SPAN[kind]*.96,1,8).applyEuler(jet.rotation).add(jet.position);puffs.add({x:V.x,y:V.y,z:V.z,size:3.4+U.night.value*4,life:.06,r:1,g:1,b:1,glow:1})}
  sky.position.copy(C.position);const h=C.rotation.y;ground.rotation.y=h;ground.position.x=C.position.x;ground.position.z=C.position.z;C.updateMatrixWorld();S.updateMatrixWorld()}
const LIVE=['play','intro','roll','clear','miss'];
let last=performance.now(),bolt=6;
function frame(now){requestAnimationFrame(frame);const real=Math.min(.05,Math.max(0,(now-last)/1000));last=now;step(real)}
export function step(dt){if(!G.loaded||G.mode==='paused'){draw(G,I,P,FLIGHTS[G.flight],at);return}
  G.t+=dt;const e=G.t-G.t0;jolt=Math.max(0,jolt-dt);G.flash=Math.max(0,G.flash-dt*3);
  if(G.mode==='title')demo();if(G.mode==='intro'&&e>2.4)go('play');
  if(['play','intro','roll'].includes(G.mode))fly(dt);
  else if(G.mode==='miss'){if(G.how==='swim'){P.v*=Math.exp(-dt*1.6);P.d-=P.v*dt;P.y+=((-1+Math.sin(G.t*2)*.5)+3-P.y)*Math.min(1,dt*2);P.pitch+=(.03-P.pitch)*dt}else{P.down=0;P.v+=(150-P.v)*dt;P.vy+=(42-P.vy)*Math.min(1,dt*1.8);P.y+=P.vy*dt;P.d-=P.v*dt;P.x*=Math.exp(-dt*.4);P.pitch+=(.24-P.pitch)*Math.min(1,dt*3);P.bank*=Math.exp(-dt*3)}
    if(e>3){if(G.lives>0){flight(AGAIN);go('play');shout('TRY AGAIN',1.4)}else{G.rank=G.table.findIndex(v=>G.score>v[1]);if(G.rank>=0){G.name={s:[0,0,0],i:0,rank:G.rank};go('name')}else go('over')}}}
  else if(G.mode==='clear'){if(e>1&&!G.paid){G.paid=1;G.score+=G.bonus}if(e>5.4){if(++G.flight>=FLIGHTS.length){G.flight=0;G.tour++}flight();go('intro');radio('hello')}}
  if(G.mode==='name'){if(e>40)while(!G.name.done)letter();else naming(dt)}if(G.mode==='table'&&e>5)go('over');if(G.mode==='over'&&e>12){G.score=0;demo()}
  const F=FLIGHTS[G.flight];if(F.rain===1&&(bolt-=dt)<0){bolt=rnd(4,10);G.flash=1;if(!G.demo)setTimeout(()=>snd.play('boom',.5,.4),700)}
  U.t.value=G.t;hoops();pose(dt);puffs.step(dt,0);
  snd.engine(P.down?.1:G.thr*.8+.1,!G.demo&&LIVE.includes(G.mode));if(!window.__blind){R.render(S,C);draw(G,I,P,F,at)}}
// ---- the cabinet's controls. The arcade calls set, start and get (see arcade/machine.js); its buttons arrive as key presses
window.__cab={set(n,v){if(n==='thr')I.thr=v;else if(n==='r')I.r=v;else if(n==='p')I.p=v},start(){press('start')},
  get(){return{on:!G.demo&&LIVE.includes(G.mode),air:!P.down,nose:P.pitch*1.3,wing:Math.sin(P.bank)*1.1,rpm:G.thr,thr:G.thr,cat:false,crash:jolt>0}}};
const KEYS={Enter:'start'},held=new Set,stick=()=>{const k=n=>+held.has(n);I.r=k('ArrowRight')-k('ArrowLeft');I.p=k('ArrowDown')-k('ArrowUp')},LEVER={Equal:.1,NumpadAdd:.1,Minus:-.1,NumpadSubtract:-.1};
addEventListener('keydown',e=>{const k=KEYS[e.code];if(k&&!e.repeat){press(k)}else if(LEVER[e.code])I.thr=cl((I.thr??G.thr)+LEVER[e.code],0,1);else if(/^Arrow/.test(e.code)){held.add(e.code);stick()}if(k||/^Arrow/.test(e.code))e.preventDefault()});
addEventListener('keyup',e=>{if(held.delete(e.code))stick()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&['play','roll'].includes(G.mode)&&!G.demo)start()});
window.__game={G,P,I,step,begin,go,flight,at,land,press};
document.fonts.load('700 40px Rubik').catch(()=>{});build().catch(e=>{console.error(e);G.failed=1});look();if(!window.__hold)requestAnimationFrame(frame);
