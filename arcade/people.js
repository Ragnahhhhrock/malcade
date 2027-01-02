// The gamers. Some play, some crowd round to watch and cheer, some wander from machine to machine.
// They hand a machine over as soon as you step up to it, and take it back after you leave. Looks: cast.js. Bodies: body.js. Playing: bots.js.
import * as T from 'three';
import {model,pose,rest,BONES} from './body.js';
import {look,rng} from './cast.js';
import {Bot,HOW} from './bots.js';
// Who plays and how many watch, busiest first. Phones get the ones marked 1, with about half the watchers. The machines left out are free for the taking.
// mood: dance = the crowd moves to the music. line = they queue instead
const PLAN=[['outbackrun',7,1],['breakdancehero',10,1,'dance'],['hornetbay',5,1],['kickflipcity',4,1],['jingleflip',3,1],['pumpkinsmash',3,1],['stuckinline',4,1,'line'],['kestrelstrike',3,1],['tiltrally',2,1],['crossfaderhero',6,1,'dance'],['tablahero',3,1,'dance'],['shaperush',2,1],['bellhop',1,1],['santaputt',1,1],['freohunt',3,1],['striketris',3,1],['lanparty1998',2,1],['flykaitak',2,1],['bubblebauble',1],['baublesmash',1],['sketchbound',1],['doodleduel',1],['findbarry',1],['tinselpatrol',1],['sausagesizzlehero',2]];
const PI=Math.PI,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=(a,b)=>a+Math.random()*(b-a),any=a=>a[Math.random()*a.length|0],turn=(a,b)=>((b-a+PI)%(2*PI)+2*PI)%(2*PI)-PI,WALK=1.25;
export function people({S,items,solid,free,low,calm}){
  const r=rng(1989),all=[],games=[],clear=(x,z,d=.24)=>free(x,z)&&!solid.some(b=>x>b[0]-d&&x<b[1]+d&&z>b[2]-d&&z<b[3]+d),hyp=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
  const out=(o,x,z)=>{const s=Math.sin(o.turn),c=Math.cos(o.turn);return{x:o.x+c*x+s*z,z:o.z-s*x+c*z}};
  const add=(want,x,z,yaw,o={})=>{const l=look(r,want),p={l,x,z,yaw,home:{x,z,yaw},p:rest(),hi:0,mount:0,step:0,v:0,mood:'idle',moodT:rnd(0,5),blink:rnd(0,4),seed:rnd(0,99),gaze:new T.Vector3,root:new T.Matrix4,inv:new T.Matrix4,...o};all.push(p);return p};
  // ---- where everybody goes
  const taken=[],room=(x,z,d)=>clear(x,z)&&!taken.some(t=>Math.hypot(t.x-x,t.z-z)<(t.r??d))&&!items.some(o=>Math.hypot(o.stand.x-x,o.stand.z-z)<.52);
  const plan=PLAN.map(([slug,n,phone,mode])=>({o:items.find(o=>o.slug===slug),n,phone,mode})).filter(g=>g.o&&(!low||g.phone));
  // a copy of the arcade has its own games: some of those get players and watchers too, standing at the front
  for(const o of items)if(o.own&&['upright','tall'].includes(o.cabinet)&&plan.length<24&&r()<.6)plan.push({o,n:1+(r()*3|0),phone:1});
  for(const g of plan){const{o}=g,h=o.m&&HOW[o.slug]||{z:.82},[lx,lz]=h.seat?[0,h.seat[1]]:h.at||[0,h.z],w=out(o,lx,lz);g.h=h;g.lx=lx;g.lz=lz;taken.push({...w,r:.55})}
  for(const g of plan){const{o,h}=g,grown=h.adult||h.seat||h.skate||h.putt||h.hammer||h.dj||h.gun;let z=g.lz;const p=add({age:grown?'adult':r()<.25?'kid':'adult',cup:undefined,...h.dj&&{hat:'phones',hair:'short'}},0,0,o.turn,{role:'play',g:o,bot:o.m&&new Bot(o,o.slug),h,lx:g.lx});
    if(p.l.tall<.9&&h.z)z-=.07;p.lz=z;const w=out(o,g.lx,z);Object.assign(p,w);p.yaw=o.turn+(h.yaw||0);p.home={...w,yaw:p.yaw};p.lift=!!(h.seat||h.up);p.mount=p.lift?1:0;g.p=p;games.push(g);
    // where they stand while you have a go: off to one side, just behind you
    const eye=o.m?Math.max(o.m.d.eye[2],o.m.d.tall.eye[2]):1.2;p.aside=null;for(const d of[.35,.6,.9,.1])for(const x of[.85,-.85,1.1,-1.1,1.4,-1.4]){const sx=x,q=out(o,sx*(h.seat&&!h.desk?1.5:h.up?1.5:1),Math.max(eye,h.seat?1.2:0)+d);if(!p.aside&&room(q.x,q.z,.5))p.aside=q}
    p.aside??={x:o.stand.x+Math.sin(o.turn)*.9,z:o.stand.z+Math.cos(o.turn)*.9};taken.push({...p.aside,r:.5});g.eye=eye}
  for(const g of plan){const{o,mode}=g,n=low?Math.ceil(g.n*.55):g.n;g.crowd=[];
    if(mode==='line'){for(let i=0;i<n;i++){const q=out(o,Math.sin(i*1.7)*.07,(o.stand.z-o.z)*Math.cos(o.turn)+(o.stand.x-o.x)*Math.sin(o.turn)+.75+i*.66);if(room(q.x,q.z,.5)){taken.push({...q,r:.5});g.crowd.push(add({},q.x,q.z,o.turn,{role:'queue',g:o,game:g}))}}continue}
    // rows of an arc behind the player, leaving a way in for you down the middle
    const front=Math.max(g.lz+.75,g.eye+.35)-g.lz,at=[];for(let row=0;row<3;row++)for(let i=0;i<9;i++){const side=i%2?-1:1,a=side*(.3+(i>>1)*.34+(row%2)*.16)+(r()-.5)*.1,d=front+row*.58+(r()-.5)*.12;at.push({a,d,row,s:row*1.15+Math.abs(a)*.9+r()*.35})}
    // a machine you sit in is watched from both sides, where the screen can be seen
    at.sort((a,b)=>a.s-b.s);for(const{a,d}of at){if(g.crowd.length>=n)break;const q=out(o,g.lx+Math.sin(a)*d*(g.h.seat?1.15:1),g.lz+Math.cos(a)*d);if(!room(q.x,q.z,.52))continue;taken.push({...q,r:.52});const c=r()<.2?{cup:r()<.5?'corn':[0xe0263c,0x2f6fe0,0xffb01f][r()*3|0]}:{};
      g.crowd.push(add({...c,...Math.cos(a)*d>front+.3&&{age:'adult'}},q.x,q.z,Math.atan2(-(o.x-q.x),-(o.z-q.z)),{role:'watch',g:o,game:g,mode}))}}
  for(let i=0;i<(low?2:7);i++){const o=items[r()*items.length|0];const q=out(o,.3,o.m?2.4:2);add({age:i%3===1?'kid':undefined},q.x,q.z,o.turn,{role:'walk',pause:rnd(0,3)})}
  for(const p of all)if(p.role==='walk'&&!clear(p.x,p.z)){p.x=-1.4+rnd(-.5,.5);p.z=4+rnd(-.5,1)}
  // players first, then watchers by turns, so a slow computer can be spared the last ones
  const rank=p=>p.role==='play'?0:p.role==='walk'?1:2+(p.game.crowd.indexOf(p));all.sort((a,b)=>rank(a)-rank(b));const N=all.length;
  // ---- one mesh for everybody
  const P0=[],N0=[],C0=[],I0=[],W0=[],X0=[],ends=[];let base=0;all.forEach((p,i)=>{const s=model(p.l,low);for(const v of s.p)P0.push(v);for(const v of s.n)N0.push(v);for(const v of s.c)C0.push(v);for(const v of s.si)I0.push(v+i*BONES);for(const v of s.sw)W0.push(v);for(const v of s.ix)X0.push(v+base);base+=s.p.length/3;ends.push(X0.length)});
  const G=new T.BufferGeometry;G.setAttribute('position',new T.Float32BufferAttribute(P0,3));G.setAttribute('normal',new T.Float32BufferAttribute(N0,3));G.setAttribute('color',new T.Float32BufferAttribute(C0,3));G.setAttribute('skinIndex',new T.Uint16BufferAttribute(I0,4));G.setAttribute('skinWeight',new T.Float32BufferAttribute(W0,4));G.setIndex(X0);
  const near={value:new T.Vector2(.4,.72)},mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.72});
  // Anyone right in front of your eyes melts away, and neon catches the edges of everybody else
  mat.onBeforeCompile=s=>{s.uniforms.near=near;s.vertexShader='varying float vFar;varying vec3 vW;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
vec4 hips=getBoneMatrix(floor(skinIndex.x/${BONES}.+.001)*${BONES}.)*vec4(0.,.95,0.,1.);vFar=length(vec3(hips.x-cameraPosition.x,max(0.,cameraPosition.y-2.),hips.z-cameraPosition.z));vW=(modelMatrix*vec4(transformed,1.)).xyz;`);
    s.fragmentShader='uniform vec2 near;varying float vFar;varying vec3 vW;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
if(fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))>=smoothstep(near.x,near.y,vFar))discard;`).replace('#include <opaque_fragment>',`vec3 eye=normalize(cameraPosition-vW),nw=inverseTransformDirection(normal,viewMatrix);float rim=pow(1.-clamp(dot(eye,nw),0.,1.),3.);
outgoingLight+=rim*mix(vec3(1.,.18,.5),vec3(.14,.75,1.),smoothstep(-.6,.6,nw.x))*.42*(.4+.6*clamp(nw.y+.6,0.,1.));\n#include <opaque_fragment>`)};
  const bones=Array.from({length:N*BONES},()=>new T.Bone),sk=new T.Skeleton(bones,bones.map(()=>new T.Matrix4));sk.computeBoneTexture();const B=sk.boneMatrices;sk.update=()=>{sk.boneTexture.needsUpdate=true};
  const mesh=new T.SkinnedMesh(G,mat);mesh.frustumCulled=false;mesh.bind(sk,new T.Matrix4);mesh.receiveShadow=!low;S.add(mesh);
  // a soft shadow under each pair of feet
  const cv=document.createElement('canvas');cv.width=cv.height=64;{const g=cv.getContext('2d'),q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(0,0,0,.75)');q.addColorStop(.5,'rgba(0,0,0,.35)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,64,64)}
  const shade=new T.InstancedMesh(new T.PlaneGeometry(.74,.6).rotateX(-PI/2),new T.MeshBasicMaterial({map:new T.CanvasTexture(cv),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}),N);shade.frustumCulled=false;shade.renderOrder=3;S.add(shade);
  // ---- finding a way round the machines and the people standing still
  const st=.3,gx=x=>Math.round(x/st),key=(a,b)=>a*1000+b,still=all.filter(p=>p.role!=='walk').map(p=>p.home),ok=(a,b)=>{const x=a*st,z=b*st;return clear(x,z,.3)&&!still.some(h=>Math.hypot(h.x-x,h.z-z)<.46)},grid=new Map,open=(a,b)=>{const k=key(a+500,b+500);let v=grid.get(k);if(v===undefined)grid.set(k,v=ok(a,b));return v};
  const sees=(a,b)=>{const n=Math.ceil(hyp(a,b)/.15);for(let i=1;i<n;i++)if(!open(gx(a.x+(b.x-a.x)*i/n),gx(a.z+(b.z-a.z)*i/n)))return false;return true};
  function path(a,b){const A=[gx(a.x),gx(a.z)],E=[gx(b.x),gx(b.z)],from=new Map([[key(A[0]+500,A[1]+500),null]]),q=[A];for(let i=0;i<q.length&&i<9000;i++){const[x,z]=q[i];if(x===E[0]&&z===E[1]){const way=[];for(let c=q[i];c;c=from.get(key(c[0]+500,c[1]+500)))way.unshift({x:c[0]*st,z:c[1]*st});const s=[way[0]];let j=0;while(j<way.length-1){let k=way.length-1;while(k>j+1&&!sees(way[j],way[k]))k--;s.push(way[k]);j=k}return s.slice(1)}
      for(const[u,w]of[[1,0],[-1,0],[0,1],[0,-1]]){const k=key(x+u+500,z+w+500);if(!from.has(k)&&open(x+u,z+w)){from.set(k,q[i]);q.push([x+u,z+w])}}}return null}
  const wander=p=>{for(let n=0;n<8;n++){const o=any(items),a=rnd(-.9,.9),d=rnd(.9,1.7),q={x:o.stand.x+Math.sin(o.turn+a)*d,z:o.stand.z+Math.cos(o.turn+a)*d};if(!open(gx(q.x),gx(q.z))||hyp(q,p)<2.5||all.some(k=>k!==p&&k.goal&&hyp(k.goal,q)<.8))continue;const w=path(p,q);if(w){p.way=w;p.goal=q;p.to=o;return}}p.pause=2};
  // ---- each frame
  const w3=new T.Vector3,w4=new T.Vector3,sM=new T.Matrix4,sQ=new T.Quaternion,sP=new T.Vector3,sS=new T.Vector3,rP=new T.Vector3,rQ=new T.Quaternion,rS=new T.Vector3,UP=new T.Vector3(0,1,0),eu=new T.Euler;let shown=N,last=0;
  const me={x:0,z:0,y:1.62,on:false,at:null,to:null};
  // walk a little way towards a place. True when there
  function go(p,q,dt,speed=WALK){const dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz);if(d<.03){p.v=0;return true}const want=Math.atan2(-dx,-dz),back=d<.7&&Math.abs(turn(p.yaw,want))>1.9,f=back?want+PI:want;p.yaw+=clamp(turn(p.yaw,f),-dt*7,dt*7);const s=Math.min(d,speed*dt*(Math.abs(turn(p.yaw,f))>1.2?.35:1));p.x+=dx/d*s;p.z+=dz/d*s;p.v=s/Math.max(dt,.001);p.way2=back?-1:1;p.step+=s*p.way2;return d-s<.03}
  const face=(p,yaw,dt)=>{const d=turn(p.yaw,yaw);p.yaw+=clamp(d,-dt*4,dt*4);if(Math.abs(d)>.25&&!p.v)p.step+=dt*.5};
  // turn the head, and some of the chest, to look at a point
  function gaze(p,Q,dt){p.gaze.lerp(Q,1-Math.exp(-dt*5));w3.copy(p.gaze).applyMatrix4(p.inv);const y=Math.atan2(-w3.x,-w3.z),d=Math.hypot(w3.x,w3.z),pi=Math.atan2(w3.y-1.6*(p.l.tall<.9?1.02:1)-p.p.hip[1],d);return[clamp(pi,-.6,.45),clamp(y,-1.35,1.35)]}
  function blend(a,b,k){for(const n in a){const x=a[n],y=b[n];if(y===undefined)continue;if(typeof x==='number')a[n]=x+(y-x)*k;else if(Array.isArray(x))for(let i=0;i<x.length;i++){if(Array.isArray(x[i])&&Array.isArray(y[i]))for(let j=0;j<x[i].length;j++)x[i][j]+=((y[i][j]??0)-x[i][j])*k;else if(typeof x[i]==='number')x[i]+=(y[i]-x[i])*k;else x[i]=y[i]}}}
  const MOODS=['idle','idle','arms','hips','hips','point','chat','clap','pockets','bounce'];
  function watcher(p,W,dt,t){const o=p.g,bot=p.game?.p.bot,joy=bot?.on&&bot.joy>0?bot.mood:0,s=p.seed;
    if((p.moodT-=calm&&p.mood!=='idle'?0:dt||1)<0){p.moodT=rnd(3,9);p.mood=p.l.cup?any(['sip','cup','cup']):p.role==='queue'?any(['idle','arms','hips','pockets','watch','lean']):p.mode==='dance'&&Math.random()<.7?'dance':any(MOODS)}
    const sway=Math.sin(t*.9+s),sh=Math.sin(t*.37+s*2);W.hip[0]+=sway*.018+sh*.03;W.turn[2]=-sh*.03;W.chest[2]=sh*.05;W.hip[1]+=Math.sin(t*1.7+s)*.003;W.knee=[.2,.2];
    const L=(x,y,z,pm=0,c=.35)=>{W.hand[0]=[x,y,z];W.palm[0]=pm;W.curl[0]=c},R=(x,y,z,pm=0,c=.35)=>{W.hand[1]=[x,y,z];W.palm[1]=pm;W.curl[1]=c};const k=p.mood;
    if(joy>0&&s%1<.8){const a=Math.sin(t*12+s);W.mouth=1;if(s%3<1.6){R(.28,1.86+a*.07,-.14,0,1);if(!p.l.cup&&s%2<1.2)L(-.28,1.86-a*.07,-.14,0,1);W.up=Math.abs(Math.sin(t*6+s))*(s%5<2.5?.13:.02)}else{const c=.035+.07*Math.abs(Math.sin(t*9+s));L(-c,1.25,-.34,0,.15);R(c,1.25,-.34,0,.15)}}
    else if(joy<0&&s%1<.6){W.mouth=.7;L(-.1,1.67,-.02,1,.3);R(.1,1.67,-.02,1,.3);W.elbow=[[-1,.1,.1],[1,.1,.1]];W.hip[1]-=.03}
    else if(k==='arms'){L(.1,1.14,-.2,0,.4);R(-.1,1.18,-.215,0,.4);W.elbow=[[-.8,-.7,.1],[.8,-.7,.1]];W.aim=[[1,.15,-.1],[-1,.15,-.1]]}
    else if(k==='hips'){L(-.2,1.03,.0,1,.6);R(.2,1.03,.0,1,.6);W.elbow=[[-1,0,.45],[1,0,.45]]}
    else if(k==='pockets'){L(-.19,.94,-.08,0,.8);R(.19,.94,-.08,0,.8);W.elbow=[[-.8,-.2,.8],[.8,-.2,.8]]}
    else if(k==='point'){R(.2,1.4,-.56+Math.sin(t*3+s)*.02,1,.35);W.mouth=.5+.4*Math.sin(t*9+s)}
    else if(k==='clap'){const c=.035+.07*Math.abs(Math.sin(t*7.5+s));L(-c,1.22,-.32,0,.15);R(c,1.22,-.32,0,.15);W.mouth=.6}
    else if(k==='chat'){W.mouth=.35+.5*Math.max(0,Math.sin(t*11+s)*Math.sin(t*2.3+s));R(.24,1.15+Math.sin(t*2.6+s)*.08,-.32,.6,.25);L(-.2,1.02,.02,1,.5)}
    else if(k==='bounce')W.hip[1]-=Math.abs(Math.sin(t*4.4+s))*.03;
    else if(k==='lean'){W.hip[0]+=.07;W.turn[2]=-.07;W.chest[2]=.1;L(-.2,1.03,0,1,.6);W.elbow[0]=[-1,0,.45]}
    if(p.mode==='dance'&&!joy){const b=t*(o.slug==='breakdancehero'?7.14:6.6)+(s%2>1?PI:0);W.hip[1]-=.02+Math.abs(Math.sin(b/2))*.045;W.hip[0]+=Math.sin(b/2)*.05;W.chest[2]+=Math.sin(b/2)*.08;W.head[0]-=Math.sin(b)*.07;if(k==='dance'){const a=Math.sin(b/2+s);if(s%3<1){L(-.3,1.66+a*.1,-.2,0,.9);R(.3,1.66-a*.1,-.2,0,.9)}else{L(-.22,1.16+a*.12,-.28,0,.9);R(.22,1.16-a*.12,-.28,0,.9)}W.mouth=.7}}
    if(p.l.cup){const up=k==='sip'&&p.moodT%3.4<1.1;if(up){L(-.06,1.47,-.22,0,.55);W.head[0]+=.16;W.mouth=.3}else L(-.16,1.12,-.3,0,.55);W.aim[0]=[.55,0,-1];W.elbow[0]=[-.5,-.8,.2]}
    // what to look at: the screen, the player, each other, or you as you come by
    const d=me.on&&!me.at?Math.hypot(me.x-p.x,me.z-p.z):9;if(d<1.7&&s%1<.7)return w4.set(me.x,me.y,me.z);if(k==='chat'&&p.game){const c=p.game.crowd,f=c[(c.indexOf(p)+1)%c.length];if(f!==p)return w4.set(f.x,1.55*f.l.tall,f.z)}
    if(p.role==='queue'){const c=p.game.crowd,i=c.indexOf(p);if(k==='watch')return w4.set(p.x+Math.sin(t*.5+s)*3,1.3,p.z-1);if(i)return w4.set(c[i-1].x,1.5*c[i-1].l.tall,c[i-1].z)}
    if(p.game&&Math.sin(t*.31+s)>.75){const f=p.game.p;return w4.set(f.x,1.5*f.l.tall,f.z)}return w4.copy(o.screen.c)}
  // People who ask for reduced motion get a still crowd, which only moves to let them through
  function update(now){const s0=now/1000,t=calm?7:s0,dt=last?Math.min(.1,s0-last):.016,live=calm?0:dt;last=s0;let busy=false;
    const q=me.on&&!me.at;near.value.set(me.on?.38:.85,me.on?.7:1.45);
    for(let i=0;i<shown;i++){const p=all[i],W=rest(),s=p.l.tall;let Q=null,k=1-Math.exp(-dt*9);p.v=0;
      // where the feet are
      if(p.role==='play'){const o=p.g,h=p.h,d=Math.hypot(me.x-o.stand.x,me.z-o.stand.z),want=me.on&&(me.at===o||!h.seat&&(me.to===o||d<.72));
        if(want){p.off=1.4;p.bot?.stop()}else if(p.off>0&&me.at!==o&&(!me.on||d>1.7))p.off-=dt;
        if(p.off>0){if(p.lift&&p.mount>0){if(p.mount===1){const q=p.aside;p.x=q.x;p.z=q.z;p.yaw=Math.atan2(-(o.screen.c.x-q.x),-(o.screen.c.z-q.z))}p.mount=Math.max(0,p.mount-dt*1.15)}else if(go(p,p.aside,dt,1.7))face(p,Math.atan2(-(o.screen.c.x-p.x),-(o.screen.c.z-p.z)),dt)}
        else if(p.lift)p.mount=Math.min(1,p.mount+dt*1.15);else if(go(p,p.home,dt))face(p,p.home.yaw,dt);
        const there=!(p.off>0)&&(p.lift?p.mount===1:hyp(p,p.home)<.05&&Math.abs(turn(p.yaw,p.home.yaw))<.2);if(p.bot){p.bot.close=Math.hypot(me.x-p.x,me.z-p.z)<9;if(there)p.bot.start();else p.bot.settle(dt)}p.there=there}
      else if(p.role==='walk'){if(p.way){const n=p.way[0],ahead=me.on&&!me.at&&Math.hypot(me.x-p.x,me.z-p.z)<.95&&(n.x-p.x)*(me.x-p.x)+(n.z-p.z)*(me.z-p.z)>0;if(!ahead&&go(p,n,dt)){p.way.shift();if(!p.way.length){p.way=null;p.pause=rnd(7,18);p.g=p.to;const f=games.find(g=>g.o===p.to);p.game=f&&{p:f.p,crowd:[p]}}}}else if((p.pause-=live)<0&&!calm){p.goal=null;wander(p)}else if(p.g)face(p,Math.atan2(-(p.g.x-p.x),-(p.g.z-p.z)),dt)}
      // anyone in your way steps aside, and goes back when you have gone
      if(q&&(p.role==='watch'||p.role==='queue'||p.role==='walk'&&!p.way)){const d=Math.hypot(p.x-me.x,p.z-me.z);if(d<.66&&!p.duck){const a=Math.atan2(p.x-me.x,p.z-me.z);for(const u of[0,.6,-.6,1.2,-1.2,1.8,-1.8]){const x=me.x+Math.sin(a+u)*1.02,z=me.z+Math.cos(a+u)*1.02;if(clear(x,z)){p.duck={x,z};break}}}else if(p.duck&&Math.hypot(p.home.x-me.x,p.home.z-me.z)>1.05)p.duck=null}else if(!q)p.duck=null;
      if(p.role==='watch'||p.role==='queue'||p.duck){if(go(p,p.duck||p.home,dt,p.duck?2:1.1))face(p,p.home.yaw+(p.mood==='chat'?Math.sin(p.seed)*.5:0),dt)}
      if(p.v>0||p.mount%1||p.off>0)busy=true;const moving=p.v>.15||Math.abs(p.step-p.ls)>1e-4;p.ls=p.step;
      // the body's place in the room
      sQ.setFromAxisAngle(UP,p.yaw);sM.compose(sP.set(p.x,0,p.z),sQ,sS.set(s,s,s));
      if(p.mount>0){const c=p.g.cab,h=p.h,u=p.mount*p.mount*(3-2*p.mount);c.updateWorldMatrix(true,false);p.root.compose(rP.set(h.seat?0:h.at[0],h.seat?0:h.up,h.seat?h.seat[1]:h.at[1]),rQ.setFromEuler(eu.set(0,(h.yaw||0)+(p.p.spin||0),0)),rS.set(s,s,s)).premultiply(c.matrixWorld);if(u<1){p.root.decompose(rP,rQ,rS);rP.lerp(sP,1-u);rP.y+=Math.sin(u*PI)*.35;rQ.slerp(sQ,1-u);p.root.compose(rP,rQ,sS)}}else p.root.copy(sM);
      p.inv.copy(p.root).invert();
      const aim=(k,v,palm=0,curl=.6)=>{w3.copy(v).applyMatrix4(p.inv);W.hand[k]=[w3.x,w3.y,w3.z];W.palm[k]=palm;W.curl[k]=curl},foot=(k,v,tip=0,out=0)=>{w3.copy(v).applyMatrix4(p.inv);W.foot[k]=[w3.x,w3.y,w3.z,tip,out]};
      if(p.role==='play'&&p.there){if(p.h.seat)W.hip[1]=p.h.seat[0]/s-.95;if(p.bot){p.bot.step(live,W,aim,foot);k=1-Math.exp(-dt*24)}else{const o=p.g,b=Math.sin(t*9+p.seed)>.2?0:.025;aim(0,w4.copy(sP.set(-.2,1.17,.36)).applyMatrix4(o.cab.matrixWorld),0,.9);aim(1,w4.copy(sP.set(.12,1.08+b,.4)).applyMatrix4(o.cab.matrixWorld),1,.3)}
        Q=w4.copy(p.g.screen.c);Q.y-=.08;if(p.h.dance||p.h.skate)Q.y-=.1;if(p.h.hammer||p.h.R==='pen')Q.y-=.28;if(p.bot?.joy>0&&p.bot.mood>0&&!p.h.seat&&p.bot.joy<1.4&&p.seed%2<1)Q.addScaledVector(UP,.5)}
      else if(p.role==='play'&&p.mount>0){W.hip[1]=((p.h.seat?.[0]??.95)/s-.95)*p.mount;if(p.h.seat)W.foot=[[-.14,.2,-.35*p.mount,0,0],[.14,.2,-.35*p.mount,0,0]];Q=w4.copy(p.g.screen.c)}
      else if(moving||p.role==='walk'&&p.way){ // a walk: each foot plants, slides back under the body and swings through
        const S=.62*Math.min(1,s+.1),b=Math.min(1,(p.v||.8)/1.1);for(const k of[0,1]){const f=(((p.step/s/S/2+k*.5)%1)+1)%1,on=f<.58,z=on?-.5+f/.58:.5-(f-.58)/.42,l=on?0:Math.sin((f-.58)/.42*PI);W.foot[k]=[(k?1:-1)*.085,.09+l*.11*b,z*S*b,on?(f>.45?(f-.45)*3.2:f<.08?-.25:0):.35-l*.5,(k?1:-1)*.08];const sw=Math.cos(f*2*PI)*.27*b;if(!(k===0&&p.l.cup)){W.hand[k]=[(k?1:-1)*.25,.85+Math.abs(sw)*.12,sw*-1-.04];W.elbow[k]=[(k?1:-1)*.25,-.4,1]}}
        const c=p.step/s/S*PI*2;W.hip[1]=-.03+Math.cos(c)*.018;W.turn[1]=Math.cos(c/2)*.1;W.chest[1]=-Math.cos(c/2)*.2;W.chest[0]=-.03;if(p.l.cup){W.hand[0]=[-.16,1.12,-.3];W.aim[0]=[.55,0,-1];W.curl[0]=.55}k=1-Math.exp(-dt*16);Q=p.way?w4.set(p.x-Math.sin(p.yaw)*4,1.5,p.z-Math.cos(p.yaw)*4):w4.copy(p.g?p.g.screen.c:sP)}
      else if(p.g)Q=watcher(p,W,dt,t);else Q=w4.set(p.x-Math.sin(p.yaw)*4,1.5,p.z-Math.cos(p.yaw)*4);
      if(Q){const[a,b]=gaze(p,Q,calm?1:dt);W.head[0]+=a;W.head[1]+=b*.68;W.chest[1]+=b*.26}
      if((p.blink-=dt)<0)p.blink=rnd(1.6,5);W.eyes=p.blink<.12?.1:W.mouth>.9?.8:1;
      const spin=W.spin||0;if(calm||!p.was){blend(p.p,W,1);p.was=1}else blend(p.p,W,k);p.p.eyes=W.eyes;p.p.spin=spin;p.hi+=((W.up||0)-p.hi)*(1-Math.exp(-dt*20));
      if(p.hi>1e-3){p.root.premultiply(sM.makeTranslation(0,p.hi*s,0));if(!p.mount)for(const f of p.p.foot)f[3]=Math.max(f[3],p.hi*3)}
      pose(p.p,p.root,B,i*BONES,p.l.head,((p.l.bulk||1)-1)*.05);
      const g=p.mount>0?0:1-p.hi*2;shade.setMatrixAt(i,sM.compose(sP.set(p.x,.012,p.z),sQ,sS.set(s*g,1,s*g)))}
    shade.instanceMatrix.needsUpdate=true;return busy}
  return{all,games,me,update,mesh,get shown(){return shown},near,
    // fewer people on a computer that can't keep up: watchers go first
    thin(){const n=Math.max(games.length,Math.round(shown*.6));if(n===shown)return false;shown=n;G.setDrawRange(0,ends[n-1]);shade.count=n;return true}}}
