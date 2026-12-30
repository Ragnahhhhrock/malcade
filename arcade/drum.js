// Tabla Hero's drum: a real drum head in front of the machine. The middle is Doum, the left rim Ka, the right rim Tek,
// and a finger going round the head goes round the drum in the game. Several fingers can play at once.
import * as T from 'three';
const TINT={ka:0xff2fa0,doum:0xffcf4a,tek:0x3ff3ff};
export class Drum{
  constructor(m,s){Object.assign(this,{m,s,on:new Map,i:0});const g=this.head=new T.Group;g.position.set(...s.p);g.rotation.set(s.rx,0,0);m.cab.add(g);
    this.rings=[0,1,2,3,4].map(()=>{const r=new T.Mesh(new T.RingGeometry(.86,1,40),new T.MeshBasicMaterial({transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}));r.visible=false;r.position.z=.012;g.add(r);return r})}
  // where a finger is on the head: 1 is the rim, y points away from the player
  at(e){const r=new T.Raycaster;r.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),this.m.C);const R=r.ray.applyMatrix4(this.head.matrixWorld.clone().invert());if(Math.abs(R.direction.z)<1e-4)return null;const t=-R.origin.z/R.direction.z;return t<0?null:[(R.origin.x+R.direction.x*t)/this.s.r,(R.origin.y+R.direction.y*t)/this.s.r]}
  // the same place on the game's own drum
  spot(p,n){const w=this.m.w,W=w.innerWidth,H=w.innerHeight,pad=Math.min(H*.3,260),cx=W/2,cy=H-pad/2-8,d=Math.hypot(...p),a=Math.atan2(-p[1],p[0]);if(!n)return[cx+Math.cos(a)*W/4,cy+Math.sin(a)*W/4];
    if(n==='doum'){const r=Math.min(1,d/.5)*W*.14;return[cx+Math.cos(a)*r,cy+Math.sin(a)*r]}
    const c=Math.max(.35,Math.abs(Math.cos(a)))*(n==='ka'?-1:1),r=W*.21/Math.abs(c);return[cx+c*r,cy+Math.sin(a)*r]}
  tell(k,q,id){const w=this.m.w,cv=w?.document.querySelector('#c');if(!cv)return;cv.dispatchEvent(new w.PointerEvent('pointer'+k,{clientX:q[0],clientY:q[1],pointerId:id,pointerType:'touch',isPrimary:true,button:k==='move'?-1:0,buttons:k==='up'?0:1,bubbles:true,cancelable:true,composed:true,view:w}))}
  flash(n,p){const c=this.m.controls.find(c=>c.n===n),r=this.rings[this.i++%5];if(c)c.v=1;r.material.color.set(TINT[n]);r.position.x=p[0]*this.s.r;r.position.y=p[1]*this.s.r;r.t=0;r.visible=true}
  down(e){if(!this.m.ready)return false;const p=this.at(e);if(!p||Math.hypot(...p)>1.12)return false;const n=Math.hypot(...p)<.5?'doum':p[0]<0?'ka':'tek';this.on.set(e.pointerId,1);this.tell('down',this.spot(p,n),e.pointerId+20);this.flash(n,p);return true}
  move(e){for(const q of e.getCoalescedEvents?.().length?e.getCoalescedEvents():[e]){const p=this.at(q);if(p&&Math.hypot(...p)>.14)this.tell('move',this.spot(p),e.pointerId+20)}}
  up(e){this.on.delete(e.pointerId);this.tell('up',[0,0],e.pointerId+20)}
  update(dt){for(const r of this.rings)if(r.visible){r.t+=dt*3.2;r.scale.setScalar(.03+r.t*.13);r.material.opacity=.9*(1-r.t);if(r.t>=1)r.visible=false}}
  leave(){this.on.clear();for(const r of this.rings)r.visible=false}
}
