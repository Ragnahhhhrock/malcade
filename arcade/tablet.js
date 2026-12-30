// The drawing machines' tablet: a second glass on the sloping desk, with a stylus. Whatever is drawn on it is drawn in the game.
// When a game wants words it turns into a keyboard, and between rounds it is one big button.
import * as T from 'three';
const W=800,H=600,ROWS=['qwertyuiop','asdfghjkl','zxcvbnm'],KEYS=[];
ROWS.forEach((r,j)=>[...r].forEach((k,i)=>KEYS.push({k,t:k.toUpperCase(),x:(W-r.length*76)/2+i*76+4+(j===2?-38:0),y:170+j*98,w:68,h:88})));
KEYS.push({k:'Backspace',t:'⌫',x:W-134-4,y:366,w:130,h:88},{k:' ',t:'Space',x:24,y:464,w:460,h:96},{k:'Enter',t:'Enter',x:500,y:464,w:276,h:96,go:1});
export class Slate{
  constructor(m,s,d){Object.assign(this,{m,s,d,mode:'off',ink:[],tip:null,pid:null,dirty:true,next:0});const c=this.c=document.createElement('canvas');c.width=W;c.height=H;this.g=c.getContext('2d');
    this.keys=KEYS;this.tex=new T.CanvasTexture(c);this.tex.colorSpace=T.SRGBColorSpace;this.tex.anisotropy=4;
    this.mesh=new T.Mesh(new T.PlaneGeometry(s.w,s.h),new T.MeshBasicMaterial({map:this.tex,toneMapped:false}));this.mesh.position.set(...s.p);this.mesh.rotation.set(s.rx,0,0);this.mesh.visible=false;m.cab.add(this.mesh)}
  // where a finger or the mouse is on the tablet. Off the edge still counts while a line is being drawn
  at(x,y,any){if(!this.mesh.visible)return null;const r=new T.Raycaster;r.setFromCamera(new T.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),this.m.C);const i=new T.Matrix4().copy(this.mesh.matrixWorld).invert(),R=r.ray.applyMatrix4(i);if(Math.abs(R.direction.z)<1e-4)return null;const t=-R.origin.z/R.direction.z;if(t<0)return null;
    const u=((R.origin.x+R.direction.x*t)/this.s.w+.5)*W,v=(.5-(R.origin.y+R.direction.y*t)/this.s.h)*H;return!any&&(u<0||v<0||u>W||v>H)?null:[Math.max(0,Math.min(W,u)),Math.max(0,Math.min(H,v))]}
  get cv(){return this.m.w.document.querySelector('#cv')}
  seen(q){const w=this.m.w,b=w?.document.querySelector(q);return b&&!b.disabled&&b.getClientRects().length&&b.checkVisibility({opacityProperty:true,visibilityProperty:true})?b:null}
  // on top of everything else. A start button further down its panel is scrolled to first
  top(b){if(this.nudged!==b){const q=b.getBoundingClientRect(),P=this.m.scroller(b);if(P&&P!==this.m.w.document.scrollingElement&&q.bottom>P.getBoundingClientRect().bottom)b.scrollIntoView({block:'center'});this.nudged=b}const r=b.getBoundingClientRect(),e=this.m.w.document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return!!e&&(b===e||b.contains(e))}
  // the part of the game the tablet stands for, and the part of the tablet that stands for it
  board(){const r=this.cv.getBoundingClientRect(),b=this.d.board?this.d.board(this.m.w):[r.x,r.y,r.width,r.height],k=Math.min((W-(b[2]/b[3]>1.3?0:0))/b[2],(H-(b[2]/b[3]>1.3?0:28))/b[3]);return{b,k,x:(W-b[2]*k)/2,y:(H-b[3]*k)/2}}
  toGame(p){const{b,k,x,y}=this.board(),q=[b[0]+(p[0]-x)/k,b[1]+(p[1]-y)/k];return[Math.max(b[0]+1,Math.min(b[0]+b[2]-1,q[0])),Math.max(b[1]+1,Math.min(b[1]+b[3]-1,q[1]))]}
  sense(){const m=this.m;let mode='off',say='';if(m.ready&&m.w?.document.querySelector('#cv')){const list=m.d.start.map(q=>this.seen(q)).filter(Boolean),b=list.find(e=>this.top(e))||null;
      if(b){mode='tap';say=b.textContent.trim()}else if(list.length&&this.d.menu&&this.seen(this.d.menu)){mode='tap';say=list[0].textContent.trim()}
      else if(this.d.type&&this.seen(this.d.type)){mode='keys';say=this.seen(this.d.type).value}
      else if(this.d.wait&&!this.seen(this.d.wait[0])){mode='wait';say=this.d.wait[1]}else mode='draw'}
    if(mode!==this.mode){if(this.pid!==null)this.up({pointerId:this.pid});if(mode==='draw')this.ink=[]}if(mode!==this.mode||say!==this.say)this.dirty=true;this.mode=mode;this.say=say}
  // ---- the hand
  down(e){const p=this.at(e.clientX,e.clientY);if(!p)return false;this.sense();this.tip=p;if(this.pid!==null)return true;
    if(this.mode==='tap')this.m.start();else if(this.mode==='keys'){const k=KEYS.find(k=>p[0]>=k.x-4&&p[0]<=k.x+k.w+4&&p[1]>=k.y-5&&p[1]<=k.y+k.h+5);if(k){this.type(k.k);this.lit=k;this.litT=.14;if(this.m.touch)navigator.vibrate?.(6)}}
    else if(this.mode==='draw'){this.pid=e.pointerId;this.ink.push({p:[p],age:0,on:true});this.m.point('down',this.toGame(p),{},this.cv)}this.dirty=true;return true}
  move(e){for(const q of e.getCoalescedEvents?.().length?e.getCoalescedEvents():[e]){const p=this.at(q.clientX,q.clientY,this.pid!==null);this.tip=p;if(!p||this.pid!==e.pointerId)continue;const l=this.ink.at(-1),z=l.p.at(-1);if(Math.hypot(p[0]-z[0],p[1]-z[1])<1.5)continue;l.p.push(p);this.m.point('move',this.toGame(p),{},this.cv);this.dirty=true}}
  up(e){if(e.pointerType==='touch')this.tip=null;if(this.pid===null||this.pid!==e.pointerId)return;this.pid=null;const l=this.ink.at(-1);if(l){l.on=false;const cv=this.cv;if(cv)this.m.point('up',this.toGame(l.p.at(-1)),{},cv)}}
  clear(){this.ink=[];this.dirty=true}
  undo(){this.ink.pop();this.dirty=true}
  type(k){const i=this.seen(this.d.type);if(!i)return;if(k==='Enter'){i.form?.requestSubmit();return}i.value=k==='Backspace'?i.value.slice(0,-1):(i.value+k).slice(0,i.maxLength>0?i.maxLength:40);i.dispatchEvent(new this.m.w.Event('input',{bubbles:true}));this.next=0}
  leave(){this.mode='off';this.ink=[];this.tip=null;this.pid=null;this.mesh.visible=false;this.m.parts.idle.visible=true}
  // ---- each frame: the stylus follows the hand, or stands in its pot
  update(c,dt){this.mesh.visible=!!this.m.ready;this.m.parts.idle.visible=!this.m.ready;if((this.next-=dt)<=0){this.next=.08;this.sense()}if(this.lit&&(this.litT-=dt)<=0){this.lit=null;this.dirty=true}
    if(this.d.fade&&this.ink.length){for(const l of this.ink)if(!l.on)l.age+=dt;if(this.ink.some(l=>l.age)){this.dirty=true;this.ink=this.ink.filter(l=>l.age<.7)}}
    let to=c.rest;if(this.tip)to=new T.Vector3((this.tip[0]/W-.5)*this.s.w,(.5-this.tip[1]/H)*this.s.h,this.pid!==null||this.lit?.001:.022).applyEuler(this.mesh.rotation).add(this.mesh.position);c.p.position.lerp(to,this.pid!==null?1:1-Math.exp(-dt*26));
    if(this.dirty&&this.mesh.visible){this.dirty=false;this.paint();this.tex.needsUpdate=true}}
  paint(){const g=this.g,{paper,line,ink}=this.d,txt=(t,s,x,y,c)=>{g.font=`600 ${s}px Rubik,sans-serif`;g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';while(g.measureText(t).width>W-80&&s>20)g.font=`600 ${s-=4}px Rubik,sans-serif`;g.fillText(t,x,y)},rr=(x,y,w,h,r)=>{g.beginPath();g.roundRect(x,y,w,h,r)};
    g.globalAlpha=1;g.fillStyle='#0d0b16';g.fillRect(0,0,W,H);
    if(this.mode==='keys'){g.fillStyle='#fffaf0';rr(24,28,W-48,110,16);g.fill();txt(this.say||'Type your guess',this.say?60:44,W/2,85,this.say?'#1c1a2a':'#8a8496');for(const k of KEYS){const on=this.lit===k;g.fillStyle=on?ink:k.go?line:'#2f2a45';rr(k.x,k.y,k.w,k.h,12);g.fill();txt(k.t,k.t.length>1?36:44,k.x+k.w/2,k.y+k.h/2+2,k.go&&!on?'#15131a':'#fff')}return}
    if(this.mode==='tap'){g.fillStyle=line;rr(70,170,W-140,260,40);g.fill();txt(this.say||'Start',76,W/2,H/2+4,'#15131a');txt('Tap here',38,W/2,500,'#d9d4ea');return}
    if(this.mode==='off')return;
    const{b,k,x,y}=this.board(),w=b[2]*k,h=b[3]*k;g.fillStyle=paper;rr(x+4,y+4,w-8,h-8,18);g.fill();g.fillStyle=line;g.globalAlpha=.32;for(let i=x+40;i<x+w-20;i+=40)for(let j=y+40;j<y+h-20;j+=40)g.fillRect(i-1.5,j-1.5,3,3);g.globalAlpha=1;g.strokeStyle=line;g.lineWidth=4;rr(x+4,y+4,w-8,h-8,18);g.stroke();
    if(this.mode==='wait'){txt(this.say,48,W/2,H/2,line);return}
    if(!this.ink.length){g.globalAlpha=.6;txt('Draw here',48,W/2,H/2,line);g.globalAlpha=1}
    g.strokeStyle=ink;g.lineWidth=11;g.lineCap=g.lineJoin='round';for(const l of this.ink){g.globalAlpha=Math.max(0,1-l.age/.7);g.beginPath();l.p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));if(l.p.length<2)g.lineTo(l.p[0][0]+.1,l.p[0][1]);g.stroke()}g.globalAlpha=1}
}
