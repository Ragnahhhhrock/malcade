import {DEF,Machine} from './machine.js';
import * as T from 'three';
import {GAMES,PAGE,ASKS,isNew} from './games.js';
import {build} from './cabinets.js';
import {floor} from './floor.js';
import {tour} from './tour.js';
import {newSign} from './new.js';
import {DONATE,changer} from './change.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {people} from './people.js';
import {room,X0,X1,Z0,Z1} from './room.js';
const $=i=>document.getElementById(i),q=new URLSearchParams(location.search),calm=matchMedia('(prefers-reduced-motion: reduce)').matches,touch=!matchMedia('(any-pointer: fine)').matches;
let C;const low=q.has('low')||touch,EYE=1.62,FOV=()=>C.aspect<1?76:62;
const doc=document.documentElement;
let R;try{R=new T.WebGLRenderer({antialias:low,alpha:true,powerPreference:'high-performance'})}catch{doc.className='plain'}
if(R)start();
async function start(){
R.setPixelRatio(Math.min(devicePixelRatio,low?1.5:2));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.2;
const cvs=R.domElement;cvs.tabIndex=-1;cvs.setAttribute('aria-hidden','true');document.body.prepend(cvs);
const S=new T.Scene();C=new T.PerspectiveCamera(62,1,.05,60);C.rotation.order='YXZ';
await Promise.all(['80px Pacifico','80px Rubik','600 80px Rubik'].map(f=>document.fonts.load(f).catch(()=>{})));
// one shiny material for every cabinet: roughness and metalness travel with each part
const solidMat=new T.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:1});
solidMat.onBeforeCompile=s=>{s.vertexShader='attribute vec2 rm;varying vec2 vRm;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRm=rm;');s.fragmentShader='varying vec2 vRm;\n'+s.fragmentShader.replace('#include <roughnessmap_fragment>','float roughnessFactor=vRm.x;').replace('#include <metalnessmap_fragment>','float metalnessFactor=vRm.y;')};
const litMat=new T.MeshBasicMaterial({vertexColors:true}),clock={value:0};
// The lamps of an idle machine: start blinks, brake lights come on now and then, the other buttons take turns.
// Marquee bulbs chase in threes, played or not
const lamp=new T.MeshBasicMaterial({vertexColors:true});lamp.onBeforeCompile=s=>{s.uniforms.clock=clock;s.vertexShader='attribute float bl;varying float vB;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvB=bl;');s.fragmentShader='uniform float clock;varying float vB;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nif(vB>.5){float f=vB<1.5?step(.45,fract(clock*.9)):vB>9.?step(.34,fract(clock*1.1-vB/3.)):vB>4.9&&vB<5.1?step(.6,fract(clock*.23)):step(.5,fract(clock*1.3-vB*1.9));diffuseColor.rgb*=clock==0.?1.:mix(.22,1.35,f);}')};lamp.customProgramCacheKey=()=>'lamp';
// artwork: `a` is brightness, tube (1 = picture tube with scan lines and curved glass)
const artMat=map=>{const m=new T.MeshBasicMaterial({map});m.onBeforeCompile=s=>{s.vertexShader='attribute vec2 a;attribute vec2 st;varying vec2 vA;varying vec2 vS;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvA=a;vS=st;');
  s.fragmentShader='varying vec2 vA;varying vec2 vS;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
diffuseColor.rgb*=vA.x;if(vA.y>.5){vec2 c=vS*2.-1.;float r=dot(c*c,c*c);float f=vS.y*150.;float k=clamp(1.-fwidth(f)*.9,0.,1.);
diffuseColor.rgb*=(1.-.22*k*(.5+.5*sin(f*6.2832)))*(1.-.42*r*.5);diffuseColor.rgb*=smoothstep(1.0,.985,max(abs(c.x)+.018*c.y*c.y,abs(c.y)+.018*c.x*c.x)+.012);diffuseColor.rgb+=vec3(.5,.6,.8)*.09*smoothstep(.0,.9,c.y+c.x*.35-.35);}`)};m.customProgramCacheKey=()=>'art';return m};
const ART=1200/630;
function artGeo(g,list){const sg=list.find(a=>a.k==='name'),strip=Math.round(640*sg.h/sg.w),TH=336+strip,v0=strip/TH,gx=(g.title[0]+g.title[2])/2,gy=(g.title[1]+g.title[3])/2,pos=[],uv=[],a=[],st=[],e=new T.Euler,v=new T.Vector3;
  for(const p of list){let u0=0,u1=1,b=0,t=1;const as=p.w/p.h;
    if(p.k!=='name'){if(as<ART){const w=as/ART;u0=Math.min(1-w,Math.max(0,gx-w/2));u1=u0+w}else{const h=ART/as,y=Math.min(1-h,Math.max(0,1-gy-h/2));b=y;t=y+h}b=v0+b*(1-v0);t=v0+t*(1-v0)}else{b=0;t=v0-.004}
    const br=p.k==='name'?list.lit?/sugar|santa|typerush|bubble/.test(g.slug)?1.05:1.55:1.2:p.k==='side'?.62:1.05,tu=p.k==='screen'&&Math.abs(p.r[0])<1?1:0;e.set(...p.r);
    for(const[x,y]of[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){v.set((x-.5)*p.w,(y-.5)*p.h,0).applyEuler(e);pos.push(v.x+p.p[0],v.y+p.p[1],v.z+p.p[2]);uv.push(x?u1:u0,y?t:b);a.push(br,tu);st.push(x,y)}}
  const G=new T.BufferGeometry;for(const[n,d,s]of[['position',pos,3],['uv',uv,2],['a',a,2],['st',st,2]])G.setAttribute(n,new T.Float32BufferAttribute(d,s));return G}
const items=[],hit=[],by={},ld=new T.TextureLoader;let waiting=0;
const V=(a,g)=>new T.Vector3(...a).applyMatrix4(g.matrixWorld);
for(const g of GAMES){const D=g.own?null:DEF[g.slug],b=build(g.slug,low,D&&(D.rig||1),touch&&!!D?.phone),spot=new T.Group,o=D?new T.Group:spot;spot.position.set(g.x,0,g.z);spot.rotation.y=g.turn;S.add(spot);if(D)spot.add(o);const parts={},idle=new T.Group,live=new T.Group;live.visible=false;o.add(idle,live);
  if(b.under){const u=new T.Mesh(b.under.solid,solidMat);u.castShadow=u.receiveShadow=true;spot.add(u)}
  for(const p of b.parts){const q=parts[p.name]=new T.Group;q.position.set(...p.p);q.userData.axis=p.axis;if(p.solid){const a=new T.Mesh(p.solid,solidMat);a.receiveShadow=true;q.add(a)}if(p.lit)q.add(new T.Mesh(p.lit,q.userData.lamp=new T.MeshBasicMaterial({vertexColors:true})));live.add(q)}
  // at rest the working pieces are one mesh, so a room full of machines stays quick to draw
  for(const[k,m]of[['solid',solidMat],['lit',lamp]]){const gs=b.parts.filter(p=>p[k]).map(p=>p[k].clone().translate(...p.p));if(gs.length){const M=new T.Mesh(mergeGeometries(gs),m);M.castShadow=k==='solid';M.receiveShadow=true;idle.add(M)}}
  spot.updateMatrixWorld(true);
  const m=new T.Mesh(b.solid,solidMat);m.castShadow=m.receiveShadow=true;o.add(m);if(b.lit)o.add(new T.Mesh(b.lit,litMat));if(b.bulbs)o.add(new T.Mesh(b.bulbs,lamp));
  waiting++;const tx=ld.load(`/art/${g.slug}.webp`,()=>{waiting--;dirty=true},undefined,()=>{waiting--});tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=low?4:8;o.add(new T.Mesh(artGeo(g,Object.assign(b.pivot?b.art.filter(a=>a.k!=='screen'):b.art,{lit:!!b.bulbs})),artMat(tx)));o.updateMatrixWorld(true);
  const s=b.art.find(a=>a.k==='screen'),c=Math.abs(Math.cos(g.turn)),n=Math.abs(Math.sin(g.turn)),w=b.size[0]*c+b.size[1]*n,d=b.size[0]*n+b.size[1]*c,mx=Math.sin(g.turn)*(b.mid||0),mz=Math.cos(g.turn)*(b.mid||0);
  const it={...g,screen:{c:V(s.p,o),w:s.w,h:s.h,tilt:s.r[0]},look:V(b.look,o),stand:V([b.side||0,EYE,b.stand],o),box:[g.x-w/2+mx,g.x+w/2+mx,g.z-d/2+mz,g.z+d/2+mz]};
  m.userData.o=it;if(D)it.m=new Machine(D,{slug:g.slug,asks:ASKS[g.slug],name:g.name,cab:o,parts,tablet:b.tablet,drum:b.drum,bed:b.bed,screen:b.lens||s,lift:b.lift,pivot:b.pivot,...b.lens&&{eyes:true,fit:1},C,cvs,touch,esc:()=>back(),wake(){idle.visible=false;live.visible=true},rest(){idle.visible=!b.pivot;live.visible=!!b.pivot}});if(b.pivot)it.m.rest();/* its picture moves with its head, so that is never one still piece */it.cab=o;it.tube=s;it.level=()=>(volOf(it)/100)**2;items.push(it);hit.push(m);by[g.slug]=it;
  if(isNew(g.slug))newSign({S,o:it,top:new T.Box3().setFromObject(spot).max.y,low,solidMat,lamp})}
// the change machine: a place to walk up to, but not a game
const bank=DONATE&&changer({S,low,solidMat,lamp,calm}),stops=bank?[...items,bank]:items;if(bank)hit.push(...bank.hit);
const solid=[...room(S,R,low,stops),...stops.map(o=>o.box)];
const rings={};for(const a of['m','d']){const r=new T.InstancedMesh(new T.RingGeometry(.25,.3,36).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:new T.Color(a==='m'?0xff2f86:0x25d3ff).multiplyScalar(1.5)}),items.filter(o=>o.area===a).length);items.filter(o=>o.area===a).forEach((o,i)=>r.setMatrixAt(i,new T.Matrix4().makeTranslation(o.stand.x,.014,o.stand.z)));r.frustumCulled=false;S.add(r);rings[a]=r}
R.shadowMap.autoUpdate=false;R.shadowMap.needsUpdate=true;
let comp=null;if(!low)import('./bloom.js').then(m=>{comp=m.bloom(R,S,C);size()}).catch(()=>{});
const fl=floor({items,mat:artMat,C,touch,wake:()=>{dirty=true}});if(bank)bank.fl=fl;
// ---- moving about
const P={x:-1.4,z:5.6,yaw:0,pitch:innerWidth<innerHeight?-.12:.02},rad=.28,keys=new Set;let at=null,near=null,glide=null,joy=[0,0],inside=false,moved=false,dirty=true,full=false;
const free=(x,z)=>x>X0+rad&&x<X1-rad&&z>Z0+rad&&z<Z1-rad&&!solid.some(b=>x>b[0]-rad&&x<b[1]+rad&&z>b[2]-rad&&z<b[3]+rad);
const face=(p,t)=>{const dx=t.x-p.x,dy=t.y-p.y,dz=t.z-p.z;return{yaw:Math.atan2(-dx,-dz),pitch:Math.atan2(dy,Math.hypot(dx,dz))}};
function fly(p,f,done){const a={p:C.position.clone(),yaw:C.rotation.y,pitch:C.rotation.x},dy=((f.yaw-a.yaw+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;glide={a,p,f,dy,t:0,len:calm?0:Math.min(1.4,.45+a.p.distanceTo(p)*.09),done}}
function goTo(o,then){const p=o.stand.clone(),f=face(p,o.look);bound=o;fly(p,f,()=>{P.x=p.x;P.z=p.z;P.yaw=C.rotation.y;P.pitch=C.rotation.x;near=o;ui();then?.()});ui()}
// Square on to the screen, so the live game lines up with the glass exactly
function seat(o){const s=o.screen,h=2*Math.tan(FOV()*Math.PI/360),d=Math.max(s.h/(h*Math.min(.84,1-136/innerHeight)),s.w/(h*C.aspect*.9)),e=new T.Euler(s.tilt,o.turn,0,'YXZ');return{p:s.c.clone().add(new T.Vector3(0,0,d).applyEuler(e)),f:{yaw:o.turn,pitch:s.tilt}}}
function rect(o){const s=o.screen,h=2*Math.tan(FOV()*Math.PI/360),d=C.position.distanceTo(s.c),k=innerHeight/(h*d),w=s.w*k,t=s.h*k;return[(innerWidth-w)/2,(innerHeight-t)/2,w,t]}
const tr=tour({items,C,free,solid,calm,slow:touch,wake:()=>{dirty=true}});
// the gamers, built once the room is up. They need to know where you are, and which machine you are on or heading for
let pp=null,bound=null;setTimeout(()=>{pp=people({S,items,solid,free,low,calm});dirty=true},60);
function folk(t){if(!pp)return;const m=pp.me;m.x=C.position.x;m.y=C.position.y;m.z=C.position.z;m.on=inside;m.at=at;if(!glide)bound=null;m.to=bound;if(pp.update(t)&&calm)dirty=true}
// ---- playing
// Each game's own address, /<slug>. The older /#<slug> links work too
const asked=()=>by[location.pathname.slice(1)]||by[location.hash.slice(1)];
const went=o=>history[location.pathname==='/'+o.slug?'replaceState':'pushState']({g:o.slug},'','/'+o.slug+location.search);
let frame=null,slow=0;
function stepUp(o){if(at)return;if(o.give)return o.press();fl.own(o);if(o.m&&!(touch&&o.area==='d'))return sit(o);at=o;keys.clear();full=touch;const s=seat(o);went(o);
  $('pn').textContent=o.name;$('new').href=o.page||o.url;$('new').setAttribute('aria-label',`Open ${o.name} in a new tab`);$('full').hidden=touch;ui();
  fly(s.p,s.f,()=>{if(at!==o)return;$('play').hidden=false;$('msg').replaceChildren();place();if(o.tab)say(`${o.name} opens in its own tab.`,['Play '+o.name,o.url]);else if(touch&&o.area==='d')wall(o);else load(o)})}
// A working machine: sit at it, and the game runs on its own screen
function sit(o){const m=o.m,c=m.camera(C.aspect),e=new T.Euler().setFromQuaternion(c.q,'YXZ');at=o;keys.clear();went(o);$('pn').textContent=o.name;$('new').href=o.page||o.url;$('full').hidden=true;$('hush').hidden=touch;ui();
  const f0=C.fov;fly(c.p,{yaw:e.y,pitch:e.x},()=>{if(at!==o)return;volume(o,volOf(o));$('vol').hidden=false;C.fov=c.fov;C.updateProjectionMatrix();$('play').hidden=false;$('play').className='cab';$('tube').hidden=true;$('note').textContent=`Loading ${o.name}…`;m.loaded=()=>{$('note').textContent=''};m.enter()});glide.fov=[f0,c.fov]}
// Each machine keeps its own volume. The slider is squared, which sounds even to the ear
const volOf=o=>{try{const v=localStorage.getItem('vol:'+o.slug);return v===null?100:+v}catch{return 100}};
function volume(o,n,save){const i=$('vol').querySelector('input');i.value=n;i.setAttribute('aria-label',`${o.name} volume`);$('vol').querySelector('output').textContent=n+'%';window.__cabLevel=(n/100)**2;try{o.m.w?.__cabVol?.(window.__cabLevel);if(save)localStorage.setItem('vol:'+o.slug,n)}catch{/* private window: not remembered */}}
{{const i=$('vol').querySelector('input');i.oninput=()=>at?.m&&volume(at,+i.value,true);i.onpointerup=()=>cvs.focus({preventScroll:true})}
  const on=(n,f)=>cvs.addEventListener(n,e=>{if(at?.m?.open)f(at.m,e)});on('pointerdown',(m,e)=>{if(m.down(e)&&!m.lock)try{cvs.setPointerCapture(e.pointerId)}catch{/* the game has just taken the mouse */}cvs.focus({preventScroll:true})});on('pointermove',(m,e)=>{const c=m.moveTo(e);if(c)cvs.style.cursor=c});on('pointerup',(m,e)=>m.up(e));on('pointercancel',(m,e)=>m.up(e));cvs.addEventListener('contextmenu',e=>{if(at?.m?.open)e.preventDefault()});cvs.addEventListener('wheel',e=>{if(at?.m?.open){e.preventDefault();at.m.wheelAt(e)}},{passive:false});
  addEventListener('blur',()=>at?.m?.open&&at.m.drop())}
function load(o){say(`Loading ${o.name}…`);frame=document.createElement('iframe');frame.title=o.name;frame.referrerPolicy='strict-origin-when-cross-origin';
  frame.allow='autoplay; fullscreen; gamepad; accelerometer; gyroscope; magnetometer; clipboard-write; screen-wake-lock'+(ASKS[o.slug]?'; '+ASKS[o.slug]:'');
  const f=frame;slow=setTimeout(()=>say(`${o.name} is taking a while to load.`,['Open it in a new tab',o.url]),15000);
  f.onload=()=>{clearTimeout(slow);if(f!==frame)return;f.classList.add('on');$('msg').replaceChildren();f.focus()};f.src=o.url;place();$('tube').append(f);
  (function(){window.dataLayer?.push(arguments)})('event','select_content',{content_type:'game',item_id:o.slug})}
function say(t,link,btn){const p=document.createElement('p');p.textContent=t;const n=[p];if(link){const a=document.createElement('a');a.textContent=link[0];a.href=link[1];a.target='_blank';a.rel='noopener';n.push(a)}if(btn){const b=document.createElement('button');b.textContent=btn[0];b.onclick=btn[1];n.push(b)}$('msg').replaceChildren(...n)}
function wall(o){say(`${o.name} is desktop only. It needs a keyboard and mouse, so come back to it on a computer.`,null,['Try it anyway',()=>{if(!o.m?.d.run)return load(o);$('play').hidden=true;sit(o)}])}
function place(){if(!at||at.m&&$('tube').hidden)return;const b=$('bar').offsetHeight,[x,y,w,h]=full?[0,b,innerWidth,innerHeight-b]:rect(at),t=$('tube');Object.assign(t.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});t.classList.toggle('glass',!full);
  if(frame){const[pw,ph]=touch?[0,0]:PAGE[at.area],k=Math.min(1,w/Math.max(w,pw),h/Math.max(h,ph));Object.assign(frame.style,{width:w/k+'px',height:h/k+'px',transform:k<1?`scale(${k})`:''})}$('full').textContent=full?'Back to the cabinet':'Fill the window'}
function back(nav){const o=at;if(!o)return;clearTimeout(slow);frame?.remove();frame=null;$('play').hidden=true;at=null;fl.own(null);if(!nav)history.replaceState(null,'','/'+location.search);if(o.m){o.m.leave();const e=new T.Euler().setFromQuaternion(C.quaternion,'YXZ');C.rotation.set(e.x,e.y,0);C.fov=FOV();C.updateProjectionMatrix();cvs.style.cursor='';$('play').className='';$('tube').hidden=false;$('hush').hidden=$('vol').hidden=true;$('note').textContent=''}cvs.focus({preventScroll:true});goTo(o)}
$('full').onclick=()=>{full=!full;place();frame?.focus()};$('away').onclick=()=>back();
addEventListener('popstate',()=>{if(at)back(1);else{const o=asked();if(o){enter();goTo(o)}}});
// ---- panels and prompts
function ui(){const o=near,show=inside&&!!o&&!at&&!glide;$('here').hidden=!show;if(show){$('hn').textContent=o.name;$('hw').hidden=!isNew(o.slug);$('act').hidden=!!o.give;if(bank)$('give').hidden=!o.give;$('ha').textContent=o.give?o.give.label||'Opens Stripe in a new tab':o.area==='m'?'Mobile first':'Desktop only: needs a keyboard and mouse';$('here').className=o.area||'c'}
  $('hud').hidden=!inside||!!at;$("help").hidden=!inside||!!at||moved||!!near;$('stick').hidden=!touch||!inside||!!at;dirty=true}
function enter(cut=true){if(inside)return;inside=true;tr.end(cut===true);size();$('list').hidden=true;fl.enter();$('start').hidden=true;cvs.focus({preventScroll:true});ui()}
function list(v){$('list').hidden=!v;$('games').setAttribute('aria-expanded',v);if(v)$('list').querySelector('a').focus({preventScroll:true})}
// Donate buttons walk you to the change machine. The one beside it, and the one on it, open the donation page
for(const a of document.querySelectorAll('[data-give]'))if(!bank)a.remove();else{a.href=DONATE.url;if(a.id==='give'){a.textContent=`Donate ${DONATE.price}`.trim();a.addEventListener('click',()=>{bank.play();bank.count()})}else a.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();list(false);enter(false);moved=true;goTo(bank)})}
$('act').onclick=()=>near&&stepUp(near);$('in').onclick=()=>enter();$('games').onclick=()=>list($('list').hidden);$('shut').onclick=()=>{list(false);$('games').focus()};
for(const box of[$('list'),$('spot')])box.addEventListener('click',e=>{const a=e.target.closest('a[data-g]');if(!a||e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();list(false);enter(false);moved=true;const o=by[a.dataset.g];goTo(o,()=>stepUp(o))});
for(const a of $('list').querySelectorAll('a[data-g]'))a.href='/'+a.dataset.g; // copying a link gives the game's address here
for(const t of document.querySelectorAll('[data-until]'))if(Date.now()>=Date.parse(t.dataset.until))t.remove(); // no longer new
// One parent open at a time. Its child buttons choose which games show
for(const d of $('list').querySelectorAll('.cat')){d.addEventListener('toggle',()=>{if(d.open)for(const e of $('list').querySelectorAll('.cat[open]'))if(e!==d)e.open=false});
  d.querySelector('.kids').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;for(const x of d.querySelectorAll('.kids button'))x.setAttribute('aria-pressed',x===b);for(const s of d.querySelectorAll('section'))s.hidden=!!b.dataset.k&&s.dataset.k!==b.dataset.k})}
if(touch)$('help').textContent='Walk with the pad. Drag to look around. Tap a machine to go to it.';
const MV={KeyW:1,KeyA:1,KeyS:1,KeyD:1,ArrowUp:1,ArrowDown:1,ArrowLeft:1,ArrowRight:1};
addEventListener('keydown',e=>{if(!inside)return;if(at?.m?.open&&!e.target.closest?.('button,a,input')){if(at.m.key(e,true))e.preventDefault();return}if(e.code==='Escape'){if(!$('list').hidden)list(false);else back()}else if(at||e.ctrlKey||e.metaKey||e.altKey||!$('list').hidden)return;else if(MV[e.code]){keys.add(e.code);if(!moved){moved=true;ui()}e.preventDefault()}else if(e.code==='KeyE'&&near)stepUp(near)});
addEventListener('keyup',e=>{keys.delete(e.code);if(at?.m?.open)at.m.key(e,false)});addEventListener('blur',()=>keys.clear());
// Background sound: the noise of the idle machines. The game being played keeps its own volume
const noisy=()=>{for(const i of['noise','hush'])$(i).textContent=`Background sound ${fl.on?'on':'off'}`};for(const i of['noise','hush'])$(i).onclick=()=>{fl.toggle();noisy();cvs.focus({preventScroll:true})};noisy();for(const n of['pointerdown','keydown'])addEventListener(n,()=>inside&&fl.ctx?.state!=='running'&&fl.enter());
let drag=null;cvs.addEventListener('pointerdown',e=>{if(drag||!inside||at)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,d:0};cvs.setPointerCapture(e.pointerId);list(false)});
cvs.addEventListener('pointermove',e=>{if(bank&&!drag&&!at&&!touch){let c='';if(near===bank){ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),C);if(ray.intersectObject(bank.pad)[0])c='pointer'}cvs.style.cursor=c}if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y,k=touch?.006:.0042;drag.x=e.clientX;drag.y=e.clientY;drag.d+=Math.abs(dx)+Math.abs(dy);if(!glide){P.yaw+=dx*k;P.pitch=Math.max(-1.2,Math.min(1,P.pitch+dy*k))}});
const ray=new T.Raycaster,end=e=>{if(!drag||e.pointerId!==drag.id)return;const tap=drag.d<8&&e.type==='pointerup';drag=null;if(!tap||at||glide)return;ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),C);const h=ray.intersectObjects(hit)[0];if(h){const o=h.object.userData.o;moved=true;near!==o?goTo(o):(!o.give||h.object===o.pad)&&stepUp(o)}};cvs.addEventListener('pointerup',end);cvs.addEventListener('pointercancel',end);
const J=$('stick'),knob=J.firstElementChild,jm=e=>{const r=J.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/44,y=(e.clientY-r.top-r.height/2)/44,l=Math.max(1,Math.hypot(x,y));joy=[x/l,y/l];knob.style.transform=`translate(${joy[0]*34}px,${joy[1]*34}px)`;if(!moved){moved=true;ui()}};
J.addEventListener('pointerdown',e=>{J.setPointerCapture(e.pointerId);jm(e)});J.addEventListener('pointermove',e=>J.hasPointerCapture(e.pointerId)&&jm(e));for(const n of['pointerup','pointercancel'])J.addEventListener(n,()=>{joy=[0,0];knob.style.transform=''});
function size(){R.setSize(innerWidth,innerHeight,false);comp?.setPixelRatio(R.getPixelRatio());comp?.setSize(innerWidth,innerHeight);C.aspect=innerWidth/innerHeight;if(bank)bank.look.y=C.aspect<1?.86:1.12;C.fov=at?.m?.open?at.m.seat(C.aspect).fov:FOV();C.updateProjectionMatrix();if(tr.on)tr.lens();if(at&&!at.m&&!glide){const s=seat(at);C.position.copy(s.p);place()}dirty=true}addEventListener('resize',size);
function step(dt){
  if(tr.on){tr.step();return}
  if(glide){const g=glide;g.t+=dt;const u=g.len?Math.min(1,g.t/g.len):1,e=u*u*(3-2*u);C.position.lerpVectors(g.a.p,g.p,e);C.rotation.set(g.a.pitch+(g.f.pitch-g.a.pitch)*e,g.a.yaw+g.dy*e,0);if(g.fov){C.fov=g.fov[0]+(g.fov[1]-g.fov[0])*e;C.updateProjectionMatrix()}if(u===1){glide=null;g.done()}return}
  if(at){if(at.m?.open){const c=at.m.camera(C.aspect);C.position.copy(c.p);C.quaternion.copy(c.q);at.m.update(dt);dirty=true}return}
  const f=(keys.has('KeyW')||keys.has('ArrowUp'))-(keys.has('KeyS')||keys.has('ArrowDown'))-joy[1],s=keys.has('KeyD')-keys.has('KeyA')+joy[0];P.yaw+=(keys.has('ArrowLeft')-keys.has('ArrowRight'))*dt*2;
  if(inside&&(f||s)){const l=Math.max(1,Math.hypot(f,s)),v=3.4*dt/l,sn=Math.sin(P.yaw),cs=Math.cos(P.yaw),dx=(-sn*f+cs*s)*v,dz=(-cs*f-sn*s)*v;if(free(P.x+dx,P.z))P.x+=dx;if(free(P.x,P.z+dz))P.z+=dz}
  C.position.set(P.x,EYE,P.z);C.rotation.set(P.pitch,P.yaw,0);
  let b=null,bd=1.15;for(const o of stops){const d=Math.hypot(o.stand.x-P.x,o.stand.z-P.z);if(d<bd){bd=d;b=o}}if(b!==near){near=b;ui()}}
// Idle machines keep the picture moving, about 30 a second when you stand still. Rest while a page covers the room, and ease off on slower machines
let seen=0,last=performance.now(),key='',n=0,sum=0,skip=20;
function tick(t){requestAnimationFrame(tick);const raw=t-last;last=t;step(Math.min(.05,raw/1000));if(bank?.update(Math.min(.05,raw/1000)))dirty=true;fl.tick();if(!calm)clock.value=t/1000%600+.01;if((!at||at.m)&&!calm&&t-seen>30)dirty=true;
  const k=C.position.toArray().map(v=>v.toFixed(4))+C.rotation.x.toFixed(4)+C.rotation.y.toFixed(4);if(k===key&&!dirty){skip=5;return}key=k;dirty=false;seen=t;folk(t);comp?comp.render():R.render(S,C);
  if(skip>0)skip--;else if(raw<250){sum+=raw;if(++n===45){const avg=sum/n;n=sum=0;if(avg>30){if(R.getPixelRatio()>1)R.setPixelRatio(Math.max(1,R.getPixelRatio()*.75));else if(comp)comp=null;else if(pp?.thin());else if(R.getPixelRatio()>.7)R.setPixelRatio(.7);size();skip=20}}}}
size();C.position.set(P.x,EYE,P.z);const first=asked();ui();doc.className='ready';
if(first){enter();moved=true;C.position.copy(first.stand);const f=face(first.stand,first.look);C.rotation.set(f.pitch,f.yaw,0);goTo(first,()=>stepUp(first))}else tr.start();
requestAnimationFrame(tick);
window.__t={items,by,free,P,C,R,S,solid,goTo,stepUp,step,back,enter,rect,get at(){return at},get ready(){return !waiting},low,draw(){dirty=true},sit,fl,tr,bank,get pp(){return pp}};
}
