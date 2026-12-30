// The game: fly down the rails, sweep the sight across fighters to lock them, let go a missile at each, and steer clear of theirs.
// The controls are a stick, a gun button, a missile button and a throttle. The throttle has one job: full power outruns a missile from behind.
// Otherwise speed looks after itself, and full power burns out after a few seconds.
import {NAME,W,H,SAVE,TABLE,JET,SAY,PASS,DECK} from 'game/config.js';import {STAGES,ATTACKS,FOES} from 'game/stages.js';import * as snd from './sound.js';
import {T,R,S,C,U,sky,ground,city,BN,hills,HN,models,solid,Puffs,Bits,bridge,carrier,pyramid,island,amb,key} from './gfx.js';
import {hud} from './hud.js';
const cl=(n,a,b)=>Math.max(a,Math.min(b,n)),rnd=(a,b)=>a+Math.random()*(b-a),lerp=(a,b,k)=>a+(b-a)*k,ease=k=>(k=cl(k,0,1))*k*(3-2*k),slew=(v,t,r)=>v+cl(t-v,-r,r);
document.title=NAME.join(' ');document.body.append(R.domElement);const draw=hud(document.body);
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(SAVE+k))??d}catch{return d}},save=(k,v)=>{try{localStorage.setItem(SAVE+k,JSON.stringify(v))}catch{/* private window: not kept */}};
export const G={mode:'title',t:0,t0:0,score:0,stage:0,tour:0,lives:3,armour:100,msl:50,dist:0,kills:0,seen:0,thr:.5,speed:420,burn:3.5,chase:null,chased:0,
  table:load('table',TABLE),pops:[],say:null,demo:true,locks:[]};
const I={r:0,p:0,thr:.5,gun:false,msl:false},P={x:0,y:55,vx:0,vy:0,bank:0,pitch:0,inv:0,tilt:0};
// ---- the jet
const jet=new T.Group,body=new T.Mesh(models[JET.model].geo,solid);jet.add(body);S.add(jet);
const flameMat=new T.MeshBasicMaterial({color:0xffa040,transparent:true,opacity:.85,blending:T.AdditiveBlending,depthWrite:false}),coreMat=new T.MeshBasicMaterial({color:0xfff0c0,transparent:true,opacity:.9,blending:T.AdditiveBlending,depthWrite:false});
const cone=(r,l)=>new T.ConeGeometry(r,l,10,1,true).rotateX(Math.PI/2).translate(0,0,l/2),flames=models[JET.model].flames.map(f=>{const g=new T.Group;g.add(new T.Mesh(cone(.62,6),flameMat),new T.Mesh(cone(.34,3.4),coreMat));g.position.set(f[0],f[1],f[2]-1);jet.add(g);return g});
const shadow=new T.Mesh(new T.CircleGeometry(1,16).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0,transparent:true,opacity:.3,depthWrite:false}));S.add(shadow);
const puffs=new Puffs(1100),bits=new Bits(160,new T.MeshLambertMaterial),shots=new Bits(70,new T.MeshBasicMaterial({blending:T.AdditiveBlending,transparent:true,depthWrite:false}));S.add(puffs.mesh,bits.m,shots.m);
const B=bridge(),K=DECK.model?new T.Mesh(models[DECK.model].geo,solid):carrier(),py=pyramid(),isl=PASS.model?new T.Mesh(models[PASS.model].geo,solid):island();for(const m of[B,K,py,isl]){m.visible=false;S.add(m)}
const foes=[],mine=[],theirs=[],bullets=[],debris=[],clouds=[];
const meshes={};const take=n=>{const m=(meshes[n]||=[]).pop()||new T.Mesh(models[n].geo,solid);m.visible=true;S.add(m);return m},give=(n,m)=>{S.remove(m);meshes[n].push(m)};
// ---- scenery: blocks, hills and clouds are recycled as they pass
const blocks=Array.from({length:BN},()=>({z:0})),peaks=Array.from({length:HN},()=>({z:0})),DEEP=2300,o3=new T.Object3D,cc=new T.Color;let scene='sea',want='sea',tall=0;
const DAYC=[0xd8cbb4,0xb9bec7,0xc99f7f,0x8fa3b5,0xe6e0d2,0x9b8f86],PEAK=[0xa07a3c,0x86703a,0x6d7a3c,0xb98945];
function block(b,z){b.z=z;b.on=want==='city';const side=Math.random()<.5?-1:1,mid=Math.random()<.16;b.w=rnd(26,46);b.d=rnd(28,50);
  if(mid&&z-tall<-420||mid&&z<tall-420){b.x=rnd(-105,105);b.h=rnd(62,104);b.w=30;b.haz=1;tall=z}else{const f=Math.random();b.haz=0;b.x=side*(f<.35?rnd(162,205):rnd(200,620));b.h=f<.35?rnd(30,110):rnd(30,60)+Math.random()**3*170;if(Math.random()<.25){b.x=rnd(-120,120);b.h=rnd(8,19)}}
  cc.set(DAYC[Math.random()*DAYC.length|0]);b.c=[cc.r,cc.g,cc.b]}
function peak(h,z){h.z=z;h.on=want==='hills';h.x=(Math.random()<.5?-1:1)*rnd(250,850);h.w=rnd(110,260);h.h=rnd(70,190)*(Math.abs(h.x)/500+.4);cc.set(PEAK[Math.random()*PEAK.length|0]);h.c=[cc.r,cc.g,cc.b]}
function cloud(c,z){const high=STAGES[G.stage].scene!=='cloud';Object.assign(c,{z,x:rnd(-700,700),y:high?rnd(150,330):rnd(4,30),s:rnd(38,95),a:rnd(.25,.6)});if(!high&&Math.random()<.4){c.y=rnd(120,300)}}
function dress(s,fresh){want=s;tall=0;if(!fresh)return;scene=s;blocks.forEach((b,i)=>block(b,-i*DEEP/BN));peaks.forEach((b,i)=>peak(b,-i*DEEP/HN));for(let i=0;i<16;i++)cloud(clouds[i]||=(clouds.push({}),clouds[i]),-i*140)}
function scenery(dt,ds){for(const b of blocks){b.z+=ds;if(b.z>60)block(b,b.z-DEEP)}for(const b of peaks){b.z+=ds;if(b.z>240)peak(b,b.z-DEEP)}for(const c of clouds){c.z+=ds;if(c.z>20)cloud(c,c.z-2240)}
  let n=0;for(const b of blocks)if(b.on){o3.rotation.set(0,0,0);o3.position.set(b.x,0,b.z);o3.scale.set(b.w,b.h,b.d);o3.updateMatrix();city.setMatrixAt(n,o3.matrix);city.instanceColor.setXYZ(n++,...b.c)}city.count=n;city.visible=n>0;city.instanceMatrix.needsUpdate=city.instanceColor.needsUpdate=true;
  n=0;for(const b of peaks)if(b.on){o3.position.set(b.x,-4,b.z);o3.scale.set(b.w,b.h,b.w);o3.updateMatrix();hills.setMatrixAt(n,o3.matrix);hills.instanceColor.setXYZ(n++,...b.c)}hills.count=n;hills.visible=n>0;hills.instanceMatrix.needsUpdate=hills.instanceColor.needsUpdate=true;
  for(const m of[B,K,py,isl])if(m.visible){m.position.z+=ds;if(m.position.z>260)m.visible=false}}
// ---- the light of each stage, faded from one to the next
const theme=s=>({top:new T.Color(s.top),low:new T.Color(s.low),sun:new T.Color(s.sun),gA:new T.Color(s.gA),gB:new T.Color(s.gB),at:new T.Vector3(...s.sunAt),night:s.night,g:s.ground});
const TH=STAGES.map(theme);let from=0,to=0,fade=1;const wash=new T.Color;
function look(i,now){if(now){from=to=i;fade=1}else if(i!==to){from=to;to=i;fade=0}}
function light(dt){fade=Math.min(1,fade+dt/3.5);const a=TH[from],b=TH[to],k=ease(fade);for(const n of['top','low','sun','gA','gB'])U[n].value.lerpColors(a[n],b[n],k);U.sunAt.value.lerpVectors(a.at,b.at,k);U.night.value=lerp(a.night,b.night,k);U.kind.value=a.g;U.kind2.value=b.g;U.mixk.value=k;U.t.value=G.t;
  const n=U.night.value;S.fog.color.copy(U.low.value);amb.color.copy(U.top.value).lerp(wash.set(0xffffff),.6);amb.groundColor.copy(U.gA.value).lerp(wash.set(0x8899aa),.4);amb.intensity=lerp(2.3,1.5,n);key.color.copy(U.sun.value);key.intensity=lerp(2.2,1.1,n);key.position.copy(U.sunAt.value).multiplyScalar(100).add(wash.isColor?new T.Vector3(0,70,80):0)}
// ---- fire and smoke
function smoke(x,y,z,s=1,d=0){puffs.add({x,y,z,vx:rnd(-3,3),vy:rnd(0,5),size:1.5*s,grow:6*s,life:rnd(.6,1),r:.86-d,g:.86-d,b:.88-d,a:.55})}
function blast(x,y,z,s=1,world=1){for(let i=0;i<9*Math.min(s,2.4);i++){const a=rnd(0,6.3),v=rnd(4,30)*s;puffs.add({x,y,z,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vz:rnd(-10,10),size:rnd(5,10)*s,grow:9*s,life:rnd(.35,.75),r:1,g:rnd(.45,.8),b:.18,a:1,glow:1,drag:2.5,world})}
  for(let i=0;i<8*Math.min(s,2.4);i++){const a=rnd(0,6.3),v=rnd(3,20)*s;puffs.add({x,y,z:z-2,vx:Math.cos(a)*v,vy:Math.sin(a)*v+6,size:rnd(4,8)*s,grow:11*s,life:rnd(.8,1.6),r:.2,g:.18,b:.2,a:.75,drag:1.6,world})}
  puffs.add({x,y,z:z+3,size:22*s,grow:60*s,life:.16,r:1,g:.95,b:.8,glow:1,world});
  for(let i=0;i<7;i++)debris.push({x,y,z,vx:rnd(-45,45),vy:rnd(-15,55),vz:rnd(-90,60)*world,a:rnd(0,6),s:rnd(1,3)*Math.sqrt(s),t:rnd(.9,1.6),h:rnd(0,1)})}
const pop=(x,y,z,t,c)=>{const v=new T.Vector3(x,y,z).project(C);G.pops.push({x:(v.x+1)/2*W,y:(1-v.y)/2*H,t:0,s:t,c})};
// ---- foes
let waves=0,nextWave=0,order=0;
const level=()=>G.stage+G.tour*3;
function attack(n){const d=level();for(const f of ATTACKS[n](d,P)){const k=FOES[f.type],m=take(f.type);m.scale.setScalar(k.s*(f.boss?1.35:1));m.position.set(0,-900,0);foes.push({...f,k,m,t:-f.wait,hp:f.boss?26+G.tour*8:k.hp,r:k.r*(f.boss?1.3:1),x:f.x||0,y:f.ground?6:-900,z:f.ground?-1900:-3000,px:0,py:0,bank:0,left:f.shots,next:rnd(1.4,3),lock:0,sent:0,id:++order});G.seen++}
  if(n==='tail'&&!G.demo){shout(SAY.tail,1.8,'warn');snd.beep(520,.3,.14,'square',380)}if(n==='boss')shout(SAY.boss,2.6,'warn')}
function hurt(e,n,by){e.hp-=n;e.flash=.08;if(e.hp>0){if(by==='msl')blast(e.x,e.y,e.z,.7);return}e.dead=true;const s=e.k.r/17*(e.boss?1.4:1);blast(e.x,e.y,e.z,Math.max(1,s));snd.play('boom',cl(1.1+e.z/1100,.25,.9),rnd(.85,1.15));
  const pts=Math.round(e.k.score*mult()*(e.boss?3:1)/100)*100;if(!G.demo)G.score+=pts;G.kills++;pop(e.x,e.y+8,e.z,pts.toLocaleString('en'),'#ffd24a')}
const mult=()=>1.5+G.tour*.5;
function fire(e){if(G.chase)return;const aim=theirs.filter(m=>!m.lost).length;if(aim>=2+Math.min(4,level()/1.5))return;e.left--;theirs.push({x:e.x,y:e.y-1,z:e.z+4,vx:0,vy:0,vz:250+level()*9,t:0,m:(q=>{q.scale.setScalar(1.7);return q})(take('aim9'))});if(!G.demo)snd.play('whoosh',.28,.8)}
function moveFoes(dt,ds){for(const e of foes){e.t+=dt;if(e.flash)e.flash=Math.max(0,e.flash-dt);if(e.t<0)continue;
    if(e.ground){e.z+=ds;e.m.position.set(e.x,e.y-6,e.z);e.m.rotation.set(0,.5,0);if(e.z>40)e.gone=true}
    else{const p=e.at(e.t);if(!p||p.z>120){e.gone=true;continue}const vx=e.seen?(p.x-e.x)/Math.max(dt,.004):0,vy=e.seen?(p.y-e.y)/Math.max(dt,.004):0;e.seen=1;Object.assign(e,p);e.bank+=(cl(-vx*.011*(e.nose?-1:1),-1.25,1.25)-e.bank)*Math.min(1,dt*5);
      e.m.position.set(e.x,e.y,e.z);e.m.rotation.set(cl(vy*.004,-.5,.5)*(e.nose?-1:1),e.nose?Math.PI+cl(vx*.002,-.4,.4):cl(-vx*.004,-.6,.6),e.bank,'YXZ');
      if(e.k.trail&&Math.random()<dt*50)smoke(e.x,e.y,e.z-8,.7);
      if(Math.abs(e.z)<9&&Math.hypot(e.x-P.x,e.y-P.y)<e.r*.75+3&&G.mode==='play'){hurt(e,99);hit(45)}}
    if(e.left>0&&e.z<-300&&e.z>-1050&&(e.next-=dt)<0){e.next=rnd(1.6,3.4)-Math.min(1,level()*.1);fire(e)}}
  for(let i=foes.length;i--;){const e=foes[i];if(e.dead||e.gone){give(e.type,e.m);foes.splice(i,1)}}}
// ---- the sight and the locks
const V=new T.Vector3;const sight={x:W/2,y:H/2,wx:0,wy:0};const px=(x,y,z)=>{V.set(x,y,z).applyMatrix4(C.matrixWorldInverse);const behind=V.z>-2;V.applyMatrix4(C.projectionMatrix);return[(V.x+1)/2*W,(1-V.y)/2*H,behind]};
function aim(dt){sight.wx=P.x+P.vx*.62;sight.wy=P.y+P.vy*.55+2;const[a,b]=px(sight.wx,sight.wy,-300),k=1-Math.exp(-dt*16);sight.x+=(a-sight.x)*k;sight.y+=(b-sight.y)*k;G.locks=[];
  for(const e of foes){if(e.t<0)continue;const[x,y,back]=px(e.x,e.y,e.z);e.sx=x;e.sy=y;const see=!back&&e.z<-70&&e.z>-1150&&x>0&&x<W&&y>0&&y<H,d=Math.hypot(x-sight.x,y-sight.y);if(!see){e.lock=0;continue}
    if(!e.lock&&d<92&&G.msl>0&&(G.mode==='play')){e.lock=G.t;if(!G.demo)snd.beep(1500,.05,.09)}if(e.lock)G.locks.push(e)}
  G.locks.sort((a,b)=>a.lock-b.lock)}
let gunT=0,mslT=0,side=1,gunS=0;
function guns(dt){gunT-=dt;if(!I.gun||G.mode!=='play')return;while(gunT<=0){gunT+=.055;side=-side;const e=foes.filter(e=>e.t>0&&e.z<-30&&e.z>-620&&Math.hypot(e.sx-sight.x,e.sy-sight.y)<Math.max(48,e.r*620/-e.z)).sort((a,b)=>b.z-a.z)[0],tx=e?e.x+rnd(-4,4):sight.wx+(sight.wx-P.x)*.8+rnd(-5,5),ty=e?e.y+rnd(-3,3):sight.wy+(sight.wy-P.y)*.8+rnd(-5,5),tz=e?e.z:-560,l=Math.hypot(tx-P.x,ty-P.y,tz)/1500;
    bullets.push({x:P.x+side*1.2,y:P.y+.6,z:-9,vx:(tx-P.x)/l,vy:(ty-P.y)/l,vz:tz/l,t:l,e})}
  if((gunS-=dt)<0){gunS=.5;if(!G.demo)snd.play('gatling',.4,1,.55)}}
function launch(){if(G.mode!=='play'||G.msl<=0)return;const e=G.locks.find(e=>e.sent*6<e.hp);if(!e&&G.locks.length)return;G.msl--;side=-side;if(e)e.sent++;
  mine.push({x:P.x+side*4.5,y:P.y-1,z:-2,vx:P.vx+side*26,vy:P.vy-12,vz:-90,t:0,e,m:(q=>{q.scale.setScalar(1.6);return q})(take('aim9'))});if(!G.demo)snd.play('whoosh',.55,rnd(.95,1.1))}
function missiles(dt,ds){for(const m of mine){m.t+=dt;const e=m.e;if(e&&(e.dead||e.gone)){m.e=null}m.vz=Math.max(-980,m.vz-1300*dt);if(m.e&&m.t>.12){const T0=Math.max(.05,(m.z-e.z)/-Math.min(m.vz,-60)),k=Math.min(1,dt*(7+m.t*9));m.vx+=((e.x-m.x)/T0-m.vx)*k;m.vy+=((e.y-m.y)/T0-m.vy)*k;
      if(e.z>m.z)m.vz=Math.min(900,m.vz+3200*dt)}
    const oz=m.z;m.x+=m.vx*dt;m.y+=m.vy*dt;m.z+=m.vz*dt;const n=Math.ceil(Math.abs(m.vz*dt)/9);for(let i=0;i<n;i++)if(m.t>.05)puffs.add({x:m.x,y:m.y,z:lerp(oz,m.z,i/n)+3,size:.9,grow:3.6,life:.75,r:.95,g:.95,b:.97,a:.6,vx:rnd(-2,2),vy:rnd(-2,2)});
    puffs.add({x:m.x,y:m.y,z:m.z+3,size:3.4,life:.05,r:1,g:.7,b:.3,glow:1,world:0});m.m.position.set(m.x,m.y,m.z);V.set(m.x-m.vx,m.y-m.vy,m.z-m.vz);m.m.lookAt(V);
    if(m.e&&Math.hypot(m.x-e.x,m.y-e.y)<e.r+6&&Math.abs(m.z-e.z)<Math.max(20,Math.abs(m.vz-200)*dt*1.5)){e.sent=Math.max(0,e.sent-1);hurt(e,6,'msl');m.done=1}else if(m.t>2.6||m.y<0||m.z>60){if(m.e)m.e.sent=Math.max(0,m.e.sent-1);if(m.y<0)blast(m.x,1,m.z,.8);m.done=1}}
  let near=9;for(const m of theirs){m.t+=dt;const d=-m.z/m.vz;if(d>.5&&!m.lost){const k=56+level()*7;m.vx+=cl((P.x+P.vx*.25-m.x)/Math.max(.1,d)-m.vx,-k*dt*3,k*dt*3);m.vy+=cl((P.y+P.vy*.25-m.y)/Math.max(.1,d)-m.vy,-k*dt*3,k*dt*3);near=Math.min(near,d)}
    const oz=m.z;m.x+=m.vx*dt;m.y=Math.max(3,m.y+m.vy*dt);m.z+=m.vz*dt;const n=Math.ceil(m.vz*dt/6);for(let i=0;i<n;i++)puffs.add({x:m.x,y:m.y,z:lerp(oz,m.z,i/n)-4,size:1,grow:3.4,life:.9,r:.9,g:.86,b:.84,a:.6,vx:rnd(-2,2),vy:rnd(-2,2),world:.35});
    puffs.add({x:m.x,y:m.y,z:m.z+2,size:5,life:.05,r:1,g:.4,b:.2,glow:1,world:0});m.m.position.set(m.x,m.y,m.z);m.m.rotation.set(0,Math.PI,G.t*6);
    if(!m.past&&m.z>-6){m.past=1;const q=Math.hypot(m.x-P.x,m.y-P.y);if(q<10&&!m.lost&&G.mode==='play'){m.done=1;hit(25)}else if(q<34&&G.mode==='play'&&!G.demo){G.score+=200;pop(P.x,P.y+12,0,'DODGED 200','#9fe8ff');snd.play('whoosh',.6,1.5)}}
    if(m.z>50||m.t>9)m.done=1}
  G.inbound=near;for(const[a,n]of[[mine,'aim9'],[theirs,'aim9']])for(let i=a.length;i--;)if(a[i].done){give(n,a[i].m);a.splice(i,1)}}
function tracers(dt,ds){shots.begin();for(let i=bullets.length;i--;){const b=bullets[i];b.t-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;if(b.t<=0){if(b.e&&!b.e.dead&&!b.e.gone){puffs.add({x:b.e.x+rnd(-5,5),y:b.e.y+rnd(-3,3),z:b.e.z+4,size:4,life:.12,r:1,g:.85,b:.4,glow:1,world:0});hurt(b.e,.5)}bullets.splice(i,1);continue}V.set(b.x+b.vx,b.y+b.vy,b.z+b.vz);shots.put(b.x,b.y,b.z,.35,.35,16,[1,.8,.3],V)}shots.end();
  bits.begin();for(let i=debris.length;i--;){const d=debris[i];d.t-=dt;if(d.t<=0||d.y<0){debris.splice(i,1);continue}d.vy-=50*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.z+=(d.vz+ds/Math.max(dt,.001)*.5)*dt;d.a+=dt*9;if(Math.random()<dt*22)smoke(d.x,d.y,d.z,.6,.55);const g=.35+d.h*.3;bits.put(d.x,d.y,d.z,d.s*1.6,d.s*.3,d.s,[g,g,g*1.05],null,[d.a,d.a*.7,d.a*1.3])}bits.end()}
// ---- the player
let shake=0,jolt=0,slow=0;
function hit(n){if(G.mode!=='play'||P.inv>0)return;shake=1;jolt=.3;P.inv=1.2;blast(P.x,P.y,2,.7,0);snd.play('boom',.9,1.3);if(G.demo)return;G.armour-=n;G.red=1;if(G.armour<=0){G.armour=0;G.lives--;go('down');P.vy=20;snd.play('boom',1,.7)}else if(G.armour<=32)shout('ARMOUR LOW',1.4,'warn')}
function pilot(dt){const live=G.mode==='play',auto=G.demo||!live;let r=cl(I.r,-1,1),p=cl(I.p,-1,1);if(auto)[r,p]=brain();
  P.vx+=(r*104-P.vx)*Math.min(1,dt*4.6);P.vy+=(p*74-P.vy)*Math.min(1,dt*4.6);
  P.x+=P.vx*dt;P.y+=P.vy*dt;for(const[k,v,a,b]of[['x','vx',-128,128],['y','vy',10,122]]){if(P[k]<a||P[k]>b){P[k]=cl(P[k],a,b);P[v]*=.5}}
  P.bank+=(-r*1.02-P.bank)*Math.min(1,dt*6);P.pitch+=(p*.42-P.pitch)*Math.min(1,dt*6);P.inv=Math.max(0,P.inv-dt);
  if(G.mode!=='launch'){const boss=foes.some(e=>e.boss),on=I.thr>.8&&G.mode==='play';G.burn=on?G.burn-dt:Math.min(3.5,G.burn+dt*.6);if(on&&G.burn<=0)I.thr=.5;if(on&&!G.lit&&!G.demo){snd.play('whoosh',.7,.6);shake=.4}G.lit=on;
    G.thr=G.mode==='clear'||on?1:boss?.4:.55;const v=Math.min(540,410+level()*12);G.speed+=((G.mode==='clear'?560:on?v+210:v)-G.speed)*Math.min(1,dt*(on?3:1.6));if(G.chase)chase(dt,v)}}
// ---- a missile from behind. Steering does not shake it off: only full power does. gap: 1 when it shows up, 0 when it hits
function chaser(){G.chased++;G.burn=3.5;if(I.thr>.8)I.thr=.5;G.chase={gap:1,m:(q=>{q.scale.setScalar(2.1);return q})(take('aim9'))};if(!G.demo)snd.beep(520,.5,.16,'square',980)}
function chaseEnd(){if(G.chase)give('aim9',G.chase.m);G.chase=null}
function chase(dt,v){const c=G.chase;if(G.mode!=='play'){chaseEnd();return}c.gap+=((G.speed-v)/210*.62-.19-Math.min(.06,level()*.008))*dt;if(G.demo&&c.gap<.62)I.thr=1;
  const z=4+c.gap*25,x=P.x+Math.sin(G.t*2.2)*3*c.gap+4*c.gap,y=P.y-1-c.gap*5.5;c.m.position.set(x,y,z);c.m.rotation.set(-.1,Math.sin(G.t*2.2)*.05,G.t*5);c.x=x;c.y=y;c.z=z;
  puffs.add({x,y,z:z+3,size:2.2,life:.05,r:1,g:.55,b:.2,glow:1,world:0});if(Math.random()<dt*40)puffs.add({x,y,z:z+3.5,size:.5,grow:3,life:.25,r:.9,g:.9,b:.92,a:.4,world:.06});
  if(c.gap<=0){chaseEnd();hit(40)}else if(c.gap>1.3){chaseEnd();if(!G.demo){G.score+=5000;pop(P.x,P.y+12,0,'OUTRAN IT 5,000','#9fe8ff');snd.tune([[660,0,.1],[880,.1,.1],[1320,.2,.25]])}}}
// flies the demo, and the jet between stages
function brain(){if(G.mode==='launch')return[0,0];if(G.mode!=='play')return[cl(-P.x/40-P.vx/90,-1,1),cl((60-P.y)/30-P.vy/60,-1,1)];
  const m=theirs.find(m=>!m.lost&&m.z<-40&&-m.z/m.vz<.8);const e=foes.filter(e=>e.t>0&&e.z<-90&&e.z>-950).sort((a,b)=>(a.lock?1:0)-(b.lock?1:0)||b.z-a.z)[0];I.gun=!!e&&Math.hypot(e.sx-sight.x,e.sy-sight.y)<70&&e.z>-600;if(G.locks.length&&Math.random()<.05)launch();
  let x=e?(e.sx-sight.x)/170:Math.sin(G.t*.6)*.4-P.x/160,y=e?-(e.sy-sight.y)/170:(55-P.y)/50;const b=blocks.find(b=>b.on&&b.haz&&b.z<0&&b.z>-420&&Math.abs(b.x-P.x)<b.w/2+16);if(b)x=P.x<b.x?-1:1;if(m)x=m.dir||=P.x>0?-1:1;if(P.y<30)y=Math.max(y,.5);return[cl(x,-1,1),cl(y,-1,1)]}
function crash(){for(const b of blocks)if(b.on&&b.z>-14&&b.z<14&&Math.abs(b.x-P.x)<b.w/2+4&&P.y<b.h+2){hit(25);P.y=Math.min(122,b.h+14);P.vy=60;return}
  if(B.visible&&Math.abs(B.position.z)<14&&Math.abs(P.y-78)<8&&P.inv<=0){hit(45);P.vy=P.y>78?50:-50}
  if(isl.visible&&Math.abs(isl.position.z)<60&&Math.abs(isl.position.x-P.x)<PASS.w&&P.y<PASS.h)hit(45)}
function pose(dt){jet.position.set(P.x,P.y,0);jet.rotation.set(P.pitch*.8,-P.vx*.0016,P.bank,'YXZ');jet.visible=!(P.inv>0&&G.mode==='play'&&(G.t*14|0)%3===0)&&G.mode!=='down'||G.mode==='down'&&G.t-G.t0<1.2;
  const ab=G.thr>.82||G.mode==='launch'?1:0;for(const f of flames){const s=(.45+G.thr*.4+ab*.75)*rnd(.85,1.15);f.scale.set(1+ab*.15,1+ab*.15,s)}
  if(G.mode==='play'&&Math.abs(P.bank)>.7&&Math.random()<dt*60)for(const s of[-1,1])puffs.add({x:P.x+s*JET.tip*Math.cos(P.bank),y:P.y+s*JET.tip*Math.sin(P.bank),z:3,size:.35,grow:.8,life:.35,r:1,g:1,b:1,a:.4,world:.3});
  if(G.armour<=32&&G.mode==='play'&&!G.demo&&Math.random()<dt*30)smoke(P.x,P.y,6,.9,.6);
  shadow.visible=!sea()&&G.mode!=='down';shadow.position.set(P.x,.6,0);shadow.scale.set(7,1,9);
  P.tilt+=(P.bank*.3-P.tilt)*Math.min(1,dt*7);shake=Math.max(0,shake-dt*1.6);const q=shake*shake*3+(ab?.08:0);C.position.set(P.x*.93+rnd(-q,q),P.y*.88+11.5+rnd(-q,q),31);C.rotation.set(-.055+P.vy*.0011,-P.vx*.0009,P.tilt,'YXZ');
  const fv=58+(G.speed-420)*.022+(ab?3:0);if(Math.abs(C.fov-fv)>.05){C.fov+=(fv-C.fov)*Math.min(1,dt*3);C.updateProjectionMatrix()}
  if(G.mode==='launch'&&G.t-G.t0<.9){const k=1-ease((G.t-G.t0)/.9);C.position.x+=k*22;C.position.y-=k*6;C.rotation.y+=k*.62}
  C.updateMatrixWorld();sky.position.copy(C.position);ground.position.x=0;S.updateMatrixWorld()}
const sea=()=>TH[to].g===0||TH[to].g===3;
// ---- the run of the game
function shout(s,t=2,k=''){G.say={s,t,k,at:G.t}}
function clear(){chaseEnd();for(const e of foes)give(e.type,e.m);for(const m of[...mine,...theirs])give('aim9',m.m);foes.length=mine.length=theirs.length=bullets.length=debris.length=0;puffs.clear()}
function go(m){G.mode=m;G.t0=G.t}
function stage(i,fresh){G.stage=i;const s=STAGES[i];G.dist=0;G.kills=G.seen=0;G.ended=false;waves=0;nextWave=1500;G.armour=100;G.msl=50;G.chased=0;look(i,fresh);dress(s.scene,fresh);if(s.scene==='sea'&&!G.demo||s.scene==='sea'&&fresh){isl.visible=true;isl.position.set(PASS.x,0,-3200)}if(s.scene==='city'){py.visible=true;py.position.set(210,0,-2600)}}
function begin(cont){clear();G.demo=false;if(!cont){G.stage=0;G.tour=0}G.score=0;G.lives=3;Object.assign(P,{x:0,y:DECK.y,vx:0,vy:0,bank:0,pitch:0,inv:0,tilt:0});
  if(cont){stage(G.stage,true);P.y=60;P.inv=2.5;go('intro')}else{stage(0,true);K.visible=true;K.position.set(...DECK.at);B.visible=false;G.speed=0;go('launch');snd.play('gear',.5)}snd.music(true)}
function demo(){clear();G.demo=true;stage(Math.random()*4|0,true);G.tour=0;P.x=0;P.y=60;G.mode='play';for(const m of[K,B])m.visible=false;G.dist=600}
function rank(){return G.table.findIndex(e=>G.score>e[1])}
function start(){snd.wake();if(G.demo||G.mode==='title')return begin();if(G.mode==='over'){if(G.t-G.t0>.8)begin(true);return}if(G.mode==='name')return letter(true);if(G.mode==='play'||G.mode==='paused'){if(G.mode==='paused'){G.mode='play';snd.music(true)}else{G.mode='paused';snd.music(false);snd.engine(0,false)}}}
// three letters for the high score table, picked with the stick
const AZ='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-';let rep=0;
function letter(done){const n=G.name;if(done){if(n.i<2){n.i++;snd.beep(900,.08);return}n.done=1;G.table.splice(n.rank,0,[n.s.map(i=>AZ[i]).join(''),G.score]);G.table.length=5;save('table',G.table);snd.tune([[660,0,.12],[880,.12,.12],[1320,.24,.3]]);G.last=n.rank;go('table')}}
function naming(dt){rep-=dt;const n=G.name,p=I.p,r=I.r;if(Math.abs(p)<.4&&Math.abs(r)<.4){rep=0;return}if(rep>0)return;rep=.16;snd.beep(600,.03,.07);if(Math.abs(p)>Math.abs(r))n.s[n.i]=(n.s[n.i]+(p>0?1:AZ.length-1))%AZ.length;else n.i=cl(n.i+Math.sign(r),0,2)}
function press(k){snd.wake();if(k==='start')return start();if(G.mode==='name'){if(k==='gun'||k==='msl')letter(true);return}if(G.demo&&(k==='gun'||k==='msl'))return begin();if(k==='msl'){I.msl=true;mslT=.22;launch()}}
function play(dt,ds){const s=STAGES[G.stage];G.dist+=ds;if(I.msl&&(mslT-=dt)<0){mslT=.16;if(G.locks.length)launch()}
  if(!G.demo)G.score+=Math.round(ds*.05*mult());
  const last=s.len-2600,when=[.4,.68][G.chased];if(!G.chase&&when&&G.dist>s.len*when&&(G.chased<1||level()>1)&&!foes.some(e=>e.boss)&&!theirs.length)chaser();
  if(!G.chase&&G.dist>nextWave&&G.dist<last&&foes.length<9){attack(s.pool[waves<s.pool.length?waves:Math.random()*s.pool.length|0]);waves++;nextWave=G.dist+Math.max(900,1750-level()*70)}
  if(G.dist>last&&!G.ended){G.ended=true;if(s.end==='bridge'){B.visible=true;B.position.set(0,0,-2500);if(!G.demo)shout(SAY.gate,2.4)}if(s.end==='boss'&&!G.demo)attack('boss')}
  const boss=foes.some(e=>e.boss);if(G.dist>s.len&&!boss){if(G.demo)return demo();go('clear');for(const m of theirs)m.lost=1;for(const e of foes)if(!e.ground)e.gone=true;G.hitRate=G.seen?Math.min(1,G.kills/G.seen):1;G.bonus=Math.round(G.hitRate*100)*100+G.msl*100+G.armour*50;G.perfect=G.hitRate>=.999;if(G.perfect)G.bonus+=20000;snd.tune([[523,0,.15],[659,.15,.15],[784,.3,.15],[1047,.45,.5]]);snd.play('gear',.3)}
  crash();if(boss&&G.dist>s.len+16000)for(const e of foes)e.gone=true}
let last=performance.now(),siren=0,quiet=0;
function frame(now){requestAnimationFrame(frame);const real=Math.min(.05,Math.max(0,(now-last)/1000));last=now;step(real)}
export function step(real){
  if(G.mode==='paused'){draw(G,I,P,sight,theirs,px);return}
  slow=Math.max(0,slow-real);const dt=real;G.t+=dt;const e=G.t-G.t0;jolt=Math.max(0,jolt-dt);if(G.red)G.red=Math.max(0,G.red-dt*2.2);
  if(G.mode==='title'){demo()}
  if(G.mode==='launch'){if(e<.9)G.speed=0;else{G.speed=Math.min(430,G.speed+250*dt);if(!K.gone){K.gone=1;snd.play('boom',.6,.6);snd.play('whoosh',.9,.6)}}if(e>1.7)P.y+=(62-P.y)*dt*.9;if(e>3.6){K.gone=0;go('intro')}}
  if(G.mode==='intro'&&e>2.6)go('play');
  if(G.mode==='down'){if(e<1.2){P.y-=dt*(8+e*40);P.x+=dt*20;if(Math.random()<dt*50)smoke(P.x,P.y,3,1.6,.6)}else if(!G.boomed){G.boomed=1;blast(P.x,P.y,0,1.8,.3);snd.play('boom',1,.8);shake=1}if(e>2.6){G.boomed=0;if(G.lives>0){G.armour=100;G.msl=Math.max(G.msl,30);P.x=0;P.y=60;P.vx=P.vy=0;P.inv=2.5;for(const m of theirs)m.done=1;go('play');shout('NEW JET',1.4)}else{G.rank=rank();if(G.rank>=0){G.name={s:[0,0,0],i:0,rank:G.rank};go('name');snd.music(false)}else{go('over');snd.music(false)}}}}
  if(G.mode==='clear'){if(e>1&&!G.paid){G.paid=1;G.score+=G.bonus}if(e>5.2){G.paid=0;let n=G.stage+1;if(n>=STAGES.length){n=0;G.tour++}stage(n);go('intro')}}
  if(G.mode==='name'){if(G.name.i>2||e>40){while(!G.name.done){letter(true)}}else naming(dt)}
  if(G.mode==='table'&&e>5)go('over');
  if(G.mode==='over'&&e>12){G.score=0;demo()}
  pilot(dt);const ds=G.speed*dt;U.scroll.value=(U.scroll.value+ds)%28800;scenery(dt,ds);
  if(G.mode==='play')play(dt,ds);
  moveFoes(dt,ds);pose(dt);aim(dt);guns(dt);missiles(dt,ds);tracers(dt,ds);
  // the clouds are puffs too, one frame at a time
  const n=U.night.value;for(const c of clouds){const l=U.low.value,k=cl((c.z+2200)/600,0,1)*cl((10-c.z)/120,0,1)*c.a;if(k>.01)for(let i=0;i<2;i++)puffs.add({x:c.x+(i?c.s*.8:0),y:c.y+(i?-c.s*.12:0),z:c.z,size:c.s*(i?.7:1),life:1e-4+dt,max:1e-4+dt,rot:c.s+i,r:lerp(1,l.r,.45)*(1-n*.75),g:lerp(1,l.g,.45)*(1-n*.75),b:lerp(1,l.b,.45)*(1-n*.6),a:k*.55,world:0})}
  puffs.step(dt*.5,G.speed);light(dt);
  if((G.inbound<1.5||G.chase)&&G.mode==='play'&&!G.demo){if((siren-=dt)<0){siren=G.chase?.08+Math.max(0,G.chase.gap)*.3:.12;snd.beep(1100,.07,.1,'square',800)}}
  snd.engine(G.thr,!G.demo&&['play','intro','launch','clear'].includes(G.mode));if(!window.__blind){R.render(S,C);draw(G,I,P,sight,theirs,px)}}
// ---- the cabinet's controls. The arcade calls set, start and get (see arcade/machine.js); its buttons arrive as key presses
window.__cab={set(n,v){if(n==='r')I.r=v;else if(n==='p')I.p=v;else if(n==='thr')I.thr=v},start(){press('start')},
  get(){const fly=['play','intro','launch','clear'].includes(G.mode)&&!G.demo;return{on:!G.demo&&!['over','table','name','paused','title'].includes(G.mode),air:G.mode!=='launch'||G.t-G.t0>1.7,nose:P.pitch*1.1,wing:Math.sin(P.bank)*.9,rpm:G.thr,thr:G.mode==='play'&&G.lit?1:.5,cat:G.mode==='launch'&&G.speed>5&&G.speed<420,crash:jolt>0||G.mode==='down'&&!!G.boomed}}};
const KEYS={Space:'gun',KeyF:'msl',Enter:'start'},held=new Set,stick=()=>{const k=n=>+held.has(n);I.r=k('ArrowRight')-k('ArrowLeft');I.p=k('ArrowDown')-k('ArrowUp')};
addEventListener('keydown',e=>{if(/^Shift/.test(e.code)&&!e.repeat)I.thr=1;const k=KEYS[e.code];if(k&&!e.repeat){press(k);if(k==='gun')I.gun=true}else if(/^Arrow/.test(e.code)){held.add(e.code);stick()}if(k||/^Arrow/.test(e.code))e.preventDefault()});
addEventListener('keyup',e=>{const k=KEYS[e.code];if(k==='gun')I.gun=false;if(k==='msl')I.msl=false;if(held.delete(e.code))stick()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&G.mode==='play'&&!G.demo)start()});
window.__game={G,P,I,foes,theirs,mine,step,stage,begin,go,brain,launch,B,pilotAI(on){window.__ai=on}};
document.fonts.load('700 40px Rubik').catch(()=>{});demo();if(!window.__hold)requestAnimationFrame(frame);
