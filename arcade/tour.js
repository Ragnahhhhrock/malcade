// The moving views behind the home screen: a new one every 10 seconds, by turns a flight through the room and slow orbits of
// two machines. The card says what is in view, and choosing it goes straight to that machine.
import {HORNET,RAN,KAITAK,DECKS,GAMES,isNew} from './games.js';import * as T from 'three';
import {OWN,SITE} from './own.js';
export const LONG=10;
const CUT=.5,LENS=56;
// What the game is, and what you work it with
export const ABOUT={
bellhop:['Climb five floating cubes, time your jumps and ring the Sky Bells.','One big Jump button'],
moonpaw:['Guide a black cat over moonlit rooftops to rescue her five kittens.','One big Jump button'],
sketchbound:['Help a paper rabbit escape an unfinished sketchbook.','One big Jump button'],
typerush:['Name the font before the clock beats you, over ten rounds.','Four answer buttons'],
bubblebauble:['Aim, fire and match Christmas baubles.','Aimer and Fire button'],
tinselpatrol:['Shoo the cats away before they tear down your Christmas tree.','Swipe on the screen'],
stuckinline:['One global queue, moving slowly. Nobody knows what is at the front.','One stick'],
sugarbrickroad:['Eat the sugar bricks before they fall off the conveyor.','Stick and Chomp button, or your own face by camera'],
outbackrun:['Race across the Nullarbor, from Perth to the east coast.','Wheel, gas and brake in a moving car'],
handbrakehero:['1990s rally on one endless road, against the clock.','Wheel, gas and handbrake in a moving car'],
kestrelstrike:['Fly, shoot and bomb to clear the board.','Eight-way stick, Gun and Bomb'],
jingleflip:['Christmas pinball across three tables, with multiball.','Two flippers and a plunger'],
baublesmash:['Smash the baubles hanging on the Christmas tree.','A hammer, and real baubles to hit'],
pumpkinsmash:['Smash the pumpkins before they hide. Leave the black cats alone.','A hammer, and real pumpkins to hit'],
santaputt:['Christmas mini golf at the North Pole, over 12 holes.','A putter: pull back, aim, let go'],
findbarry:['Spot Barry in the crowd before time runs out.','Trackball, zoom buttons and Select'],
freohunt:['Find five Fremantle landmarks and locals in a 3D port before the clock runs out.','A life-size tower viewer with the screen in its lenses: swing it, zoom it, and use a button to tag what you find'],
breakdancehero:['Hit the arrows to 80s electro and land windmills and headspins.','Four arrows'],
sausagesizzlehero:['Grab the tongs, flip snags and feed the Saturday rush.','A pair of tongs'],
shaperush:['Draw each falling shape before it lands.','Tablet and stylus'],
shaperecall:['Memorise a card of shapes, then draw it from memory.','Tablet and stylus'],
doodleduel:['It doodles and you guess, then you draw and it guesses.','Tablet and stylus'],
tiltrally:['Slide a toy rally car through hairpins, gravel and ice.','Steering wheel and brake'],
kickflipcity:['Cruise the beachside walk, pools, bowls and a half pipe.','A skateboard to lean on, Jump and Kick'],
tablahero:['Play Arabic rhythms in time: Doum, Tek and Ka.','A tabla drum to hit'],
hornetbay:HORNET==='arcade'?['Launch, lock on and shoot your way through five stages over San Francisco Bay.','Stick, gun, missiles and an afterburner throttle in a moving cockpit']:['Catapult launches, dogfights and night traps over San Francisco Bay.','Stick, throttle and rudder in a moving cockpit'],
ranairwing:RAN==='arcade'?['Take off from HMAS Melbourne, fly 13 short missions and land back on the carrier.','Stick, two buttons and a throttle in a moving cockpit']:['Fly classic aircraft from HMAS Melbourne in 1980.','Stick, throttle and rudder in a moving cockpit'],
projectx15:['Drop from a B-52, light the rocket and climb to the edge of space.','Stick, throttle and three buttons in a moving cockpit'],
flykaitak:KAITAK==='arcade'?['Thread the rings over Kowloon, turn at the checkerboard and land on Runway 13.','Yoke and throttle in a moving cockpit']:['Fly the 1998 checkerboard approach into Hong Kong Kai Tak.','Yoke, throttle, gear and flaps in a moving cockpit'],
striketris:['Team shooter where giant falling blocks rebuild the map.','A gun you slide to walk and turn to aim'],
crossfaderhero:DECKS==='arcade'?['Tap, scratch and crossfade to keep a festival crowd dancing.','Two records and a crossfader']:['Mix your own MP3s on two decks and headline a festival.','Two decks and a crossfader'],
lanparty1998:['A 1998 basement LAN party with DOOM, Quake and more.','Keyboard and mouse']};
// Flights: where the camera goes and what it looks at, both as [x, height, z]
export const FLIGHTS=[
{name:'Malcade',line:`${GAMES.length} working machines, each with its own game.`,at:[[-1.4,1.7,6.6],[-1.5,1.75,3.6],[-1.9,1.85,.2],[-2.1,1.95,-1.9],[-2.2,2.05,-3.6]],to:[[-1.4,2.2,-9],[-1.4,2.3,-10],[-1.5,2.4,-10],[-1.4,2.6,-10],[-1.2,2.7,-10]]},
{name:'The back wall',line:'Eight mobile first machines, side by side.',at:[[-13.8,1.8,-6.3],[-9.5,1.75,-6.2],[-5,1.7,-6.1],[-.6,1.75,-6],[2.6,1.8,-6]],to:[[-10.8,1.4,-9.2],[-6.4,1.4,-9.2],[-1.8,1.4,-9.2],[2.4,1.5,-9.2],[5.6,1.5,-8.6]]},
{name:'The flight line',line:'Desktop only machines, through the opening.',at:[[3.6,1.9,-1.4],[6.6,1.8,-1.2],[9.6,1.8,-1.1],[12.2,1.9,-1.6],[14.2,2,-2.4]],to:[[10,1.7,-1.4],[13,1.7,-2],[15.5,1.6,-3.4],[15.4,1.5,-6.4],[16.6,1.5,-7.6]]},
{name:'The car park',line:'Moving car cabinets with wheels and pedals.',at:[[-6,2.5,.4],[-8.5,2.2,.3],[-10.4,1.95,-.4],[-11,1.8,-2.6],[-10.9,1.8,-5.6]],to:[[-14.4,1.2,.6],[-14.4,1.1,-.6],[-14.4,1.1,-1.8],[-14.4,1.1,-4],[-14.4,1.2,-5.4]]},
{name:'Over the main hall',line:`${GAMES.filter(g=>g.area==='m').length} games that play on phones and computers.`,at:[[6.6,3.75,6.8],[2,3.8,5.2],[-3.4,3.8,3.6],[-8.6,3.8,3],[-12.4,3.7,4.6]],to:[[-1,1,-1.6],[-3,1,-3],[-6.6,1,-4.4],[-11,1,-4.6],[-14.6,1,-3]]}];
// A copy has its own name and its own mix of machines, so it only names the views
if(OWN)FLIGHTS.forEach((f,i)=>{if(!i)f.name=SITE.name;f.line=''});
const line=p=>new T.CatmullRomCurve3(p.map(v=>new T.Vector3(...v)));
export const paths=FLIGHTS.map(f=>[line(f.at),line(f.to)]);
// How far round a machine the camera can go: the widest stretch in front of it that is clear of walls and other machines, with nothing in the way
export function orbit(o,free,solid){const cx=(o.box[0]+o.box[1])/2,cz=(o.box[2]+o.box[3])/2,big=Math.hypot(o.box[1]-o.box[0],o.box[3]-o.box[2]);let best=null;
  const others=solid.filter(b=>b!==o.box&&!(b[0]<=cx&&b[1]>=cx&&b[2]<=cz&&b[3]>=cz)),clear=(x,z)=>{if(!free(x,z))return false;for(let i=1;i<14;i++){const u=i/14*.8,a=x+(cx-x)*u,c=z+(cz-z)*u;if(others.some(b=>a>b[0]&&a<b[1]&&c>b[2]&&c<b[3]))return false}return true};
  for(const r of[1.9+big*.55,1.6+big*.55,2.2+big*.55,1.4+big*.5]){const go=s=>{let a=0;while(a<1.75&&clear(cx+Math.sin(o.turn+s*(a+.04))*r,cz+Math.cos(o.turn+s*(a+.04))*r))a+=.04;return a};if(!clear(cx+Math.sin(o.turn)*r,cz+Math.cos(o.turn)*r))continue;const a=go(-1),b=go(1);if(!best||a+b>best.a+best.b+.5)best={r,a,b,cx,cz}}
  return best||{r:1.4+big*.5,a:.1,b:.1,cx,cz}}
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
export function tour({items,by,C,free,solid,calm,slow,wake}){
  const $=i=>document.getElementById(i),card=$('spot'),link=$('sp'),veil=$('veil'),stop=$('hold');let shot=null,n=0,t=0,last=0,seen=0,on=false,held=false,air=[],deck=[],first0=true;/* new games lead the first time round */const p=new T.Vector3,q=new T.Vector3;
  // The machine sits in the part of the window that the words and the menu leave free
  const lens=()=>{const W=innerWidth,H=innerHeight,wide=W>820,cx=wide?(W-$('list').offsetWidth)/2:W/2,cy=wide?H*.45:Math.min(H*.24,190);C.fov=wide?LENS:64;C.aspect=W/H;C.setViewOffset(W,H,W/2-cx,H/2-cy,W,H);C.updateProjectionMatrix()};
  function next(first){t=0;const fly=n%3===0;if(fly){if(!air.length)air=first?[0,...mix([1,2,3,4])]:mix(FLIGHTS.map((_,i)=>i));shot={fly:air.shift()}}else{if(!deck.length){const m=mix(items.filter(o=>o.area==='m')),d=mix(items.filter(o=>o.area==='d'));while(m.length||d.length){deck.push(...m.splice(0,3));if(d.length)deck.push(d.shift())}if(first0){first0=false;deck.sort((a,b)=>isNew(b.slug)-isNew(a.slug))}}const o=deck.shift();shot={o,k:orbit(o,free,solid),way:Math.random()<.5?1:-1}}n++;
    const o=shot.o,f=o?null:FLIGHTS[shot.fly];card.className=o?o.area:'fly';$('st').textContent=o?o.name:f.name;$('sl').textContent=o?o.own?o.about:ABOUT[o.slug][0]:f.line;$('sw').hidden=!o||!isNew(o.slug);$('sc').textContent=o&&!o.own?ABOUT[o.slug][1]:'';$('sa').textContent=o?(o.area==='m'?'Mobile first':'Desktop only'):'';
    const i=$('si');i.hidden=!o;if(o){i.src=`/thumb/${o.slug}.webp`;link.href='/'+o.slug;link.dataset.g=o.slug}else{link.removeAttribute('href');delete link.dataset.g}pose()}
  function pose(){const u=calm?.5:Math.min(1,t/LONG);if(shot.o){const{k,o,way}=shot,s=way>0?u:1-u,span=Math.min(1,1.35/(k.a+k.b)),a=o.turn+(-k.a+(k.a+k.b)*s)*span,y=o.look.y;p.set(k.cx+Math.sin(a)*k.r,1.95-.35*u,k.cz+Math.cos(a)*k.r);q.set(k.cx,Math.min(1.5,Math.max(1.05,y)),k.cz)}
    else{const[a,b]=paths[shot.fly],e=.03+.94*(u*.86+.14*u*u*(3-2*u));a.getPoint(e,p);b.getPoint(e,q)}
    C.position.copy(p);const dx=q.x-p.x,dy=q.y-p.y,dz=q.z-p.z;C.rotation.set(Math.atan2(dy,Math.hypot(dx,dz)),Math.atan2(-dx,-dz),0);wake()}
  stop.onclick=()=>{held=!held;stop.textContent=held?'Play the tour':'Pause the tour'};
  return{get on(){return on},get shot(){return shot},lens,show(o){n=1;deck.unshift(o);next()},fly(i){n=0;air.unshift(i);next()},seek(s){t=s;pose()},get held(){return held},set held(v){held=v},
    start(){on=true;card.hidden=false;last=performance.now();lens();next(true)},
    // cut: the way in is through the door, so the picture blinks. Otherwise the camera carries on from here
    end(cut){if(!on)return;on=false;C.clearViewOffset();veil.classList.remove('on');if(cut){veil.classList.add('now');requestAnimationFrame(()=>requestAnimationFrame(()=>veil.classList.remove('now')))}},
    step(){const now=performance.now(),dt=Math.min(.5,(now-last)/1000);last=now;if(held||document.hidden)return;t+=dt;const out=t>LONG-CUT;veil.classList.toggle('on',out);card.classList.toggle('out',out);if(t>=LONG)next();else if(!calm&&now-seen>(slow?30:0)){seen=now;pose()}}}}
