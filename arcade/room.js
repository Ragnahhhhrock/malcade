// The Sticky Carpet room: carpet, panelling, neon and light. Returns the solid boxes a player can't walk through.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {SITE} from './own.js';
import {MALCADE} from './games.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
export const X0=-16,X1=20.4,Z0=-10,Z1=8,XP=8.6,H=4.2;
const PI=Math.PI,PINK=0xff2f86,BLUE=0x25d3ff,AMBER=0xffc46b;
const rng=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
function carpet(low){const r=rng(77),s=low?512:1024;return cv(s,s,(c)=>{c.scale(s/1024,s/1024);c.fillStyle='#150d2b';c.fillRect(0,0,1024,1024);c.lineCap='round';const cs=['#ff3d8b','#23c4d8','#ffb01f','#7a3ff2','#3fd06a'];
  for(let i=0;i<85;i++){c.save();c.translate(48+r()*928,48+r()*928);c.rotate(r()*7);c.strokeStyle=c.fillStyle=cs[i%5];c.lineWidth=9;c.beginPath();const k=i%4;
   if(k==0){c.moveTo(-42,0);c.bezierCurveTo(-22,-46,-10,40,8,0);c.bezierCurveTo(22,-36,32,24,46,0);c.stroke()}else if(k==1){c.arc(0,0,20,0,7);c.stroke()}else if(k==2){c.moveTo(0,-26);c.lineTo(24,18);c.lineTo(-24,18);c.closePath();c.stroke()}else{c.arc(0,0,8,0,7);c.fill()}c.restore()}})}
const panel=()=>{const r=rng(5);return cv(1024,512,(c,w,h)=>{c.fillStyle='#4a2a1b';c.fillRect(0,0,w,h);for(let x=0;x<w;x+=64){c.fillStyle=`rgba(0,0,0,${.08+r()*.2})`;c.fillRect(x,0,64,h);for(let i=0;i<14;i++){c.fillStyle='rgba(20,8,2,.2)';c.fillRect(x+r()*62,0,1.5,h)}c.fillStyle='#160b06';c.fillRect(x,0,3,h)}})};
export function room(S,R,low,games){
  const solid=[];
  S.background=new T.Color(0x07050c);S.fog=new T.Fog(0x0b0714,14,40);
  const ct=carpet(low);ct.wrapS=ct.wrapT=T.RepeatWrapping;
  const flat=(w,d,x,z,y,m)=>{const g=new T.PlaneGeometry(w,d);g.rotateX(-PI/2);const q=new T.Mesh(g,m);q.position.set(x,y,z);S.add(q);return q};
  const cx=(X0+X1)/2,cz=(Z0+Z1)/2,W=X1-X0,D=Z1-Z0;ct.repeat.set(W/2.9,D/2.9);
  flat(W,D,cx,cz,0,new T.MeshStandardMaterial({map:ct,roughness:.95})).receiveShadow=true;
  const ce=new T.Mesh(new T.PlaneGeometry(W,D),new T.MeshStandardMaterial({color:0x2a2238,roughness:1,emissive:0x0c0818}));ce.rotation.x=PI/2;ce.position.set(cx,H,cz);S.add(ce);
  // walls share one panelled material, mapped in metres
  const wt=panel();wt.wrapS=wt.wrapT=T.RepeatWrapping;const ws=[];
  const wall=(w,x,z,ry,h=H,y=0)=>{const g=new T.PlaneGeometry(w,h);const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*w/2.9,(y+u.getY(i)*h)/H);g.rotateY(ry);g.translate(x,y+h/2,z);ws.push(g)};
  wall(W,cx,Z0,0);wall(D,X0,cz,PI/2);wall(D,X1,cz,-PI/2);wall(W,cx,Z1,PI);
  for(const[a,b]of[[Z0,Z0+7.6],[Z1-7.6,Z1]]){wall(b-a,XP-.1,(a+b)/2,-PI/2);wall(b-a,XP+.1,(a+b)/2,PI/2)}
  wall(.2,XP,Z0+7.6,0);wall(.2,XP,Z1-7.6,PI);const oz=(Z0+Z1)/2,ow=D-15.2;wall(ow,XP-.1,oz,-PI/2,1.2,3);wall(ow,XP+.1,oz,PI/2,1.2,3);
  solid.push([XP-.1,XP+.1,Z0,Z0+7.6],[XP-.1,XP+.1,Z1-7.6,Z1]);
  const wm=new T.Mesh(mergeGeometries(ws),new T.MeshStandardMaterial({map:wt,roughness:.5}));wm.receiveShadow=true;S.add(wm);
  // skirting, rails, the way in
  const trim=[],lit=[],col=(g,c,k=1)=>{g=g.index?g.toNonIndexed():g;const n=g.attributes.position.count,a=new Float32Array(n*3),q=new T.Color(c).multiplyScalar(k);for(let i=0;i<n;i++)q.toArray(a,i*3);g.setAttribute('color',new T.BufferAttribute(a,3));g.deleteAttribute('uv');return g};
  const B=(l,c,k,w,h,d,x,y,z)=>l.push(col(new T.BoxGeometry(w,h,d).translate(x,y,z),c,k));
  B(trim,0x120c12,1,W,.16,.05,cx,.08,Z0+.02);B(trim,0x120c12,1,W,.16,.05,cx,.08,Z1-.02);B(trim,0x120c12,1,.05,.16,D,X0+.02,.08,cz);B(trim,0x120c12,1,.05,.16,D,X1-.02,.08,cz);
  for(const s of[-1,1])for(const z of[Z0+3.8,Z1-3.8])B(trim,0x120c12,1,.05,.16,7.6,XP+s*.12,.08,z);
  B(trim,0x0c0a12,1,3.4,2.5,.1,-1.4,1.25,Z1-.03);for(const x of[-2.2,-.6]){B(trim,0x2b3350,1,1.5,2.3,.04,x,1.2,Z1-.1);B(trim,0xa09cab,1,.04,.5,.06,x+(x<-1.4?.6:-.6),1.15,Z1-.15)}
  B(trim,0x2a1a12,1,.3,1.2,.3,XP,3.6,oz-ow/2);B(trim,0x2a1a12,1,.3,1.2,.3,XP,3.6,oz+ow/2);
  // neon tubes round the top of the walls, and up the partition opening
  for(const[y,c]of[[4.02,PINK],[3.88,BLUE]]){for(const z of[Z0+.06,Z1-.06])B(lit,c,2.5,W-.3,.04,.04,cx,y,z);for(const x of[X0+.06,X1-.06])B(lit,c,2.5,.04,.04,D-.3,x,y,cz)
    for(const s of[-1,1])for(const z of[Z0+3.8,Z1-3.8])B(lit,c,2.5,.04,.04,7.5,XP+s*.16,y,z)}
  for(const s of[-1,1])for(const z of[oz-ow/2-.05,oz+ow/2+.05])B(lit,s<0?BLUE:PINK,2.4,.04,2.9,.04,XP+s*.15,1.5,z);
  // ceiling light bars: zigzags over the main hall, runway lines over the side room
  const bar=(x0,z0,x1,z1,c)=>{const l=Math.hypot(x1-x0,z1-z0),g=new T.BoxGeometry(l,.05,.06);g.rotateY(-Math.atan2(z1-z0,x1-x0));g.translate((x0+x1)/2,H-.06,(z0+z1)/2);lit.push(col(g,c,1.9))};
  for(const[z,c]of[[-6.2,PINK],[-.4,AMBER],[5.6,BLUE]])for(let i=0;i<8;i++)bar(-14+i*2.6,z+(i%2?.7:-.7),-11.4+i*2.6,z+(i%2?-.7:.7),c);
  for(const x of[11,14.5,18])bar(x,-8.5,x,6.5,x===14.5?AMBER:BLUE);
  const tm=new T.Mesh(mergeGeometries(trim),new T.MeshStandardMaterial({vertexColors:true,roughness:.5}));S.add(tm);
  S.add(new T.Mesh(mergeGeometries(lit),new T.MeshBasicMaterial({vertexColors:true,fog:false})));
  // lettering
  const neon=(lines,w,h,x,y,z,ry,c,k=1.5)=>{const t=cv(1024,Math.round(1024*h/w),(g,W,H)=>{g.textAlign='center';g.textBaseline='middle';lines.forEach(([s,f,sz,cy,solid])=>{g.font=`${sz*W/1024}px ${f}`;g.shadowColor=c;g.shadowBlur=solid?0:26;if(solid){g.fillStyle='#fff3e2';g.fillText(s,W/2,H*cy)}else{g.strokeStyle=c;g.lineWidth=7;g.lineJoin='round';g.strokeText(s,W/2,H*cy);g.shadowBlur=0;g.strokeStyle='#fff';g.lineWidth=1.6;g.strokeText(s,W/2,H*cy)}})});
    const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,color:new T.Color(k,k,k),fog:false}));m.position.set(x,y,z);m.rotation.y=ry;S.add(m)};
  const big=Math.min(220,1700/SITE.name.length);neon([[SITE.name,'Pacifico',big,.5]],6.6,1.8,-1.4,3.02,Z0+.09,0,'#ffc46b',1.7);
  neon([[SITE.name,'Pacifico',big,.5]],5,1.37,-13+3,3.0,Z1-.09,PI,'#ffc46b',1.5);
  const sign=(a,b,w,x,y,z,ry,c)=>neon([[a,'Pacifico',130,.36],[b,'Rubik',52,.82,1]],w,w*.3,x,y,z,ry,c,1.5);
  const mb=['Mobile first','Plays on phones and computers'],db=['Desktop only','Needs a keyboard and mouse'];
  sign(...mb,3.6,-10.6,3.05,Z0+.09,0,'#ff5fa6');sign(...mb,3.2,5.4,3.05,Z0+.09,0,'#ff5fa6');sign(...mb,3.6,X0+.09,3.05,-.8,PI/2,'#ff5fa6');
  if(MALCADE.find(g=>g.slug==='hornetbay').area==='m'){sign(...mb,3.6,12.5,3.05,Z0+.09,0,'#ff5fa6');sign(...db,2.6,17.7,3.05,Z0+.09,0,'#4fdcff');sign(...mb,3,X1-.09,3.05,-1.8,-PI/2,'#ff5fa6');sign(...db,2.6,X1-.09,3.05,1.4,-PI/2,'#4fdcff');sign(...mb,2.6,X1-.09,3.05,4.7,-PI/2,'#ff5fa6')}else{sign(...db,3.6,14.4,3.05,Z0+.09,0,'#4fdcff');sign(...db,3.6,X1-.09,3.05,2.4,-PI/2,'#4fdcff')}
  // Over the opening: what's on the other side
  sign('More machines','Some need a keyboard and mouse',3.3,XP-.17,3.5,oz,-PI/2,'#4fdcff');sign(...mb,3.3,XP+.17,3.5,oz,PI/2,'#ff5fa6');
  neon([['Way out','Pacifico',170,.5]],1.7,.55,-1.4,2.85,Z1-.09,PI,'#6fe38a');
  // pools of coloured light on the carpet, and soft dark under each cabinet: painted on, so they cost almost nothing
  const blob=cv(128,128,(g)=>{const r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.4,'rgba(255,255,255,.45)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,128,128)});
  const decal=(list,y,add)=>{const gs=list.map(([x,z,w,d,c,a])=>{const g=new T.PlaneGeometry(w,d).toNonIndexed();g.rotateX(-PI/2);g.translate(x,y,z);const n=6,k=new T.Color(c),A=new Float32Array(n*4);for(let i=0;i<n;i++){A[i*4]=k.r;A[i*4+1]=k.g;A[i*4+2]=k.b;A[i*4+3]=a}g.setAttribute('color',new T.BufferAttribute(A,4));return g});
    const m=new T.Mesh(mergeGeometries(gs),new T.MeshBasicMaterial({map:blob,vertexColors:true,transparent:true,depthWrite:false,blending:add?T.AdditiveBlending:T.NormalBlending,polygonOffset:true,polygonOffsetFactor:-2}));m.renderOrder=add?2:1;S.add(m)};
  decal(games.map(o=>{const[a,b,c,d]=o.box;return[(a+b)/2,(c+d)/2,(b-a)*1.75,(d-c)*1.75,0,.8]}),.006,0);
  decal(games.map(o=>[o.stand.x,o.stand.z,3,3,o.acc,.3]),.009,1);
  // light
  S.add(new T.HemisphereLight(0x8a78ff,0x5c2c2e,low?2.1:1.35));
  const key=new T.DirectionalLight(0xffc592,low?1.7:1.25);key.position.set(9,20,13);key.target.position.set(2,0,0);S.add(key,key.target);key.castShadow=true;const ms=low?1024:4096;key.shadow.mapSize.set(ms,ms);Object.assign(key.shadow.camera,{left:-22,right:22,top:17,bottom:-17,near:1,far:50});key.shadow.normalBias=.05;key.shadow.radius=low?2:4;
  if(!low)for(const[c,i,x,y,z]of[[0xffa45c,34,-1.4,3.5,4],[PINK,30,-11,3.3,-6],[0x25a8ff,30,3.6,3.3,-6],[0xffb36b,24,-9,3.5,1],[0x6a5cff,30,14.5,3.5,-3.4],[0x25a8ff,24,15,3.4,5.4]]){const l=new T.PointLight(c,i,15,1.6);l.position.set(x,y,z);S.add(l)}
  const pm=new T.PMREMGenerator(R);S.environment=pm.fromScene(new RoomEnvironment(),.04).texture;S.environmentIntensity=low?.24:.2;pm.dispose();
  return solid}
