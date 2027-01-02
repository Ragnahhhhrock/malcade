// How the arcade's own gamers play each machine. A bot works the same controls you do (machine.js draws them), so the stick tilts,
// the buttons sink and flare, the wheel turns and the cabinet moves on its rams, and the player's hands and feet follow the controls.
import * as T from 'three';
const PI=Math.PI,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=(a,b)=>a+Math.random()*(b-a),any=a=>a[Math.random()*a.length|0],to=(a,b,r)=>a+clamp(b-a,-r,r);
// Where the player stands (z from the middle of the machine), and what each hand does. An array is a set of buttons to press.
// seat: [height of the hips, z] of a machine you sit in. up: height of a floor of its own to stand on
const upright=(L,R,o={})=>({z:.8,L,R,...o}),jump=upright('rest',['jump'],{beat:[.35,.9]}),draw={z:.86,L:'rest',R:'pen',edge:[-.4,1.03,.47]},car={seat:[.95,.34],car:1},fly={seat:[1.2,.4],fly:1};
export const HOW={
bellhop:jump,moonpaw:jump,sketchbound:jump,typerush:upright('rest',['k0','k1','k2','k3'],{beat:[.7,1.6]}),
bubblebauble:upright('cannon',['fire'],{beat:[.7,1.4],la:[0,.16,-.06]}),tinselpatrol:upright('rest','tool',{z:.76}),stuckinline:{z:.42,L:'hip',R:'stick',edge:[0,0,0]},
outbackrun:car,handbrakehero:{...car,hand:1},tiltrally:{z:1.03,wheel:1},kestrelstrike:upright('stick',['p0','p1'],{beat:[.12,.4]}),
jingleflip:{z:.95,L:['fl'],R:['fr'],beat:[.3,1],side:1,lean:.1},baublesmash:{z:1.06,hammer:1},pumpkinsmash:{z:1.06,hammer:1},
freohunt:upright('stick',['sel'],{z:.66,adult:1,lean:.1,la:[-.02,.0,.145],beat:[2,4]}),santaputt:{at:[-.52,-.36],yaw:-PI/2,up:.14,putt:1},findbarry:upright('ball',['sel'],{beat:[2,4]}),breakdancehero:{at:[0,.3],up:.18,dance:1},sausagesizzlehero:{z:.72,L:'rest',R:'tool',edge:[-.5,1.0,.3]},
shaperush:draw,shaperecall:draw,doodleduel:draw,kickflipcity:{at:[0,.42],yaw:-PI/2,up:.36,skate:1},tablahero:{z:1.02,drum:1},
hornetbay:fly,ranairwing:fly,projectx15:fly,flykaitak:{...fly,yoke:1},striketris:{z:.9,gun:1},crossfaderhero:{z:.62,dj:1,lean:.22},lanparty1998:{seat:[.62,.68],desk:1}};
const v=new T.Vector3,q=new T.Vector3;
export class Bot{
  constructor(o,slug){this.o=o;this.m=o.m;this.h=HOW[slug];this.t=Math.random()*50;this.on=false;this.joy=0;this.mood=1;this.next=rnd(6,24);this.hands=[{},{}];this.c=n=>this.m.controls.find(c=>c.n===n);this.n=[rnd(0,9),rnd(0,9),rnd(0,9)]}
  // ---- taking the machine and giving it back
  start(){const m=this.m;if(this.on||m.open)return;this.on=true;m.begun=true;m.wake?.();
    if(m.smash){m.smash.now=()=>this.set.map(s=>({...s,out:s.out}));this.set=m.smash.tree?[0,1,2,3,4].map(i=>this.bauble(i)):m.smash.s.at.map(([x,y],i)=>({key:i,x,y,r:m.smash.s.r,kind:null,out:0,wait:rnd(0,2)}))}
    if(m.slate){this.ink=null;const s=m.slate;s.mode='draw';s.ink=[];s.board=()=>({b:[0,0,800,600],k:1,x:0,y:0});s.mesh.visible=true;m.parts.idle.visible=false;s.dirty=true}}
  stop(){const m=this.m;if(!this.on)return;this.on=false;this.joy=0;m.begun=false;if(m.smash){delete m.smash.now;m.smash.leave()}if(m.slate){delete m.slate.board;m.slate.leave()}m.drum?.leave();m.tip=null;
    for(const c of m.controls){c.v=c.t==='stick'||c.slide?[0,0]:c.v0||0;c.held=0;c.is=c.push=false;c.hand=undefined;c.dirs=null;c.sent=undefined;c.pull=c.swing=c.dir=c.tip=c.fly=c.sx=c.sy=c.kick=0;if(c.p){if(!c.rides)c.p.position.copy(c.rest);c.p.quaternion.copy(c.q)}m.show(c)}if(m.parts.sled)m.parts.sled.position.x=m.parts.gun.position.x;
    for(const g of Object.values(m.parts))g.userData.lamp?.color.setScalar(1);if(!m.open)m.rest?.()}
  // the cabinet settles on its rams after the driver lets go
  settle(dt){const m=this.m;if(!this.on&&!m.open&&m.d.ride&&Math.abs(m.pose.x)+Math.abs(m.pose.z)+Math.abs(m.pose.y)>1e-4)m.ride(null,dt)}
  bauble(i){const y=rnd(-.3,.24),w=(.4-y)*.42;return{key:{dead:false},kind:Math.random()<.14?'gold':'red',x:rnd(-w,w),y,r:.062,out:0,col:any([0xe0263c,0x3b7bff,0x9a4dff,0xff4fa0,0x2fc46a]),wait:i===undefined?rnd(.1,.8):i*.3}}
  noise(i,a=1){return(Math.sin(this.t*a*(1.1+i*.37)+this.n[i%3])+Math.sin(this.t*a*(2.3+i*.21)+this.n[(i+1)%3]*2))*.5}
  // where a place on a control is now, in the room
  spot(c,at){return v.set(...(at||c.at)).applyMatrix4(c.p.matrixWorld)}
  local(x,y,z){return v.set(x,y,z).applyMatrix4(this.m.cab.matrixWorld)}
  // ---- one step of play. P is the pose being asked for; aim(k, point, palm, curl) sends a hand to a point in the room, foot(k, point) a foot
  step(dt,P,aim,foot){const m=this.m,h=this.h,D=this.c;this.t+=dt;m.t+=dt;m.dt=dt;
    if(this.joy>0)this.joy-=dt;else if((this.next-=dt)<0){this.joy=2.6;this.mood=Math.random()<.72?1:-1;this.next=rnd(14,34)}
    const joy=this.joy>0,busy=!joy||h.seat,set=(c,x,r=7)=>{if(Array.isArray(c.v))c.v=c.v.map((a,i)=>to(a,x[i],r*dt));else c.v=to(c.v,x,r*dt)};
    // sticks and the like: push somewhere, hold, push somewhere else
    if(!(this.wait>0)){this.wait=rnd(.18,.7);this.push=any([[1,0],[-1,0],[0,-1],[0,1],[.8,-.8],[-.8,-.8],[0,0]])}this.wait-=dt;
    for(const c of m.controls){if(c.t==='stick'&&!h.fly)set(c,busy?this.push:[0,0]);else if(c.t==='aim')set(c,busy?this.noise(0,.8):0,2);else if(c.t==='dial'){if(busy&&this.noise(2,.6)>.35)c.p.rotation.x-=dt*2.4}else if(c.t==='ball'){if(busy){const s=dt*(2+2*Math.abs(this.noise(1)));c.p.rotateOnWorldAxis(AX,Math.sin(this.t*1.1)*s);c.p.rotateOnWorldAxis(AZ,Math.cos(this.t*.9)*s)}}else if(c.t==='press'&&!c.hit2)c.v=to(c.v,c.bot?1:0,(c.bot?18:10)*dt)}
    if(h.fly)this.pilot(dt,set,D);if(h.car)this.drive(dt,set,D);
    if(h.wheel){const c=D('wheel');set(c,busy?clamp(this.noise(0,.9)*.75,-.6,.6):0,2.4);D('brake').bot=busy&&this.noise(2,.8)>.72}
    if(m.smash){if(busy)this.hammer(dt);m.smash.update(dt)}if(m.drum)m.drum.update(dt);
    if(h.gun){const c=D('gun');c.hand=busy?this.push.map(n=>n*.9):[0,0];c.sx=(c.sx||0)+(busy?this.noise(1,1.3)*520*dt:0);c.sy=(c.sy||0)+(busy?this.noise(2,1.1)*160*dt:0);c.is=busy&&this.t%1.7<.9;m.gun(c,dt,true,()=>0,(a,b,r)=>to(a,b,r*dt))}
    if(h.dj){for(const[n,s]of[['pa',1],['pb',-1]]){const c=D(n),scr=busy&&Math.sin(this.t*.45)*s>.35;c.scr=scr;c.p.rotation.y+=scr?Math.sin(this.t*11)*dt*7:-dt*3.5}set(D('fader'),Math.sin(this.t*.9),3)}
    if(h.desk){m.tip={x:.5+this.noise(0,1.2)*.5,y:.5+this.noise(1,1.4)*.5};const b=m.controls.find(c=>c.t==='typing');b.v=busy&&Math.sin(this.t*19)>0?1:0}
    if(h.putt)this.putt(dt,busy);if(h.skate)this.skate(dt,busy);
    const tool=m.controls.find(c=>c.t==='tool');if(tool){const a=this.t*2.1;m.tip=busy?{x:.5+Math.sin(a)*.26,y:(h.edge?.3:.34)+Math.sin(a*1.7)*.12}:null;if(Math.sin(a*1.7)>.9)tool.whack=1;m.wield(tool,dt)}
    if(m.slate)this.draw(dt,busy);
    for(const c of m.controls)if(!['tool','pen','ball','mallet','typing'].includes(c.t)||c.t==='typing')m.show(c);
    if(h.skate){const c=D('deck');c.p.position.y=c.rest.y+c.fly}
    // lamps: each button flares as it goes down, and everything flashes when the game is won
    const k=joy&&this.mood>0?Math.sin(this.t*22)>0?1.9:.35:0;for(const c of m.controls){const l=c.p?.userData.lamp;if(l)l.color.setScalar(k||(c.n==='start'?.9:.8+(c.t==='press'?c.v*1.5:0)))}
    const tail=m.parts.tail?.userData.lamp;if(tail){const b=+(D('brake')?.v||0);tail.color.setScalar(k?k*.6:b>.15||h.hand&&+D('shift').v>.3?1.1:.16)}
    if(m.parts.seat)m.parts.seat.visible=true;
    m.cab.updateWorldMatrix(true,true);this.hold(dt,P,aim,foot,busy,joy)}
  // ---- the machines with a knack of their own
  pilot(dt,set,D){const m=this.m,s=D('stick');this.fx=clamp(this.noise(0,.55)*.9,-.8,.8);this.fy=clamp(this.noise(1,.5)*.7,-.6,.6);set(s,[this.fx,this.fy],2.2);const th=D('throttle');if(th)set(th,clamp(.6+this.noise(2,.4)*.5,0,1),1.2);for(const n of['red','yel','p0'])if(D(n))D(n).bot=n==='yel'?this.t%6.5<.25:n==='red'&&this.t%2.6<.9;
    const k=Math.min(1,dt*1.6);this.wing=(this.wing||0)+(-s.v[0]*.75-(this.wing||0))*k;this.nose=(this.nose||0)+(s.v[1]*.6-(this.nose||0))*k;m.ride({on:true,air:true,nose:this.nose,wing:this.wing,rpm:.7},dt)}
  drive(dt,set,D){const m=this.m,w=D('wheel');set(w,clamp(this.noise(0,.75)*.6,-.5,.5),2.2);const slow=this.noise(2,.5)>.62,g=D('gas'),b=D('brake')||D('shift');set(g,slow?.1:1,6);set(b,slow?1:0,6);this.sp=clamp((this.sp||.5)+(slow?-.55:.22)*dt,.35,1);
    const gear=this.sp>.75?2:1;m.ride({on:true,speed:this.sp,steer:w.v*2,off:this.noise(1,.4)>.85,gear},dt)}
  hammer(dt){const S=this.m.smash;for(const s of this.set){if(s.wait>0){s.wait-=dt;if(s.wait<=0&&!S.tree)s.kind=Math.random()<.12?'goldpumpkin':'pumpkin'}else s.out=S.tree?Math.min(1,s.out+dt*4):s.kind?1:0}
    this.sw=(this.sw??.6)-dt;if(!this.prey&&this.sw<.45){const l=this.set.filter(s=>s.out>.8&&s.kind);this.prey=any(l)||null;if(!this.prey)this.sw=.5}
    if(this.prey){const s=this.prey;S.tip=v.set(s.x,s.y,s.r).clone();if(this.sw<=0&&!this.down){this.down=1;S.hit=S.tip.clone();S.hr=s.r;S.t=0}if(this.sw<-.13){if(S.tree){s.key.dead=true;this.set[this.set.indexOf(s)]=this.bauble()}else{s.kind=null;s.out=0;s.wait=rnd(.9,2.4)}this.prey=null;this.down=0;this.sw=rnd(.5,1)}}}
  putt(dt,busy){const c=this.c('putter'),u=this.t%4.6;c.swing=(c.swing||0)*Math.exp(-dt*5);c.dir=Math.sin(this.t*.7)*.2;if(u>2&&u<3.1)c.pull=Math.min(1,(c.pull||0)+dt*1.1);else if(c.pull){c.swing=c.pull*1.5;c.pull=0}}
  skate(dt,busy){const c=this.c('deck'),u=this.t%3.4,tail=this.c('tail'),nose=this.c('nose');c.v=to(c.v,this.noise(0,.8)*.8,2.5*dt);const pop=u>2.5&&u<2.72;tail.v=to(tail.v,pop?1:0,12*dt);nose.v=to(nose.v,u>1.2&&u<1.35?1:0,12*dt);this.air=u>2.66&&u<3.2?Math.sin((u-2.66)/.54*PI):0;c.tip=(tail.v-nose.v)*(1-this.air);c.fly=this.air*.16}
  draw(dt){const S=this.m.slate,c=this.c('pen');if(!this.ink){const X=rnd(190,610),Y=rnd(190,410),R=rnd(90,150),n=any([3,4,5,40,10]);this.ink=[...Array(n+1)].map((_,i)=>{const a=-PI/2+i/n*PI*2,r=n===10&&i%2?R*.45:R;return[X+Math.cos(a)*r,Y+Math.sin(a)*r]});this.at=0;this.hover=.5;if(S.ink.length>2||S.d.fade)S.ink=S.d.fade?[]:S.ink.length>2?[]:S.ink;S.dirty=true}
    let p;if(this.hover>0){this.hover-=dt;p=this.ink[0];if(this.hover<=0)S.ink.push({p:[p],age:0,on:true})}else{const n=this.ink.length-1;this.at+=dt*Math.max(1.6,n/2.4);const i=Math.min(n-1,this.at|0),f=Math.min(1,this.at-i),a=this.ink[i],b=this.ink[i+1];p=[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f];S.ink.at(-1).p.push(p);S.dirty=true;if(this.at>=n){S.ink.at(-1).on=false;this.ink=null}}
    q.set((p[0]/800-.5)*S.s.w,(.5-p[1]/600)*S.s.h,this.hover>0?.03:.001).applyEuler(S.mesh.rotation).add(S.mesh.position);c.p.position.lerp(q,1-Math.exp(-dt*22));
    this.pt=(this.pt||0)-dt;if(S.dirty&&this.pt<=0&&this.close){this.pt=.09;S.dirty=false;S.paint();S.tex.needsUpdate=true}}
  // ---- the body: hands and feet on the controls
  hold(dt,P,aim,foot,busy,joy){const h=this.h,m=this.m,t=this.t,D=this.c,bob=Math.sin(t*5)*.006;P.mouth=.2+.3*Math.max(0,this.noise(2,.5));P.hip[1]+=bob;P.chest[0]-=h.lean??.06;
    const cheer=(k)=>{if(this.mood>0){P.hand[k]=[k?.27:-.27,1.86+Math.sin(t*13+k)*.07,-.12];P.curl[k]=1;P.palm[k]=0;P.mouth=1}else{P.hand[k]=[k?.1:-.1,1.68,-.03];P.elbow[k]=[k?1:-1,.1,.1];P.palm[k]=1;P.curl[k]=.3;P.mouth=.6;P.head[0]-=.25}};
    if(h.seat){P.chest[0]=h.desk?-.1:.16;
      if(h.car){const c=D('wheel'),r=.17,g=[0,Math.cos(.45)*1,-Math.sin(.45)*1];for(const k of[0,1]){if(k===1&&h.hand&&D('shift').v>.05){const s=D('shift');aim(1,this.spot(s,[0,.36,0]),0,1);continue}if(joy&&this.mood>0&&k===0){cheer(0);continue}const a=k?.25:PI-.25;aim(k,this.spot(c,[Math.cos(a)*r,Math.sin(a)*r*.9,-Math.sin(a)*r*-.43]),.15,.95)}
        P.turn[2]=-c.v*.1;P.head[2]=c.v*.14;const gas=D('gas'),br=D('brake');foot(1,this.spot(br&&br.v>gas.v?br:gas,[0,-.1,.17]),.5-.3*gas.v);foot(0,this.local(-.2,m.lift+.46,-.12),.25);P.knee=[.5,.4];P.head[0]-=.08}
      else if(h.fly){const s=D('stick'),th=D('throttle');if(h.yoke){for(const k of[0,1]){if(k===0&&th&&t%9>7.4)aim(0,this.spot(th,[0,.2,0]),.9,.8);else aim(k,this.spot(s,[k?.16:-.16,.07,.02]),0,.95)}}else{aim(1,this.spot(s,[0,.28,.02]),0,.9);if(joy&&this.mood>0)cheer(0);else if(th)aim(0,this.spot(th,[0,.2,0]),.9,.8);else aim(0,this.local(-.46,m.lift+1.02,.1),1,.4)}
        P.turn[2]=-s.v[0]*.08;P.head[2]=s.v[0]*.16;foot(0,this.local(-.2,m.lift+.44,-.22),.2);foot(1,this.local(.2,m.lift+.44,-.22),.2);P.knee=[.35,.35]}
      else{if(joy)cheer(0),cheer(1);else{const b=m.controls.find(c=>c.t==='typing');aim(0,this.spot(b,[-.12,.05+(Math.sin(t*19)>0?.008:0),.02]),1,.5);aim(1,this.spot(m.controls.find(c=>c.t==='mimic'),[0,.035,.02]),1,.35)}foot(0,this.local(-.17,.09,.28),0);foot(1,this.local(.17,.09,.28),0);P.knee=[.25,.25]}
      return}
    if(h.dance)return this.groove(dt,P,foot);
    if(h.skate){const c=D('deck'),s=c.v;foot(0,this.spot(c,[0,.135-.0,-.27]),0,-.3);foot(1,this.spot(c,[0,.135,.27]),0,.3);P.hip[1]=-.1+.1*this.air-(this.c('tail').v)*.06;P.hip[2]-=s*.05;P.turn[0]=s*.16;P.chest[0]-=.1;P.hand=[[-.52,1.22+s*.18+this.air*.2,-.12],[.52,1.2-s*.18+this.air*.25,-.1]];P.elbow=[[-.4,-.8,.3],[.4,-.8,.3]];P.palm=[1,1];P.curl=[.2,.2];P.knee=[.35,.35];P.up=this.air*.1;return}
    if(h.putt){const c=D('putter');aim(0,this.spot(c,[0,.0,0]),0,1);aim(1,this.spot(c,[0,-.14,-.07]),0,1);P.chest[0]=-.34;P.turn[0]=-.16;P.hip[2]=.06;P.chest[1]=(c.pull||0)*-.25+(c.swing||0)*.3;return}
    if(joy){cheer(0);cheer(1);if(this.mood>0)P.hip[1]+=Math.abs(Math.sin(t*6.5))*.05;return}
    if(h.wheel){const c=D('wheel'),r=.15;for(const k of[0,1]){const b=D('brake');if(k&&b.v>.05){aim(1,this.spot(b,[0,.03,0]),1,.3);continue}const a=k?.3:PI-.3;aim(k,this.spot(c,[Math.cos(a)*r,Math.sin(a)*r*.81,Math.sin(a)*r*.58]),.2,.95)}P.turn[2]=-c.v*.14;P.hip[0]+=c.v*.05;P.head[2]=c.v*.1;return}
    if(h.hammer){const S=m.smash,c=S.ham;aim(1,this.spot(c,[0,-.34,0]),0,1);P.hand[0]=[-.3,1.0,-.18];P.elbow[0]=[-1,-.3,.6];P.curl[0]=.9;P.chest[0]-=S.t<.2?.2:.05;P.chest[1]=S.t<.2?.12:-.1;P.mouth=S.t<.3?.9:.3;return}
    if(h.drum){const H=m.drum.head,s=.34;for(const k of[0,1]){const d=this.hands[k];d.t=(d.t??k*.2)-dt;if(d.t<=0){d.t=s*any([1,1,2]);d.n=Math.random()<.3?'doum':k?'tek':'ka';d.hit=0}const u=d.t,p=d.n==='doum'?[k?.15:-.15,-.1]:[k?.68:-.68,-.22];if(u<.08&&!d.hit){d.hit=1;m.drum.flash(d.n||'ka',p)}const up=u<.16?Math.abs(u-.06)/.1*.06:.06+Math.min(.09,(u-.16)*.5);aim(k,v.set(p[0]*m.drum.s.r,p[1]*m.drum.s.r,.02+Math.min(.15,up)).applyMatrix4(H.matrixWorld),1,.15)}for(const c of m.controls)if(c.skin)c.v=to(c.v,0,6*dt);P.hip[0]+=Math.sin(t*4.6)*.02;P.head[0]-=.12+Math.sin(t*9.2)*.06;return}
    if(h.gun){const c=D('gun');aim(1,this.spot(c,[0,.0,.16]),0,1);aim(0,this.spot(c,[-.005,.05,-.01]),.35,.9);P.chest[1]=-.25;P.head[1]=.2;P.hip[0]+=c.v[0]*.05;P.hip[2]+=c.v[1]*.03;return}
    if(h.dj){for(const k of[0,1]){const c=D(k?'pb':'pa');if(c.scr)aim(k,this.spot(c,[0,0,0]).set(0,0,0).add(q.set(k?.56:-.56,1.075,.14+Math.sin(t*11)*.03).applyMatrix4(m.cab.matrixWorld)),1,.15);else if(k)aim(1,this.spot(D('fader'),[0,.035,.02]),.8,.7);else{P.hand[0]=[-.36,1.62+Math.sin(t*8.4)*.05,-.28];P.palm[0]=1;P.curl[0]=.1}}P.hip[1]+=Math.abs(Math.sin(t*4.2))*-.03;P.head[0]-=.12+Math.sin(t*8.4)*.1;P.turn[1]=Math.sin(t*2.1)*.1;return}
    for(const k of[0,1]){const w=k?h.R:h.L,s=this.hands[k];
      if(w==='rest')aim(k,this.local(...(h.edge||[-.27,1.045,.42])),1,.25);else if(w==='hip'){P.hand[k]=[k?.2:-.2,1.02,.02];P.elbow[k]=[k?1:-1,-.1,.5];P.palm[k]=1;P.curl[k]=.6}
      else if(Array.isArray(w)){s.t=(s.t??.3)-dt;if(s.t<-.1){if(s.c)s.c.bot=0;s.c=D(any(w));s.t=rnd(...h.beat)}else if(s.t<=0&&s.c)s.c.bot=1;const c=s.c||D(w[0]),up=s.t<=0?0:Math.min(.035,s.t*.3);if(h.side)aim(k,this.spot(c,[k?.045:-.045,.0,.05]),0,.55+.3*c.v);else aim(k,this.spot(c,[0,.03+up,.045]),1,.3)}
      else if(w==='pen'){const c=D('pen');aim(k,this.spot(c,[.04,.075,.05]),.5,.95)}
      else if(w==='tool'){const c=m.controls.find(c=>c.t==='tool');aim(k,this.spot(c,h.edge?[0,-.02,.2]:[0,-.08,.01]),0,1);P.chest[1]=.1}
      else{const c=D(w);aim(k,c.t==='ball'?q.copy(this.spot(c,[0,0,0])).add(UPV.set(0,.085,0)):this.spot(c,h.la||c.at),c.t==='ball'?1:.1,c.t==='ball'?.2:.95)}}
    const s=m.controls.find(c=>c.t==='stick');if(s){P.turn[2]=-s.v[0]*.05;P.hip[0]+=s.v[0]*.025}if(h.side){P.hip[0]+=(D('fr').v-D('fl').v)*.02;P.hip[2]-=.02}}
  // dancing on the four arrows: a foot goes out to a pad on every beat
  groove(dt,P,foot){const t=this.t,B=.44,i=t/B|0,f=t/B%1,joy=this.joy>0;if(i!==this.bi){this.bi=i;this.pads??=[null,null];const k=i%2;this.pads[k]=Math.random()<.78?any(k?['pad3','pad2','pad3','pad1']:['pad0','pad1','pad0','pad2']):null}
    for(let k=0;k<4;k++)this.c('pad'+k).bot=0;const mid=[[-.11,.3],[.11,.3]],hop=Math.abs(Math.sin(t/B*PI))*.045,x=[];
    for(const k of[0,1]){const n=this.pads[k],c=n&&this.c(n),z=c?[c.rest.x*.8,.3+(c.rest.z-.3)*.8]:mid[k],s=this.hands[k];s.x=(s.x??z[0])+(z[0]-(s.x??z[0]))*Math.min(1,dt*15);s.z=(s.z??z[1])+(z[1]-(s.z??z[1]))*Math.min(1,dt*15);const off=Math.hypot(z[0]-s.x,z[1]-s.z);if(c&&off<.1)c.bot=1;foot(k,this.local(s.x,.275+Math.min(.1,off*.5),s.z),-.1);x.push([s.x,s.z])}
    P.hip[0]=(x[0][0]+x[1][0])*.38;P.hip[2]=((x[0][1]+x[1][1])/2-.3)*.7;P.hip[1]=-.07+hop;P.turn[1]=Math.sin(t/B*PI*.5)*.3;P.chest[1]=-Math.sin(t/B*PI*.5)*.45;P.chest[2]=Math.sin(t/B*PI)*.07;P.head[1]=.15*Math.sin(t/B*PI*.5);P.mouth=.6;P.knee=[.4,.4];
    const a=Math.sin(t/B*PI),st=(i/8|0)%3;P.curl=[.9,.9];if(joy||st===2){P.hand=[[-.3,1.75+a*.12,-.15],[.3,1.75-a*.12,-.15]];P.mouth=1}else if(st===1){P.hand=[[-.5-.05*a,1.3+a*.22,-.12],[.5+.05*a,1.3-a*.22,-.12]];P.curl=[.1,.1];P.palm=[1,1]}else P.hand=[[-.24,1.16+a*.13,-.3],[.24,1.16-a*.13,-.3]];
    P.spin=joy?clamp((2.6-this.joy)/.9,0,1)*PI*2:0}
}
const AX=new T.Vector3(1,0,0),AZ=new T.Vector3(0,0,1),UPV=new T.Vector3;
