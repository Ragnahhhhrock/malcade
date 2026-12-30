// The missions of ranairwing.com, cut down to a minute each. In order: what it is called, which aircraft, how it starts, what it asks, and whether you land after it.
// start: 'cat' off the catapult, 'air' already flying, 'app' lined up behind the ship. arm: what the yellow button lets go. fuel: seconds. sea: how much the deck moves.
import {rnd} from './kit.js';
const DAY={top:0x1c78cf,low:0xcfeaf0,sun:0xfff3cf,sunAt:[.5,.45,-1],gA:0x0b5a7a,gB:0x2b93a3,night:0,haze:5200},NOON={...DAY,top:0x2a6fc4,low:0xdcebee,gA:0x0a4a72,gB:0x2478a0,sunAt:[-.4,.8,-.6]},
  LATE={...DAY,top:0x3f69b4,low:0xf4d9b2,sun:0xffd08a,sunAt:[-.7,.24,-.8],gA:0x1a4a6a,gB:0x6d8f98},DUSK={top:0x3b3a86,low:0xff9c62,sun:0xffc063,sunAt:[-.3,.1,-1],gA:0x2c2f5c,gB:0xa8636a,night:.1,haze:4600},
  GULF={top:0x6f9cc0,low:0xe9dcc0,sun:0xfff0c8,sunAt:[.3,.6,-.5],gA:0x3c7f86,gB:0x8fb3a6,night:0,haze:1900},OCEAN={...NOON,top:0x1b57b8,gA:0x062f66,gB:0x14609a},GALE={top:0x3a4654,low:0x7d8a94,sun:0x9aa6b0,sunAt:[.2,.8,-.4],gA:0x1f333e,gB:0x54707c,night:.3,haze:2100,rain:1};
export const MISSIONS=[
{name:'FIRST FLIGHT',line:'Take off, fly the rings, land on the carrier',hint:'Push the throttle all the way up to launch',ac:'a4',start:'cat',land:1,fuel:110,sea:.25,easy:1,sky:DAY,
  setup:g=>g.rings([[-7,75,-800],[-190,150,-1500],[-720,220,-2000],[-1300,250,-1650],[-1500,250,-750],[-1500,230,250],[-1350,200,1250],[-700,170,2050]]),
  tick:g=>g.passed>=g.gates.length,goal:g=>`RINGS ${g.got} OF ${g.gates.length}`},
{name:'GUNNERY',line:'Shoot the towed sleeve, not the aircraft towing it',hint:'Red button: gun',ac:'a4',start:'air',fuel:60,sea:.25,sky:NOON,
  setup(g){for(const[i,R]of[1500,1100].entries()){const t=g.target('sleeve',{tag:'SLEEVE',air:1,r:16,hp:40,gunOnly:1,wait:i});g.orbit(t,-R,-2600,R,240+i*60,140,0)}g.from(-60,250,-1500)},
  tick:g=>g.left()===0,goal:g=>`HITS ${g.hits} OF 80`},
{name:'ROCKET ATTACK',line:'Three barges. Dive, and put the ring on them',hint:'Hold the yellow button: rockets',ac:'a4',start:'air',arm:'rkt',fuel:75,sea:.3,sky:DAY,
  setup(g){for(const[i,[x,z]]of[[60,-2700],[-420,-4300],[260,-6100]].entries())g.target('raft',{tag:'BARGE',x,z,r:24,s:1.7,hp:3,wait:i});g.from(0,320,-900)},tick:g=>g.left()===0,goal:g=>`BARGES ${3-g.left()} OF 3`},
{name:'BOMBING',line:'The ring shows where the bomb will fall',hint:'Yellow button: bomb',ac:'a4',start:'air',arm:'bomb',fuel:75,sea:.3,sky:LATE,
  setup(g){for(const[i,[x,z]]of[[-80,-2700],[380,-4300],[-200,-6100]].entries())g.target('raft',{tag:'BARGE',x,z,r:24,s:1.7,hp:4,wait:i});g.from(0,260,-900)},tick:g=>g.left()===0,goal:g=>`BARGES ${3-g.left()} OF 3`},
{name:'SIDEWINDER INTERCEPT',line:'Get behind the drone and wait for the tone',hint:'Yellow button: missile, when it says LOCK',ac:'a4',start:'air',arm:'aim',fuel:75,sea:.3,sky:NOON,
  setup(g){for(let i=0;i<3;i++){const t=g.target('drone',{tag:'DRONE',air:1,r:9,hp:6,wait:i});g.weave(t,[0,-300,300][i],-2400-i*500,260+i*50,i?.5:0,150)}g.from(0,240,-1300)},tick:g=>g.left()===0,goal:g=>`DRONES ${3-g.left()} OF 3`},
{name:'BUDDY REFUELLING',line:'You are nearly dry. Put the probe in the basket',hint:'Steer into the basket, then hold it there',ac:'a4',start:'tank',land:1,fuel:75,first:36,sea:.3,sky:LATE,setup(){},tick:g=>g.tank.full,goal:g=>g.tank.conn?'TAKING FUEL':'FIND THE BASKET'},
{name:'SUBMARINE HUNT',line:'Your Tracker has found snorkels. Go in low',hint:'Yellow button: torpedo, once you are low and close',ac:'s2',start:'air',arm:'torp',fuel:85,sea:.2,sky:OCEAN,
  setup(g){for(const[i,[x,z,h]]of[[150,-3000,.4],[-500,-4700,-.7]].entries()){const t=g.target('sub',{tag:'SUBMARINE',x,z,h,r:16,s:1.5,hp:1,wait:i,sub:1});t.upd=(t,dt)=>{t.x-=Math.sin(t.h)*4*dt;t.z-=Math.cos(t.h)*4*dt}}g.from(0,150,-1300)},tick:g=>g.left()===0,goal:g=>`SUBMARINES ${2-g.left()} OF 2`},
{name:'LAUNCH EMERGENCY',line:'Be ready for anything off the bow',hint:'Push the throttle up to launch',ac:'a4',start:'cat',fail:1.5,fuel:60,sea:.4,sky:LATE,setup(){},tick:g=>g.saved,goal:()=>''},
{name:'FLEET AIR DEFENCE',line:'Two bogeys are circling the ship',hint:'Yellow: missile. Red: gun',ac:'a4',start:'cat',arm:'aim',land:1,fuel:105,sea:.45,sky:DUSK,
  setup(g){for(let i=0;i<2;i++)g.orbit(g.target('a4x',{tag:'BOGEY '+(i+1),air:1,r:9,hp:8}),0,-500,1500+i*450,280+i*110,140,i?3.6:1.2,60)},tick:g=>g.left()===0,goal:g=>`BOGEYS ${2-g.left()} OF 2`},
{name:'MARITIME STRIKE',line:'Sink the enemy ship. Keep turning: she shoots back',hint:'Yellow button: bomb',ac:'a4',start:'cat',arm:'bomb',land:1,fuel:115,sea:.45,sky:OCEAN,
  setup(g){g.target('big',{tag:'ENEMY SHIP',x:300,z:-5200,h:1.2,r:40,hp:8,flak:1,upd(t,dt){t.x-=Math.sin(t.h)*9*dt;t.z-=Math.cos(t.h)*9*dt}})},tick:g=>g.left()===0,goal:g=>`HITS ${Math.min(2,Math.ceil((8-(g.targets[0]?.hp??0))/4))} OF 2`},
{name:'THE DISABLED MERCHANTMAN',date:'25 May 1977',line:'Somewhere in the haze a ship needs help. Fly past each contact',hint:'Stay low and pass close',ac:'s2',start:'air',land:1,fuel:120,sea:.35,sky:GULF,
  setup(g){const s=[[-500,-3100],[900,-4300],[-900,-5400]],k=1+(Math.random()*2|0);s.forEach(([x,z],i)=>{const m=i===k?'big':['supply','perth','derwent'][i];g.target(m,{tag:'CONTACT',x,z,h:rnd(0,6),r:45,hp:1e9,find:i===k?2:1,who:i===k?'THAT IS HER!':{supply:'HMAS SUPPLY',perth:'HMAS PERTH',derwent:'HMAS DERWENT'}[m]})});g.from(0,140,-1300)},
  tick:g=>g.found,goal:g=>'FIND THE MERCHANT SHIP'},
{name:'SHADOWING',date:'October 1980',line:'Warships are trailing the fleet. Stay close, but not too close',hint:'Keep them inside the ring on your screen',ac:'s2',start:'air',land:1,fuel:105,sea:.3,sky:OCEAN,
  setup(g){for(const x of[0,620])g.target('shadow',{tag:'WARSHIP',x:x+500,z:-3600-x*.5,h:.9,r:45,hp:1e9,watch:1,upd(t,dt){t.x-=Math.sin(t.h)*14*dt;t.z-=Math.cos(t.h)*14*dt}});g.from(0,160,-1300)},tick:g=>g.watch>=18,goal:g=>`WATCHED ${Math.floor(g.watch)} OF 18 SECONDS`},
{name:'HEAVY WEATHER',line:'Everyone is home but you. The deck is pitching',hint:'Follow the ball. Land on the carrier',ac:'a4',start:'app',land:1,fuel:75,sea:1.5,sky:GALE,setup(){},tick:()=>true,goal:()=>''}];
