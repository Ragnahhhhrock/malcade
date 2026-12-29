// Plain gray cabinets. In every cabinet the player is on the +z side, facing -z.
// Each builder returns {view:[x,y,z], look:[x,y,z], size:[w,d], stand:z}
import * as T from 'three';
import {mergeGeometries} from './lib/utils.js';
const G={body:0xb9b9b9,dark:0x5d5d5d,light:0xdedede,mid:0x929292,screen:0x2c2c2c};
class Kit{
  constructor(){this.parts=[];this.signs=[]}
  put(g,c,p,r=[0,0,0]){g=g.index?g.toNonIndexed():g;g.deleteAttribute('uv');g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(...p),new T.Quaternion().setFromEuler(new T.Euler(...r)),new T.Vector3(1,1,1)));
    const k=new T.Color(G[c]),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)k.toArray(a,i*3);g.setAttribute('color',new T.BufferAttribute(a,3));this.parts.push(g);return this}
  box(c,w,h,d,x,y,z,r){return this.put(new T.BoxGeometry(w,h,d),c,[x,y,z],r)}
  cyl(c,r1,h,x,y,z,r,r2=r1){return this.put(new T.CylinderGeometry(r2,r1,h,20),c,[x,y,z],r)}
  ball(c,r,x,y,z){return this.put(new T.SphereGeometry(r,16,10),c,[x,y,z])}
  ring(c,r,x,y,z,r3){return this.put(new T.TorusGeometry(r,r*.12,8,24),c,[x,y,z],r3)}
  side(c,pts,d,x){const g=new T.ExtrudeGeometry(new T.Shape(pts.map(p=>new T.Vector2(...p))),{depth:d,bevelEnabled:false});g.rotateY(-Math.PI/2);return this.put(g,c,[x+d/2,0,0])}
  screen(w,h,x,y,z,rx=0){this.box('dark',w+.1,h+.1,.06,x,y,z-.035,[rx,0,0]);this.signs.push({k:'screen',w,h,p:[x,y,z+.004],r:[rx,0,0]});return this}
  sign(w,h,x,y,z,r=[0,0,0]){this.signs.push({k:'name',w,h,p:[x,y,z],r});return this}
  stick(x,y,z){return this.cyl('dark',.014,.15,x,y+.07,z).ball('dark',.042,x,y+.17,z)}
  buttons(n,x,y,z,gap=.11){for(let i=0;i<n;i++)this.cyl('light',.034,.03,x+i*gap,y,z);return this}
  wheel(r,x,y,z){return this.ring('dark',r,x,y,z,[-.45,0,0]).box('dark',r*1.8,.035,.02,x,y,z,[-.45,0,0])}
  seat(x,y,z,w=.6){return this.box('mid',w,.15,.56,x,y,z).box('mid',w,.75,.14,x,y+.42,z+.32,[.14,0,0])}
}
const up=(k,bits)=>{const s=[[-.38,0],[.42,0],[.42,.86],[.5,.92],[.5,.99],[.2,1.12],[.08,1.62],[.3,1.72],[.3,1.98],[-.38,1.98]];
  k.side('body',s,.05,.4).side('body',s,.05,-.4).box('mid',.76,.86,.66,0,.45,.02).box('mid',.76,1.9,.1,0,.98,-.32).box('light',.77,.05,.36,0,1,.33,[.2,0,0]).box('dark',.76,.26,.55,0,1.85,0).screen(.62,.47,0,1.37,.128,-.23).sign(.76,.25,0,1.855,.281);
  bits(k);return{view:[0,1.58,1.0],look:[0,1.32,.1],size:[.9,1],stand:1.15}};
const stickBtn=n=>k=>k.stick(-.2,1.01,.36).buttons(n,n===1?.14:.0,1.045,.34);
function car(k,{van,tilt,hand}={}){const s=[[-1.25,.2],[1.2,.2],[1.25,.62],[.75,.7],[.5,.66],[-.15,.66],[-.35,.86],[-1.2,.74]];
  k.side('body',s,.13,.62).side('body',s,.13,-.62).box('dark',1.2,.16,2.4,0,.24,0).box('body',1.18,.5,.95,0,.56,-.8).box('body',1.18,.42,.4,0,.5,1.02);
  for(const x of[-.68,.68])for(const z of[-.78,.8])k.cyl('dark',.3,.16,x,.3,z,[0,0,Math.PI/2]);
  k.seat(0,.46,.42).wheel(.19,0,.98,-.1).box('dark',1.3,.12,.5,0,.9,-.85).box('dark',1.42,.98,.28,0,1.5,-.98).screen(1.22,.78,0,1.5,-.8).box('light',1.42,.3,.3,0,2.16,-.96).sign(1.4,.29,0,2.16,-.805);
  for(const x of[-.1,.12])k.box('light',.09,.13,.03,x,.42,-.24,[-.6,0,0]);
  if(!tilt)k.cyl('dark',.016,hand?.42:.24,.42,hand?.84:.76,.2).ball('light',.045,.42,hand?1.06:.9,.2);
  if(tilt)k.box('mid',1.7,.1,1.9,0,.05,0);
  return{view:[0,1.32,.5],look:[0,1.42,-.9],size:[1.55,2.7],stand:1.9}}
function plane(k,{yoke,rocket,airliner}={}){
  const nose=new T.SphereGeometry(.6,18,12);nose.scale(1,.7,rocket?2:1.5);k.put(nose,'body',[0,.62,-.95]);
  k.box('body',1.16,.3,1.8,0,.5,.2).box('body',.08,.42,1.7,.6,.78,.2).box('body',.08,.42,1.7,-.6,.78,.2).box('body',1.2,.5,.1,0,.7,1.08).cyl('dark',.3,.36,0,.18,.1).box('dark',1.2,.06,1.3,0,.05,.1);
  const w=rocket?.5:.95;for(const s of[-1,1]){k.box('light',w,.07,.62,s*(.55+w/2),.62,.15,[0,s*-.22,0]).box('light',.5,.05,.28,s*.38,.86,1.22);if(airliner)k.cyl('mid',.13,.4,s*1.05,.5,.1,[Math.PI/2,0,0])}
  for(const x of yoke||rocket?[0]:[-.52,.52])k.side('light',[[.75,.8],[1.3,.8],[1.36,1.65],[1.1,1.65]],.07,x);
  k.box('mid',.56,.14,.5,0,.72,.48).box('mid',.56,.72,.13,0,1.08,.76,[.14,0,0]);
  if(yoke)k.cyl('dark',.02,.2,0,.9,.06).box('dark',.34,.04,.04,0,1.0,.06).box('dark',.04,.15,.04,-.16,1.05,.06).box('dark',.04,.15,.04,.16,1.05,.06);else k.stick(0,.8,.12);
  for(const x of yoke?[-.5,-.42]:[-.46])k.box('dark',.04,.2,.05,x,1.02,.16,[.4,0,0]);
  k.box('dark',1.12,.8,.2,0,1.42,-.5).screen(.98,.66,0,1.42,-.37).box('light',1.12,.24,.24,0,1.94,-.48).sign(1.1,.23,0,1.94,-.355);
  return{view:[0,1.45,.62],look:[0,1.38,-.5],size:[2.7,3],stand:2.05}}
const whack=tree=>k=>{k.box('body',1.0,.75,.8,0,.38,0).box('light',1.04,.06,.84,0,.78,0);for(let i=0;i<6;i++)k.cyl('dark',.11,.03,-.3+i%3*.3,.82,-.15+(i/3|0)*.32).ball(i%2?'mid':'light',.09,-.3+i%3*.3,.86,-.15+(i/3|0)*.32);
  k.cyl('dark',.02,.4,.62,.75,.2).cyl('mid',.08,.18,.62,.97,.2,[Math.PI/2,0,0]).box('mid',1.0,1.0,.12,0,1.3,-.42).screen(.7,.5,0,1.32,-.33);
  if(tree)k.cyl('light',.6,.6,0,2.2,-.42,[0,0,0],.3).cyl('light',.42,.5,0,2.65,-.42,[0,0,0],.02).sign(.8,.22,0,2.05,.16,[-.2,0,0]);else k.box('light',1.0,.28,.2,0,1.94,-.42).sign(.98,.26,0,1.94,-.315);
  return{view:[0,1.65,.95],look:[0,1.2,-.3],size:[1.15,1.1],stand:1.2}};
const table=(k,r)=>{k.cyl('body',.5,.06,0,.74,0).cyl('dark',.1,.72,0,.36,0).cyl('dark',.36,.04,0,.02,0);k.signs.push({k:'screen',w:.6,h:.45,p:[0,.776,0],r:[-Math.PI/2,0,0]});return k};
const stool=(k,x,z)=>k.cyl('mid',.19,.06,x,.5,z).cyl('dark',.04,.48,x,.24,z).cyl('dark',.17,.03,x,.015,z);
const post=(k,h,z=-.6)=>k.box('dark',.06,h,.06,0,h/2,z).box('light',.9,.26,.06,0,h,z).sign(.88,.25,0,h,z+.034);
const desk=(k,wide)=>{k.box('light',wide,.05,.75,0,.74,0);for(const x of[-wide/2+.05,wide/2-.05])k.box('mid',.05,.72,.7,x,.36,0);k.box('body',.48,.42,.42,0,1.02,-.12).screen(.38,.29,0,1.03,.13).box('body',.46,.03,.17,0,.78,.24).box('body',.07,.04,.11,.34,.785,.24).box('body',.2,.44,.45,-.48,.99,-.1);return k};
const chair=(k,z)=>k.box('mid',.48,.07,.46,0,.47,z).box('mid',.46,.5,.06,0,.84,z+.24).cyl('dark',.04,.44,0,.23,z).cyl('dark',.26,.04,0,.03,z);
const B={
 bellhop:k=>up(k,stickBtn(1)),moonpaw:k=>up(k,stickBtn(1)),sketchbound:k=>up(k,stickBtn(1)),
 tinselpatrol:k=>{const v=up(k,stickBtn(1));k.box('mid',.8,1.1,.4,.95,.55,-.15).box('dark',.45,.55,.05,.95,.35,.06).box('light',.95,.08,.5,.95,1.14,-.13);return{...v,size:[2.7,1]}},
 bubblebauble:k=>up(k,k=>k.cyl('light',.1,.05,-.18,1.04,.35).cyl('dark',.045,.26,0,1.13,.3,[-.7,0,0]).buttons(1,.22,1.045,.34)),
 typerush:k=>up(k,k=>k.buttons(4,-.225,1.045,.34,.15)),
 shaperush:k=>up(k,k=>k.box('dark',.44,.02,.26,0,1.035,.35,[.2,0,0]).cyl('light',.01,.17,.29,1.06,.35,[1.4,0,0])),
 striketris:k=>up(k,k=>k.cyl('dark',.05,.1,0,1.07,.36).box('dark',.07,.09,.42,0,1.17,.34,[.1,0,0]).box('dark',.06,.17,.07,0,1.08,.48)),
 outbackrun:k=>car(k),handbrakehero:k=>car(k,{hand:1}),tiltrally:k=>car(k,{tilt:1}),
 revenueraisers:k=>{for(const x of[-.72,.72])k.box('body',.08,1.9,2.4,x,1.2,0);k.box('body',1.5,.1,2.4,0,2.15,0).box('body',1.5,1.9,.1,0,1.2,-1.15).box('dark',1.4,.15,2.3,0,.3,0);for(const x of[-.72,.72])for(const z of[-.75,.75])k.cyl('dark',.3,.2,x,.3,z,[0,0,Math.PI/2]);
  k.box('mid',1.3,.7,.4,0,.72,-.85).stick(-.25,1.07,-.72).buttons(1,.2,1.08,-.72).screen(1.1,.7,0,1.55,-.98).cyl('dark',.13,.3,.4,2.35,.7,[Math.PI/2,0,0]).box('light',1.5,.32,.08,0,2.38,1.16).sign(1.46,.3,0,2.38,1.205);return{view:[0,1.55,.35],look:[0,1.45,-1],size:[1.7,2.5],stand:1.85}},
 kestrelstrike:k=>plane(k,{rocket:0}),hornetbay:k=>plane(k),ranairwing:k=>plane(k),flykaitak:k=>plane(k,{yoke:1,airliner:1}),projectx15:k=>plane(k,{rocket:1}),
 jingleflip:k=>{k.box('body',.72,.34,1.35,0,.86,0,[.11,0,0]).box('body',.76,.72,.22,0,1.5,-.6);for(const[x,z]of[[-.2,-.3],[.16,-.36],[0,-.12]])k.cyl('light',.07,.09,x,1.07-z*.11,z);for(const s of[-1,1])k.box('light',.17,.04,.04,s*.1,1.0,.5,[0,s*.4,0]);for(const x of[-.3,.3])k.box('dark',.05,.7,.05,x,.35,.6).box('dark',.05,.86,.05,x,.43,-.58);
  k.signs.push({k:'screen',w:.6,h:1.15,p:[0,1.037,.02],r:[-Math.PI/2+.11,0,0]});k.sign(.7,.24,0,1.7,-.485);return{view:[0,1.75,.95],look:[0,.95,-.15],size:[.9,1.6],stand:1.35}},
 baublesmash:whack(1),pumpkinsmash:whack(0),
 santaputt:k=>{k.box('body',2,.12,3.6,0,.06,0).box('light',1.7,.04,3.3,0,.12,0).cyl('dark',.09,.05,0,.125,-1.0).cyl('dark',.012,.9,0,.58,-1.0).box('light',.3,.18,.01,.15,.93,-1).cyl('dark',.012,.95,.75,.55,1.2,[0,0,.12]).ball('light',.04,0,.18,1.1).box('mid',1.7,1.6,.14,0,1.2,-1.72).screen(1.3,.8,0,1.3,-1.62).box('light',1.7,.3,.2,0,2.12,-1.72).sign(1.6,.28,0,2.12,-1.615);return{view:[0,1.6,.4],look:[0,1.25,-1.6],size:[2.1,3.8],stand:2.4}},
 doodleduel:k=>{table(k);stool(k,0,.85);stool(k,.85,0);post(k,1.75,-.45);return{view:[0,1.38,.62],look:[0,.76,.05],size:[1,1.1],stand:1.35}},
 findbarry:k=>{table(k);k.ball('light',.05,.36,.79,.2).ring('dark',.09,-.35,.79,.2,[Math.PI/2,0,0]);post(k,1.75,-.45);stool(k,0,.85);return{view:[0,1.38,.62],look:[0,.76,.05],size:[1,1.1],stand:1.35}},
 shaperecall:k=>{k.box('light',.75,.05,.55,0,.74,0,[.12,0,0]).box('mid',.7,.1,.5,0,.66,0);for(const x of[-.32,.32])for(const z of[-.2,.2])k.box('dark',.04,.66,.04,x,.33,z);k.signs.push({k:'screen',w:.55,h:.4,p:[0,.772,0],r:[-Math.PI/2+.12,0,0]});post(k,1.75,-.45);chair(k,.75);return{view:[0,1.32,.55],look:[0,.76,.02],size:[.9,1.1],stand:1.4}},
 breakdancehero:k=>{k.box('body',2.2,.16,2.2,0,.08,.3);for(const[x,z]of[[0,-.15],[0,.75],[-.45,.3],[.45,.3]])k.box('light',.4,.03,.4,x,.175,z);k.box('mid',1.7,2.1,.4,0,1.05,-1.0).screen(1.25,.85,0,1.4,-.76).box('light',1.7,.32,.42,0,2.26,-1).sign(1.6,.3,0,2.26,-.785);for(const x of[-1.0,1.0])k.box('dark',.32,1.5,.34,x,.75,-.98);return{view:[0,1.75,.65],look:[0,1.4,-.8],size:[2.4,2.7],stand:1.95}},
 tablahero:k=>{k.box('mid',1.0,1.9,.4,0,.95,-.45).screen(.75,.55,0,1.42,-.21).box('light',1.0,.28,.42,0,2.04,-.45).sign(.96,.26,0,2.04,-.235).cyl('body',.2,.3,0,.75,.25,[0,0,0],.27).cyl('body',.2,.3,0,.45,.25,[0,0,0],.11).cyl('light',.26,.03,0,.91,.25).cyl('dark',.25,.3,0,.15,.25);return{view:[0,1.6,.75],look:[0,1.3,-.3],size:[1.1,1.3],stand:1.2}},
 kickflipcity:k=>{k.box('body',1.5,.12,1.4,0,.06,.25).box('light',1.05,.05,.28,0,.28,.3);for(const x of[-.35,.35])k.cyl('dark',.05,.24,x,.2,.3,[Math.PI/2,0,0]);for(const x of[-.72,.72])k.cyl('dark',.025,1.0,x,.6,.85).cyl('dark',.025,1.0,x,.6,-.1).cyl('dark',.025,.95,x,1.1,.375,[Math.PI/2,0,0]);k.box('mid',1.5,1.95,.35,0,.98,-.7).screen(1.15,.75,0,1.42,-.48).box('light',1.5,.3,.36,0,2.1,-.7).sign(1.4,.28,0,2.1,-.515);return{view:[0,1.75,.45],look:[0,1.4,-.5],size:[1.6,1.9],stand:1.55}},
 sausagesizzlehero:k=>{k.box('body',1.5,.35,.7,0,.75,0).box('dark',1.4,.04,.6,0,.94,0);for(let i=0;i<6;i++)k.cyl('light',.035,.36,-.5+i*.2,.98,.02,[Math.PI/2,0,0]);for(const x of[-.65,.65])k.box('dark',.05,.6,.05,x,.3,.25).cyl('dark',.13,.06,x,.13,-.25,[0,0,Math.PI/2]);k.box('mid',.4,.04,.6,.95,.9,0).box('dark',.03,.03,.4,.9,.94,0).box('mid',1.5,.85,.1,0,1.5,-.4).screen(1,.62,0,1.5,-.32).box('light',1.5,.28,.2,0,2.05,-.4).sign(1.4,.26,0,2.05,-.295);return{view:[0,1.65,.85],look:[0,1.3,-.3],size:[2.1,1.1],stand:1.2}},
 sugarbrickroad:k=>{for(const x of[-.72,.72])k.box('body',.08,2.1,1.6,x,1.05,0);k.box('body',1.5,.08,1.6,0,2.1,0).box('mid',1.4,2.1,.4,0,1.05,-.6).screen(.9,.65,0,1.35,-.36).cyl('dark',.04,.05,0,1.78,-.38,[Math.PI/2,0,0]).box('mid',.8,.45,.35,0,.23,.45).ring('light',.42,0,2.5,.82,[0,0,0]).box('light',1.5,.3,.08,0,2.26,.8).sign(1.4,.28,0,2.26,.845);return{view:[0,1.45,.45],look:[0,1.35,-.4],size:[1.6,1.7],stand:1.45}},
 stuckinline:k=>{k.box('body',.62,1.5,.45,0,.75,-.4).screen(.45,.36,0,1.22,-.155).buttons(1,0,.92,-.17).box('light',.7,.26,.3,0,1.68,-.4).sign(.68,.25,0,1.68,-.245);for(const x of[-.55,.55]){for(const z of[.1,1.1,2.1])k.cyl('dark',.025,.95,x,.48,z).cyl('dark',.14,.03,x,.015,z);k.box('light',.03,.05,2,x,.88,1.1)}return{view:[0,1.5,.55],look:[0,1.2,-.2],size:[.8,.6],stand:.95}},
 lanparty1998:k=>{desk(k,1.6);chair(k,.7);k.box('light',.9,.24,.06,0,1.45,-.3).sign(.88,.23,0,1.45,-.265).box('dark',.05,.6,.05,0,1.1,-.34);return{view:[0,1.22,.62],look:[0,1.03,0],size:[1.7,.9],stand:1.35}},
 updaterequired:k=>{desk(k,1.4);chair(k,.7);for(const x of[-.95,.95])k.box('mid',.06,1.5,1.5,x,.75,.1);k.box('mid',1.95,1.5,.06,0,.75,-.62).box('light',1.2,.26,.06,0,1.64,-.62).sign(1.18,.25,0,1.64,-.585);return{view:[0,1.22,.62],look:[0,1.03,0],size:[2,1.5],stand:1.55}},
 crossfaderhero:k=>{k.box('body',2,.95,.75,0,.48,0).box('dark',1.9,.06,.7,0,.98,0);for(const x of[-.6,.6])k.cyl('light',.26,.04,x,1.03,.03).box('mid',.03,.03,.3,x+.28,1.06,.05);k.box('mid',.36,.05,.55,0,1.03,.03).screen(1.1,.6,0,1.55,-.35).cyl('dark',.03,.6,-.4,1.2,-.4).cyl('dark',.03,.6,.4,1.2,-.4).box('light',1.4,.28,.08,0,2.05,-.4).sign(1.38,.26,0,2.05,-.355);for(const x of[-1.25,1.25])k.box('dark',.42,1.4,.45,x,.7,-.15);return{view:[0,1.65,.85],look:[0,1.35,-.3],size:[3,1],stand:1.15}}
};
export const GAMES=[ // slug, name, area, x, z, turn
['bellhop','Bellhop','m',-14.2,-9.2,0],['moonpaw','Moonpaw','m',-13,-9.2,0],['sketchbound','Sketchbound','m',-11.8,-9.2,0],
['typerush','Type Rush','m',-9.6,-9.2,0],['shaperush','Shape Rush','m',-8.2,-9.2,0],
['bubblebauble','Bubble Bauble','m',-5.6,-9.2,0],['tinselpatrol','Tinsel Patrol','m',-3.5,-9.2,0],
['stuckinline','Stuck in Line','m',-.4,-9.2,0],['sugarbrickroad','Sugar Brick Road','m',2.1,-8.9,0],
['outbackrun','Outback Run','m',-14.2,-5.2,1.5708],['handbrakehero','Handbrake Hero','m',-14.2,-2.4,1.5708],['tiltrally','Tilt Rally','m',-14.2,.4,1.5708],['revenueraisers','Revenue Raisers','m',-14.2,3.3,1.5708],['kestrelstrike','Kestrel Strike','m',-13.8,7.2,1.5708],
['jingleflip','Jingle Flip','m',-7.6,-3.4,0],['baublesmash','Bauble Smash','m',-5.4,-3.4,0],['pumpkinsmash','Pumpkin Smash','m',-3.2,-3.4,0],['santaputt','Santa Putt','m',.6,-3.2,0],
['doodleduel','Doodle Duel','m',-7.6,2.6,0],['findbarry','Find Barry','m',-5.1,2.6,0],['shaperecall','Shape Recall','m',-2.6,2.6,0],
['breakdancehero','Breakdance Hero','m',6.2,-7.9,0],['tablahero','Tabla Hero','m',7.2,-3.9,-1.5708],['kickflipcity','Kickflip City','m',2.0,3.4,0],['sausagesizzlehero','Sausage Sizzle Hero','m',7.3,4.6,-1.5708],
['hornetbay','Hornet Bay','d',10.6,-7.6,0],['ranairwing','Ran Air Wing','d',14.4,-7.6,0],['projectx15','Project X-15','d',18,-7.4,0],['flykaitak','Fly Kai Tak','d',18,-1.4,-1.5708],
['striketris','StrikeTris','d',19.4,2.6,-1.5708],['crossfaderhero','Crossfader Hero','d',18.9,6.4,-1.5708],
['lanparty1998',"LAN Party '98",'d',10.8,9.2,3.1416],['updaterequired','Update Required','d',14.4,9.1,3.1416]];
export function build(slug){const k=new Kit(),v=B[slug](k);return{geo:mergeGeometries(k.parts),signs:k.signs,...v}}
