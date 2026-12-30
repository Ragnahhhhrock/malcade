// The change machine: an old note changer on the back wall. Its big lit button opens the donation page in a new tab.
// Everything about donations is here. MALS holds the link (also in public/index.html) and the price.
// A copy has the machine too, and says who the money goes to. "donate" in its my-arcade.json changes that: false takes the machine and its buttons away.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {Kit,glow} from './cabinets.js';
import MY,{OWN} from './own.js';
const MALS={url:'https://buy.stripe.com/fZu00b521d4p4gU0UcaAw05',price:'A$5'};
export const donation=(own,m)=>!own?MALS:m.donate===false?null:m.donate?{url:m.donate.url,price:m.donate.price||'',label:`Support ${m.donate.for||m.by}`}:{...MALS,label:'Support Mal Gordon, creator of Malcade'};
export const DONATE=donation(OWN,MY);
const Q=Math.PI/2,Z=.29,AT=[-3.05,-9.45];
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
const text=(g,s,x,y,size,c,f='Rubik',w=600)=>{g.font=`${w} ${size}px ${f}`;g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';g.fillText(s,x,y)};
const rr=(g,x,y,w,h,r,c)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
export function changer({S,low,solidMat,lamp,calm}){
  const k=new Kit({slug:'change',body:0x9c1f2c,acc:0xffc46b},low,0),spot=new T.Group;spot.position.set(AT[0],0,AT[1]);S.add(spot);
  // a steel cabinet in red enamel, chrome edges, on a kick plate
  k.box('trim',.8,.1,.48,0,.05,-.01).box('body',.86,1.56,.54,0,.88,0).box('metal',.9,.035,.58,0,1.655,0).box('metal',.9,.03,.58,0,.11,0);
  for(const s of[-1,1])k.cyl('metal',.017,1.5,s*.425,.88,.268);
  // the lit crown
  k.box('body',.9,.36,.46,0,1.85,-.02).box('metal',.94,.03,.5,0,2.035,-.02).box('trim',.84,.3,.02,0,1.85,.212);
  const n=low?14:20,m=low?4:6;for(let i=0;i<n;i++)for(const y of[1.692,2.008])k.ball(glow(0xffd27a,1.9),.012,-.42+.84*i/(n-1),y,.218);for(let i=1;i<m;i++)for(const x of[-.42,.42])k.ball(glow(0xffd27a,1.9),.012,x,1.692+.316*i/m,.218);
  k.lit.forEach((g,i)=>g.attributes.bl.array.fill(10+i%3));const bulbs=k.lit;k.lit=[];
  // front plate, note slot, frame of the button
  k.box(0xbdb6aa,.74,.36,.02,0,1.085,Z-.012).box('trim',.27,.16,.035,-.2,1.1,Z+.01).box('metal',.23,.035,.05,-.2,1.13,Z+.02).box('metal',.23,.035,.05,-.2,1.07,Z+.02).box('glass',.2,.028,.045,-.2,1.1,Z+.016).box('trim',.36,.17,.03,.165,1.1,Z+.005);
  // coin tray: a steel scoop with a lip, under a chute
  k.box('trim',.56,.25,.02,0,.7,Z-.012).box('metal',.6,.03,.05,0,.835,Z+.01).box('metal',.6,.025,.19,0,.58,Z+.075).box('metal',.6,.08,.02,0,.61,Z+.165);
  for(const s of[-1,1])k.side('metal',[[Z-.02,.57],[Z+.17,.57],[Z+.17,.65],[Z+.03,.84],[Z-.02,.84]],.02,s*.3);
  k.box('metal',.16,.05,.05,0,.79,Z+.005).box('glass',.12,.025,.03,0,.775,Z+.022);
  // cash box door: a T handle and two locks
  k.box(0x7d1622,.7,.34,.02,0,.33,Z-.012).cyl('metal',.032,.03,.2,.33,Z+.01,[Q,0,0]).box('metal',.12,.022,.02,.2,.33,Z+.032).cyl('metal',.02,.02,-.27,.42,Z+.004,[Q,0,0]).cyl('metal',.02,.02,-.27,.24,Z+.004,[Q,0,0]);
  const body=new T.Mesh(mergeGeometries(k.solid),solidMat);body.castShadow=body.receiveShadow=true;spot.add(body,new T.Mesh(mergeGeometries(bulbs),lamp));
  // lettering
  const plate=(w,h,x,y,z,f,b=1)=>{const M=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:cv(Math.round(w*1100),Math.round(h*1100),f),transparent:true,color:new T.Color(b,b,b)}));M.position.set(x,y,z);spot.add(M);return M};
  plate(.78,.27,0,1.85,.2235,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#fff1cf');q.addColorStop(1,'#ffcf73');g.fillStyle=q;g.fillRect(0,0,w,h);text(g,'Change',w/2,h*.47,h*.56,'#9c1f2c','Pacifico',400)},1.15);
  plate(.74,.32,0,1.45,Z-.017,(g,w,h)=>{rr(g,0,0,w,h,22,'#fff1cf');rr(g,8,8,w-16,h-16,16,'#1c4f63');text(g,'Notes in, quarters out',w/2,h*.22,h*.135,'#ffd98a');const L=DONATE.label?DONATE.label.split(/(?<=,) /):['Every game here is free.','Like it? Buy me a coffee.'];L.forEach((s,i)=>{g.font=`600 100px Rubik`;text(g,s,w/2,h*(L.length>1?.52+i*.24:.62),Math.min(h*.15,w*.88/g.measureText(s).width*100),'#fff6e3')})},1.05);
  plate(.24,.05,-.2,1.215,Z-.0005,(g,w,h)=>text(g,'INSERT NOTE',w/2,h/2,h*.62,'#2a1016'));plate(.32,.05,.165,1.215,Z-.0005,(g,w,h)=>text(g,'PRESS TO DONATE',w/2,h/2,h*.62,'#2a1016'));plate(.3,.05,-.2,.965,Z-.0005,(g,w,h)=>text(g,'FACE UP',w/2,h/2,h*.56,'#2a1016'));
  plate(.24,.24,-.05,.33,Z+.0005,(g,w,h)=>{g.beginPath();g.arc(w/2,h/2,w*.47,0,7);g.fillStyle='#ffd98a';g.fill();g.lineWidth=w*.02;g.strokeStyle='#9c1f2c';g.beginPath();g.arc(w/2,h/2,w*.41,0,7);g.stroke();text(g,'25¢',w/2,h*.53,h*.36,'#9c1f2c')});
  // the button
  const btn=new T.Group;btn.position.set(.165,1.1,Z+.03);const face=new T.Mesh(new T.BoxGeometry(.32,.13,.035),new T.MeshBasicMaterial({color:0xd98a1c})),cap=new T.Mesh(new T.PlaneGeometry(.312,.122),new T.MeshBasicMaterial({map:cv(624,244,(g,w,h)=>{g.fillStyle='#ffc93f';g.fillRect(0,0,w,h);text(g,'Donate',w/2,h*(DONATE.price?.33:.53),h*.4,'#2a1016');text(g,DONATE.price,w/2,h*.73,h*.34,'#2a1016')})}));cap.position.z=.0181;btn.add(face,cap);spot.add(btn);
  const pad=new T.Mesh(new T.PlaneGeometry(.42,.22),new T.MeshBasicMaterial);pad.visible=false;pad.position.set(.165,1.1,Z+.06);spot.add(pad);
  // a made-up arcade note, waiting in the slot
  const NW=.17,NL=.3,ng=new T.PlaneGeometry(NW,NL,1,10);{const p=ng.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),d=NL/2-y;p.setXYZ(i,p.getX(i),-.9*d*d,d)}ng.computeVertexNormals()}
  const note=new T.Mesh(ng,new T.MeshBasicMaterial({side:T.DoubleSide,map:cv(340,600,(g,w,h)=>{g.fillStyle='#cfe0b4';g.fillRect(0,0,w,h);g.strokeStyle='#3f6b46';g.lineWidth=10;g.strokeRect(18,18,w-36,h-36);g.lineWidth=3;g.strokeRect(32,32,w-64,h-64);g.save();g.translate(w/2,h/2);g.rotate(Q);g.beginPath();g.arc(0,0,92,0,7);g.fillStyle='#3f6b46';g.fill();text(g,'5',0,8,130,'#e9f3d6');for(const s of[-1,1])text(g,s<0?'MALCADE':'COFFEE',s*186,0,40,'#3f6b46');g.restore()}),color:0xd8d8d8}));note.position.set(-.2,1.1,0);spot.add(note);
  // quarters: some always in the tray, and ten more that drop
  const PILE=low?22:34,DROP=10,coins=new T.InstancedMesh(new T.CylinderGeometry(.021,.021,.0045,low?12:20),new T.MeshStandardMaterial({color:0xd9dbe2,roughness:.24,metalness:.9}),PILE+DROP);coins.frustumCulled=false;spot.add(coins);
  let sd=9;const r=()=>(sd=(sd*16807)%2147483647)/2147483647,M=new T.Matrix4,q=new T.Quaternion,e=new T.Euler,v=new T.Vector3,one=new T.Vector3(1,1,1),lay=(i,x,y,z,a,b,c)=>coins.setMatrixAt(i,M.compose(v.set(x,y,z),q.setFromEuler(e.set(a,b,c)),one));
  for(let i=0;i<PILE;i++){const l=i/PILE,a=r()*7,d=(1-l)*.11+r()*.05;lay(i,Math.cos(a)*d*1.5,.598+l*.024,Z+.085+Math.sin(a)*Math.min(.05,d*.5),(r()-.5)*.7,r()*7,(r()-.5)*.7)}
  const fall=Array.from({length:DROP},(_,i)=>({t:1+i*.13+r()*.05,x:(r()-.5)*.24,z:Z+.06+r()*.07,y:.622+r()*.01,a:(r()-.5)*.8,s:9+r()*9}));
  const away=()=>{for(let i=0;i<DROP;i++)lay(PILE+i,0,-1,0,0,0,0);coins.instanceMatrix.needsUpdate=true};away();
  // the ring on the floor
  const ring=new T.Mesh(new T.RingGeometry(.25,.3,36).rotateX(-Q),new T.MeshBasicMaterial({color:new T.Color(0xffc46b).multiplyScalar(1.5)}));ring.position.set(0,.014,1.55);spot.add(ring);
  let t=-1,rung=0,clock=0;const slot=d=>{note.position.z=Z+.03-d;note.visible=d<NL-.01};slot(.1);
  const it={slug:'change',name:'Change machine',give:DONATE,acc:0xffc46b,look:new T.Vector3(AT[0],1.12,AT[1]+Z),stand:new T.Vector3(AT[0],1.62,AT[1]+1.55),box:[AT[0]-.46,AT[0]+.46,AT[1]-.3,AT[1]+.42],hit:[body,pad],pad,fl:null,get t(){return t},
    // the note goes in and the quarters come out
    play(){if(t>=0)return;t=0;rung=0;away()},
    press(){it.play();window.open(DONATE.url,'_blank','noopener');it.count()},
    count(){(function(){window.dataLayer?.push(arguments)})('event','select_content',{content_type:'donate',item_id:'change'})},
    // true while something on it moved
    update(dt){clock+=dt;const on=calm||clock%1<.62||t>=0,b=on?1.25:.72;if(cap.material.color.r!==b)cap.material.color.setScalar(b);
      if(t<0)return false;const was=t;t+=dt;btn.position.z=Z+.03-(t<.25?.016:0);if(was===0)sound('motor');
      slot(t<.15?.1:t<1?.1+(t-.15)/.85*(NL-.1):t<4.4?NL:t<5?NL-(t-4.4)/.6*(NL-.1):.1);
      fall.forEach((c,i)=>{const u=t-c.t;if(u<0)return;const d=Math.sqrt(2*(.775-c.y)/9.8),y=u<d?.775-4.9*u*u:c.y+Math.max(0,.035*Math.sin(Math.min(1,(u-d)/.13)*Math.PI)),k=Math.min(1,u/(d+.13));lay(PILE+i,c.x*k,y,Z+.03+(c.z-Z-.03)*k,k<1?c.s*u:c.a,i,k<1?c.s*u*.6:c.a*.5);if(u>=d&&rung<=i){rung=i+1;sound('coin')}});coins.instanceMatrix.needsUpdate=true;
      if(t>5.2){t=-1;slot(.1)}return true}};
  body.userData.o=pad.userData.o=it;
  function sound(what){const f=it.fl,c=f?.ctx;if(!c||!f.on||c.state!=='running')return;const n=c.currentTime,g=c.createGain();g.connect(c.destination);
    if(what==='motor'){const o=c.createOscillator(),l=c.createBiquadFilter();o.type='sawtooth';o.frequency.setValueAtTime(92,n);o.frequency.linearRampToValueAtTime(128,n+.8);l.frequency.value=520;g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime(.09,n+.08);g.gain.setValueAtTime(.09,n+.75);g.gain.linearRampToValueAtTime(0,n+.88);o.connect(l).connect(g);o.start(n);o.stop(n+.9)}
    else{const p=.92+Math.random()*.2;for(const[h,a,s]of[[3150,.07,.22],[5230,.05,.15],[7900,.025,.08]]){const o=c.createOscillator(),w=c.createGain();o.frequency.value=h*p;w.gain.setValueAtTime(a,n);w.gain.exponentialRampToValueAtTime(.0001,n+s);o.connect(w).connect(g);o.start(n);o.stop(n+s)}}}
  return it}
