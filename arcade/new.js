// The "New game" sign: a lit board hung from the ceiling over each machine that is new. Which ones are new, and for how long, is in games.js (ADDED, NEW_DAYS).
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {Kit,glow} from './cabinets.js';
import {H} from './room.js';
const W=1.05,TALL=.34;let pic=null;
const face=()=>{if(pic)return pic;const c=document.createElement('canvas');c.width=768;c.height=232;const g=c.getContext('2d');g.fillStyle='#ffd426';g.fillRect(0,0,768,232);g.fillStyle='#1c0b2e';g.font='600 128px Rubik';g.textAlign='center';g.textBaseline='middle';g.fillText('New game',384,122,690);pic=new T.CanvasTexture(c);pic.colorSpace=T.SRGBColorSpace;pic.anisotropy=8;return pic};
// o: the machine, top: how high its cabinet reaches. A very tall one has its sign hung in front of it instead
export function newSign({S,o,top,low,solidMat,lamp}){
  const clear=top+.06+TALL/2<H-.25,y=clear?Math.max(3.42,top+.08+TALL/2):3.5,cx=(o.box[0]+o.box[1])/2,cz=(o.box[2]+o.box[3])/2,out=clear?0:Math.max(o.box[1]-o.box[0],o.box[3]-o.box[2])/2;
  const k=new Kit({slug:'new',body:0x1c0b2e,acc:0xffd426},low,0),g=new T.Group;g.position.set(cx+Math.sin(o.turn)*out,y,cz+Math.cos(o.turn)*out);g.rotation.y=o.turn;S.add(g);
  k.box('trim',W+.1,TALL+.1,.09,0,0,0);for(const s of[-1,1])k.cyl('metal',.008,H-y-TALL/2,s*W*.4,(H-y+TALL/2)/2+.02,0);
  const n=low?12:18,m=low?4:6,at=[];for(let i=0;i<n;i++)at.push([-W/2-.024+(W+.048)*i/n,TALL/2+.024]);for(let i=0;i<m;i++)at.push([W/2+.024,TALL/2+.024-(TALL+.048)*i/m]);for(let i=0;i<n;i++)at.push([W/2+.024-(W+.048)*i/n,-TALL/2-.024]);for(let i=0;i<m;i++)at.push([-W/2-.024,-TALL/2-.024+(TALL+.048)*i/m]);
  // the bulbs chase, like the ones on the marquees
  at.forEach(([x,b],i)=>{for(const z of[-.05,.05]){k.ball(glow(i%2?0xff4fa0:0xffffff,1.9),.015,x,b,z);k.lit.at(-1).attributes.bl.array.fill(10+i%3)}});
  g.add(new T.Mesh(mergeGeometries(k.solid),solidMat),new T.Mesh(mergeGeometries(k.lit),lamp));
  for(const s of[1,-1]){const p=new T.Mesh(new T.PlaneGeometry(W,TALL),new T.MeshBasicMaterial({map:face(),color:new T.Color(1.15,1.15,1.15)}));p.position.z=s*.047;p.rotation.y=s>0?0:Math.PI;g.add(p)}
  return g}
