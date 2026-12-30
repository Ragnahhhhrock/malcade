// Machines you operate: the game runs on the cabinet's own screen, and its stick, wheel, pedals and buttons drive it.
import * as T from 'three';
const L=['ArrowLeft','KeyA'],R=['ArrowRight','KeyD'],U=['ArrowUp','KeyW'],D=['ArrowDown','KeyS'];
const START={n:'start',t:'press',keys:['Enter','Digit1'],r:.075,tag:'Start',key:'Enter',down:[0,-.015,0]};
const pad=(i,k,e,tag)=>({n:'pad'+i,t:'press',keys:k,send:e,r:.27,tag,key:tag,down:[0,-.012,0]});
// page: the size the game is laid out at. eye/look: the player's head (tall: for phones held upright).
// Controls: t is how it moves, keys work it from a keyboard, `set` is the game's own input, `send` a key the game reads.
export const DEF={
outbackrun:{page:[930,600],eye:[0,1.5,.8],look:[0,1.09,-.8],fov:62,tall:{eye:[.03,1.62,1.35],look:[.03,1.12,-.8],fov:76},ride:'car',start:['#btn-initials-ok','#btn-map-continue','#btn-continue','#btn-hs-retry','#btn-start'],controls:[
  {n:'wheel',t:'turn',keys:[L,R],set:'steerTarget',r:.23,tag:'Steer',key:'← →',at:[0,.0,0]},{n:'gas',t:'pedal',keys:U,set:'gas',r:.1,tag:'Gas',key:'↑',at:[0,-.18,.09]},{n:'brake',t:'pedal',keys:D,set:'brake',r:.09,tag:'Brake',key:'↓',at:[0,-.18,.09]},
  {n:'shift',t:'shift',keys:['ShiftLeft','ShiftRight'],send:'ShiftLeft',r:.1,tag:'Gear',key:'Shift',at:[0,.24,0]},START]},
ranairwing:{page:[960,643],eye:[0,1.53,.72],look:[0,1.18,-.5],fov:66,tall:{eye:[0,1.66,1.02],look:[0,1.12,-.5],fov:78},ride:'plane',start:'cab',controls:[
  {n:'stick',t:'stick',keys:[L,R,U,D],set:['r','p'],r:.15,tag:'Stick',key:'arrows',at:[0,.27,0]},{n:'throttle',t:'lever',keys:[['Equal','PageUp','NumpadAdd'],['Minus','PageDown','NumpadSubtract']],set:'thr',from:'thr',r:.13,tag:'Throttle',key:'+ −',at:[0,.18,0]},
  {n:'rudl',t:'pedal',keys:['KeyQ'],axis:['y',-1],r:.1,tag:'Rudder',key:'Q',at:[0,-.12,.05]},{n:'rudr',t:'pedal',keys:['KeyE'],axis:['y',1],r:.1,tag:'Rudder',key:'E',at:[0,-.12,.05]},
  ...[['Launch','KeyZ'],['Gear','KeyG'],['Flaps','KeyF'],['Hook','KeyH'],['Airbrake','KeyB']].map(([tag,k],i)=>({n:'p'+i,t:'press',keys:[k],send:k,r:.06,tag,key:k[3],down:[0,-.01,-.012]})),START]},
jingleflip:{page:[400,750],eye:[0,2.02,1.12],look:[0,.93,.16],fov:58,tall:{eye:[0,2.05,1.1],look:[0,.95,.14],fov:76},start:['#playBtn'],controls:[
  {n:'fl',t:'press',keys:['ArrowLeft','KeyZ','KeyA'],send:'ArrowLeft',r:.13,tag:'Left flipper',key:'←',down:[.02,0,0],at:[-.02,.03,0]},{n:'fr',t:'press',keys:['ArrowRight','Slash','KeyD'],send:'ArrowRight',r:.13,tag:'Right flipper',key:'→',down:[-.02,0,0],at:[.02,.03,0]},
  {n:'plunger',t:'plunger',keys:['Space','ArrowDown'],send:'Space',r:.12,tag:'Plunger',key:'Space',at:[0,.05,.1]},START]},
breakdancehero:{page:[900,604],eye:[0,2.2,2.05],look:[0,.86,-.5],fov:64,tall:{eye:[0,2.5,2.2],look:[0,.8,-.35],fov:86},start:['#again','#r','#play'],controls:[
  pad(0,L,'ArrowLeft','←'),pad(1,D,'ArrowDown','↓'),pad(2,U,'ArrowUp','↑'),pad(3,R,'ArrowRight','→'),START]},
bubblebauble:{page:[440,594],rig:2,eye:[0,1.64,.98],look:[0,1.32,.12],fov:50,tall:{eye:[.05,1.7,1.14],look:[.05,1.29,.12],fov:66},start:['#resume','#next','#play','#retry','#back'],controls:[
  {n:'cannon',t:'aim',keys:[L,R],set:'aim',r:.12,tag:'Aim',key:'← →',at:[0,.12,-.05]},{n:'fire',t:'press',keys:['Space'],send:'Space',r:.07,tag:'Fire',key:'Space',down:[0,-.012,0]},{...START,r:.055}]}};
const NAME={Space:' ',ShiftLeft:'Shift',Enter:'Enter'},keyName=c=>NAME[c]||(c.startsWith('Key')?c[3].toLowerCase():c);
const VERT='varying vec2 vS;void main(){vS=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
// The glass. The game shows through from behind, so this only darkens (alpha) and adds light (rgb).
const FRAG=`varying vec2 vS;uniform float t,on,look,asp,calm;
void main(){vec2 c=vS*2.-1.;float old=step(look,1.5)*step(.5,look),any=step(.5,look);
 float bow=mix(.012,.055,old)*any;vec2 d=c*(1.+bow*c.yx*c.yx);
 float r=mix(.05,.13,old);vec2 q=abs(d)*vec2(asp,1.)-vec2(asp,1.)+r;float e=1.-smoothstep(-.02,.004,length(max(q,0.))+min(max(q.x,q.y),0.)-r);
 float f=d.y*.5*mix(300.,224.,old),k=clamp(1.2-fwidth(f)*1.6,0.,1.);
 float a=mix(.2,.42,old)*any*k*(.5+.5*cos(f*6.28318));
 float g=d.x*.5*asp*mix(420.,260.,old),kg=clamp(1.2-fwidth(g)*1.6,0.,1.),ph=fract(g);
 a+=any*kg*mix(.1,.16,old)*smoothstep(.32,.5,abs(ph-.5));
 a+=any*mix(.16,.34,old)*pow(clamp(dot(c,c)*.5,0.,1.),1.7);
 float bar=fract(d.y*.5-t*.09);a+=any*calm*mix(.02,.055,old)*smoothstep(.0,.12,bar)*smoothstep(.34,.12,bar);
 a+=any*calm*old*.012*sin(t*377.);
 vec3 glare=vec3(.55,.68,.9)*any*(.035*smoothstep(.1,1.5,c.y-c.x*.5)+.05*smoothstep(.985,1.,1.-abs(length(c-vec2(-1.5,2.1))-2.12)*.35));
 vec3 tri=any*kg*.02*vec3(step(ph,.33),step(.33,ph)*step(ph,.66),step(.66,ph));
 float h=on<.5?on*.02+.004:mix(.012,1.05,smoothstep(.5,1.,on)),wd=min(1.,on*2.4),lit=step(abs(d.y),h)*step(abs(d.x),wd);
 a=mix(1.,a,lit);vec3 fl=vec3(.85,.95,1.)*lit*(1.-smoothstep(.55,1.,on))*1.4;
 a=clamp(mix(1.,a,e),0.,1.);gl_FragColor=vec4((glare+tri*(1.-a)+fl)*e,a);}`;
const FIT=.95; // tubes leave a dark border round the picture, so nothing hides behind the curved edge
let layer,tags;
export class Machine{
  constructor(d,o){Object.assign(this,{d,...o,on:0,open:false,ptrs:new Map,frame:null,pose:{x:0,z:0,y:0},vel:{x:0,z:0,y:0},want:{x:0,z:0,y:0},last:{},t:0,look:1,motion:!matchMedia('(prefers-reduced-motion: reduce)').matches});
    this.controls=d.controls.map(c=>{const p=o.parts[c.n];return{...c,p,rest:p.position.clone(),q:p.quaternion.clone(),turn:p.userData.axis,held:0,v:c.t==='stick'?[0,0]:0,aim:0,sent:undefined,at:c.at||[0,0,0],down:c.down}});
    const s=o.screen,m=new T.ShaderMaterial({vertexShader:VERT,fragmentShader:FRAG,blending:T.NoBlending,uniforms:{t:{value:0},on:{value:0},look:{value:1},asp:{value:s.w/s.h},calm:{value:this.motion?1:0}}});
    this.glass=new T.Mesh(new T.PlaneGeometry(s.w,s.h),m);this.glass.position.set(...s.p);this.glass.rotation.set(...s.r);this.glass.translateZ(.004);this.glass.visible=false;this.glass.renderOrder=5;this.cab.add(this.glass)}
  seat(asp){const d=this.d,v=asp<1&&d.tall?d.tall:d,y=this.lift;return{eye:new T.Vector3(v.eye[0],v.eye[1]+y,v.eye[2]),look:new T.Vector3(v.look[0],v.look[1]+y,v.look[2]),fov:v.fov}}
  enter(){this.open=true;if(this.parts.seat)this.parts.seat.visible=false;/* you are sitting in it */this.on=0;this.keys=new Set;this.lastG=null;
    if(!layer){layer=document.createElement('div');layer.id='crt';document.body.prepend(layer);tags=document.createElement('div');tags.id='tags';document.body.append(tags)}
    const f=this.frame=document.createElement('iframe');f.title=this.name;f.allow='autoplay; gamepad; fullscreen';f.tabIndex=-1;f.style.width=this.d.page[0]+'px';f.style.height=this.d.page[1]+'px';f.src=`/g/${this.slug}/`;
    f.onload=()=>{if(f!==this.frame)return;this.w=f.contentWindow;this.ready=true;this.glass.visible=true;f.classList.add('on');this.loaded?.()};layer.replaceChildren(f);
    window.__cabKey=e=>this.key(e,e.type==='keydown');
    tags.replaceChildren(...this.controls.map(c=>{const t=c.el=document.createElement('span');t.innerHTML='<b></b><kbd></kbd>';t.firstChild.textContent=c.tag===c.key?'':c.tag;t.lastChild.textContent=this.touch?'':c.key;if(this.touch&&c.tag===c.key)t.firstChild.textContent=c.tag;return t}));tags.hidden=false;tags.className='';this.fade=setTimeout(()=>tags.className='dim',14000)}
  leave(){this.open=this.ready=false;if(this.parts.seat)this.parts.seat.visible=true;clearTimeout(this.fade);this.frame?.remove();this.frame=this.w=null;this.glass.visible=false;delete window.__cabKey;this.ptrs.clear();if(tags)tags.hidden=true;for(const c of this.controls){c.held=0;c.v=c.t==='stick'?[0,0]:0;c.sent=undefined;this.show(c)}for(const k of['x','y','z'])this.pose[k]=this.vel[k]=this.want[k]=0;this.move()}
  get game(){try{return this.w?.__cab}catch{return null}}
  // ---- to the game
  send(code,down){const w=this.w;if(!w)return;const t=w.document.activeElement||w.document.body,e=new w.KeyboardEvent(down?'keydown':'keyup',{key:keyName(code),code,bubbles:true,cancelable:true});t.dispatchEvent(e)}
  start(){const w=this.w;if(!w)return;if(this.d.start==='cab')return this.game?.start();
    for(const s of this.d.start){const b=w.document.querySelector(s);if(b&&b.getClientRects().length&&b.checkVisibility({opacityProperty:true,visibilityProperty:true})){b.click();return}}}
  out(c){const g=this.game,v=c.t==='stick'?c.v.map(n=>+n.toFixed(3)):+c.v.toFixed(3),s=String(v);if(s===c.sent)return;const was=c.sent;c.sent=s;if(was===undefined&&!+c.v)return;
    if(c.t==='stick')c.set.forEach((n,i)=>g?.set(n,v[i]));else if(c.set)g?.set(c.set,v);}
  press(c,down){c.held+=down?1:-1;if(c.held<0)c.held=0;const now=c.held>0;if(now===!!c.is)return;c.is=now;if(c.n==='start'){if(now)this.start()}else if(c.send)this.send(c.send,now);if(now&&navigator.vibrate&&this.touch)navigator.vibrate(8)}
  // ---- keyboard. Returns true when the key belongs to the cabinet
  key(e,down){if(!this.open||e.ctrlKey||e.metaKey||e.altKey||e.code==='Escape'&&!down)return false;const k=e.code;if(k==='Escape')return this.esc(),true;
    if(down===this.keys.has(k))return this.uses(k);down?this.keys.add(k):this.keys.delete(k);
    for(const c of this.controls)if((c.t==='press'||c.t==='shift')&&c.keys.includes(k)){this.press(c,down);return true}
    if(this.uses(k))return true;this.send(k,down);return true}
  uses(k){return this.controls.some(c=>c.keys.flat().includes(k))}
  drop(){for(const k of[...this.keys||[]])this.key({code:k},false);for(const id of[...this.ptrs.keys()])this.up({pointerId:id})}
  // ---- hands on the machine
  spot(c){return new T.Vector3(...c.at).applyQuaternion(c.q).add(c.rest).applyMatrix4(this.cab.matrixWorld)}
  px(c){const p=this.spot(c),d=p.distanceTo(this.C.position),s=p.clone().project(this.C),k=innerHeight/2/Math.tan(this.C.fov*Math.PI/360);return[(s.x+1)/2*innerWidth,(1-s.y)/2*innerHeight,Math.max(c.r*k/d,this.touch?30:16)]}
  pick(x,y){let b=null,m=1;for(const c of this.controls){const[a,d,r]=this.px(c),q=Math.hypot(x-a,y-d)/r;if(q<m){m=q;b=c}}return b}
  glassAt(x,y){const r=new T.Raycaster;r.setFromCamera(new T.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),this.C);const h=r.intersectObject(this.glass)[0];return h&&this.glass.visible?[((h.uv.x-.5)/FIT+.5)*this.d.page[0],((.5-h.uv.y)/FIT+.5)*this.d.page[1]]:null}
  down(e){const c=this.pick(e.clientX,e.clientY);tags.className='dim';if(c){const h={c,x:e.clientX,y:e.clientY,v:c.t==='stick'?[...c.v]:c.v};this.ptrs.set(e.pointerId,h);if(c.t==='press'||c.t==='shift')this.press(c,true);else{c.hand=h.v;c.held++}return true}
    const g=this.glassAt(e.clientX,e.clientY);if(g&&this.ready){const el=this.point('down',g,e);this.ptrs.set(e.pointerId,{g,el,s:g,e});return true}return false}
  moveTo(e){const h=this.ptrs.get(e.pointerId);if(!h){if(e.pointerType==='mouse'){const c=this.pick(e.clientX,e.clientY),g=!c&&this.glassAt(e.clientX,e.clientY);if(g&&this.ready)this.point('move',g,e);return c?'grab':g?this.cursor||'default':'default'}return}
    if(h.g){const g=this.glassAt(e.clientX,e.clientY);if(g){if(h.scroll||e.pointerType!=='mouse'&&Math.abs(g[1]-h.s[1])>14&&this.scroller(h.el)){h.scroll=this.scroller(h.el);h.scroll?.scrollBy(0,h.g[1]-g[1])}else this.point('move',g,e,h.el);h.g=g}return'default'}
    const c=h.c,dx=(e.clientX-h.x)/innerHeight,dy=(e.clientY-h.y)/innerHeight,cl=n=>Math.max(-1,Math.min(1,n));
    if(c.t==='turn')c.hand=cl(h.v+dx*4.2);else if(c.t==='aim')c.hand=cl(h.v+dx*4);else if(c.t==='stick')c.hand=[cl(h.v[0]+dx*5),cl(h.v[1]+dy*5)];else if(c.t==='lever')c.hand=Math.max(0,Math.min(1,h.v-dy*4));else if(c.t==='plunger')c.hand=Math.max(0,Math.min(1,dy*6));return'grabbing'}
  up(e){const h=this.ptrs.get(e.pointerId);if(!h)return;this.ptrs.delete(e.pointerId);if(h.g){if(h.scroll)return;this.point('up',h.g,h.e,h.el);return}const c=h.c;if(c.t==='press'||c.t==='shift')this.press(c,false);else c.held=Math.max(0,c.held-1)}
  scroller(el){for(let n=el;n&&n.nodeType===1;n=n.parentElement){const o=this.w.getComputedStyle(n).overflowY;if(n.scrollHeight>n.clientHeight+4&&/auto|scroll/.test(o))return n}const r=this.w.document.scrollingElement;return r&&r.scrollHeight>r.clientHeight+4?r:null}
  wheelAt(e){const g=this.glassAt(e.clientX,e.clientY);if(!g||!this.ready)return;const el=this.w.document.elementFromPoint(...g),E=this.w.WheelEvent;if(el?.dispatchEvent(new E('wheel',{deltaY:e.deltaY,clientX:g[0],clientY:g[1],bubbles:true,cancelable:true})))this.scroller(el)?.scrollBy(0,e.deltaY)}
  // A finger or mouse on the glass becomes the same event inside the game
  point(k,g,e,held){const w=this.w,x=Math.max(0,Math.min(this.d.page[0]-1,g[0])),y=Math.max(0,Math.min(this.d.page[1]-1,g[1])),el=w.document.elementFromPoint(x,y)||w.document.body,to=held||el;
    const o={clientX:x,clientY:y,screenX:x,screenY:y,bubbles:true,cancelable:true,composed:true,view:w,button:k==='move'?-1:0,buttons:k==='up'||k==='move'&&!held?0:1,pointerId:1,pointerType:'mouse',isPrimary:true};
    to.dispatchEvent(new w.PointerEvent('pointer'+k,o));to.dispatchEvent(new w.MouseEvent('mouse'+k,{...o,button:0}));
    if(k==='move')this.cursor=w.getComputedStyle(el).cursor;
    if(k==='up'&&(el===held||held?.contains(el))){const a=el.closest('a[href]');if(a&&new URL(a.href).origin!==location.origin){window.open(a.href,'_blank','noopener');return el}if(el.matches('input,textarea,select'))el.focus();el.click()}return el}
  // ---- each frame
  show(c){const p=c.p,v=c.v;if(c.t==='turn')p.quaternion.setFromAxisAngle(new T.Vector3(...c.turn).normalize(),-v*1.9).multiply(c.q);
    else if(c.t==='aim')p.rotation.z=-v*.8;else if(c.t==='stick')p.rotation.set(v[1]*.32,0,-v[0]*.36);else if(c.t==='lever')p.rotation.x=.5-v;else if(c.t==='pedal')p.rotation.x=-v*.38;else if(c.t==='plunger')p.position.z=c.rest.z+v*.1;else if(c.t==='shift')p.rotation.x=.24-v*.48;
    else p.position.set(c.rest.x+c.down[0]*v,c.rest.y+c.down[1]*v,c.rest.z+c.down[2]*v)}
  pads(){const g=[...navigator.getGamepads?.()||[]].find(Boolean);if(!g)return;const b=i=>g.buttons[i]?.pressed,ax=i=>Math.abs(g.axes[i]||0)>.12?g.axes[i]:0;
    for(const c of this.controls){const n=c.n;if(c.t==='turn'||c.t==='aim')c.stick=c.t==='turn'?ax(0):0,c.nudge=c.t==='aim'?ax(0):0;else if(c.t==='stick')c.stick=[ax(0),ax(1)];else if(n==='gas')c.stick=g.buttons[7]?.value||(b(0)?1:0);else if(n==='brake')c.stick=g.buttons[6]?.value||(b(1)?1:0);
      else if(c.t==='press'||c.t==='shift'){const on={start:b(9),fl:b(4)||b(14),fr:b(5)||b(15),fire:b(0),shift:b(2)||b(5),pad0:b(14)||b(2),pad1:b(13)||b(0),pad2:b(12)||b(3),pad3:b(15)||b(1),p0:b(0)}[n];if(!!on!==!!c.gp){c.gp=!!on;this.press(c,!!on)}}else if(c.t==='plunger')c.stick=b(0)?1:0}}
  update(dt){this.t+=dt;const u=this.glass.material.uniforms;u.t.value=this.t;u.look.value=this.look;if(this.ready&&this.on<1){this.on=this.motion?Math.min(1,this.on+dt*1.5):1;u.on.value=this.on}
    this.pads();const K=k=>k.some(x=>this.keys.has(x)),g=this.state=this.game?.get?.();
    for(const c of this.controls){const hand=[...this.ptrs.values()].some(h=>h.c===c),to=(a,b,r)=>a+Math.max(-r*dt,Math.min(r*dt,b-a));
      if(c.t==='turn')c.v=to(c.v,hand?c.hand:c.stick||K(c.keys[1])-K(c.keys[0]),hand?14:6);
      else if(c.t==='aim')c.v=hand?c.hand:Math.max(-1,Math.min(1,c.v+(K(c.keys[1])-K(c.keys[0])+(c.nudge||0))*dt*.95));
      else if(c.t==='stick'){const w=hand?c.hand:[c.stick?.[0]||K(c.keys[1])-K(c.keys[0]),c.stick?.[1]||K(c.keys[3])-K(c.keys[2])];c.v=c.v.map((a,i)=>to(a,w[i],hand?16:7))}
      else if(c.t==='lever'){const k=K(c.keys[0])-K(c.keys[1]);if(hand)c.v=c.hand;else if(k)c.v=Math.max(0,Math.min(1,c.v+k*dt*.7));else if(g&&c.from){c.v=to(c.v,g[c.from]??c.v,2);c.sent=String(+c.v.toFixed(3));}}
      else if(c.t==='pedal')c.v=to(c.v,hand||K(c.keys)?1:c.stick||0,9);
      else if(c.t==='plunger'){c.v=to(c.v,hand?c.hand:K(c.keys)||c.stick?1:0,hand?20:c.is?1.4:9);const pull=hand?c.hand>.12:K(c.keys)||!!c.stick;if(pull!==!!c.is){c.is=pull;this.send(c.send,pull)}}
      else if(c.t==='shift')c.v=to(c.v,g?.gear?1:0,8);else c.v=to(c.v,c.held?1:0,16);
      if(c.set&&!(c.t==='lever'&&!hand&&!K(c.keys.flat())))this.out(c);this.show(c)}
    const y=this.controls.filter(c=>c.axis?.[0]==='y');if(y.length&&this.game){const v=+(y.reduce((a,c)=>a+c.v*c.axis[1],0)).toFixed(2);if(v!==this.yv){this.yv=v;this.game.set('y',v)}}
    this.ride(g,dt);this.place()}
  // ---- the rams: where the game wants the cabinet, then a damped spring to get there
  ride(g,dt){const w=this.want,t=this.t;if(!this.d.ride)return;w.x=w.y=w.z=0;let shake=0;const cl=(n,m)=>Math.max(-m,Math.min(m,n));
    if(g?.on&&this.motion){
      if(this.d.ride==='car'){const a=this.lastG?(g.speed-this.lastG.speed)/Math.max(dt,.008):0;this.acc=(this.acc||0)+((cl(a,1)-(this.acc||0))*Math.min(1,dt*6));w.x=cl(this.acc*.34,.075);w.z=g.steer*Math.min(1,g.speed*1.6)*.085;shake=g.speed*(g.off?.02:.0035);
        if(this.lastG&&this.lastG.speed-g.speed>.12){this.vel.x-=1.1;this.vel.z+=(Math.random()-.5)*1.6;this.vel.y-=.5}if(this.lastG&&g.gear!==this.lastG.gear)this.vel.x-=.22}
      else{const s=this.controls[0].v;w.x=cl(Math.asin(cl(g.nose,1))*.5+s[1]*.05,.17);w.z=cl(Math.asin(cl(g.wing,1))*.42-s[0]*.05,.19);if(g.cat){w.x+=.12;shake=.014}else shake=g.air?.0015:.004*g.rpm;if(g.crash&&!this.lastG?.crash){this.vel.x-=1.8;this.vel.z+=1.2}if(this.lastG&&this.lastG.air&&!g.air&&!g.crash){this.vel.x-=1;this.vel.y-=.7}}
      this.lastG=g}else this.lastG=null;
    const n=(a,b)=>Math.sin(t*a)+.6*Math.sin(t*b+1.3);w.y+=shake*n(47,71);w.x+=shake*.5*n(39,63);w.z+=shake*.5*n(43,57);
    for(const k of['x','y','z']){const h=Math.min(dt,.03);this.vel[k]+=((w[k]-this.pose[k])*150-this.vel[k]*17)*h;this.pose[k]=cl(this.pose[k]+this.vel[k]*h,.24)}this.move()}
  move(){const p=this.pose,y=this.lift*.6;this.cab.rotation.set(p.x,0,p.z);const o=new T.Vector3(0,y,0).applyEuler(this.cab.rotation);this.cab.position.set(-o.x,y-o.y+Math.max(-.05,Math.min(.05,p.y)),-o.z);this.cab.updateMatrixWorld(true)}
  camera(asp){const s=this.seat(asp),q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(s.eye,s.look,new T.Vector3(0,1,0)));return{p:s.eye.applyMatrix4(this.cab.matrixWorld),q:this.cab.getWorldQuaternion(new T.Quaternion).multiply(q),fov:s.fov}}
  // Lay the live page exactly over the glass, in perspective
  place(){if(!this.frame)return;const[W,H]=this.d.page,s=this.screen,C=this.C,iw=innerWidth,ih=innerHeight;C.updateMatrixWorld();this.glass.updateWorldMatrix(true,false);
    const m=new T.Matrix4().set(iw/2,0,0,iw/2,0,-ih/2,0,ih/2,0,0,1,0,0,0,0,1).multiply(C.projectionMatrix).multiply(C.matrixWorldInverse).multiply(this.glass.matrixWorld).multiply(new T.Matrix4().set(s.w*FIT/W,0,0,-s.w*FIT/2,0,-s.h*FIT/H,0,s.h*FIT/2,0,0,1,0,0,0,0,1));
    const e=m.elements,k=1/e[15];e[2]=e[6]=e[14]=0;e[8]=e[9]=e[11]=0;e[10]=1/k;this.frame.style.transform=`matrix3d(${e.map(v=>+(v*k).toPrecision(9)).join()})`;
    for(const c of this.controls){const[x,y,r]=this.px(c);c.el.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`}}
}
