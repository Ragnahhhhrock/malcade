// slug, name, area (m = mobile first, d = desktop only), x, z, turn, body colour, accent, address, title box in the artwork [x0,y0,x1,y1], lettering colour if the artwork doesn't show the name, and its board colour
import {keeps,games} from './own.js';
// The Hornet Bay cabinet: 'arcade' (Hornet Bay Arcade, the shooter made for the cabinet, in cab/hornetbay) or 'sim' (the flight simulator at hornetbay.com)
export const HORNET='arcade';
// The same choice for the Ran Air Wing and Fly Kai Tak cabinets: 'arcade' (cab/ranairwing, cab/flykaitak) or 'sim' (ranairwing.com, flykaitak.com)
export const RAN='arcade',KAITAK='arcade';
// Crossfader Hero: 'sim' (crossfaderhero.com) or 'arcade' (cab/crossfaderhero, two records and a crossfader)
export const DECKS='arcade';
const ARCADE={crossfaderhero:DECKS,hornetbay:HORNET,ranairwing:RAN,flykaitak:KAITAK};
const PI=Math.PI,Q=PI/2;
// When a game joined the arcade after the first 31. It wears the "New game" tag for NEW_DAYS days from then: a sign over its machine, and a label in the menu, the tour and the prompt.
// Every new game needs its date here (test/site.test.js checks)
export const ADDED={freohunt:'2027-01-01'},NEW_DAYS=30;
export const newUntil=slug=>ADDED[slug]?Date.parse(ADDED[slug])+NEW_DAYS*864e5:0,isNew=(slug,now=Date.now())=>now<newUntil(slug);
export const MALCADE=[
['bellhop','Bellhop','m',-14.2,-9.2,0,0x5a86b8,0xffb347,'https://bellhop.30products30days.com/',[.02,.28,.54,.6]],
['moonpaw','Moonpaw','m',-13,-9.2,0,0x3b1f86,0xffc34d,'https://moonpaw.30products30days.com/',[.01,.36,.53,.63]],
['sketchbound','Sketchbound','m',-11.8,-9.2,0,0xd9bd97,0xd8472f,'https://sketchbound.30products30days.com/',[0,.2,.58,.6]],
['typerush','Type Rush','m',-9.8,-9.2,0,0xf2bf12,0x8f6bff,'https://typerush.30products30days.com/',[.33,.2,.67,.58]],
['bubblebauble','Bubble Bauble','m',-7.8,-9.2,0,0x16245c,0xe0263c,'https://bubblebauble.com/',[.04,.19,.35,.66]],
['tinselpatrol','Tinsel Patrol','m',-5.4,-9.2,0,0x7a2418,0x2f8f4a,'https://tinselpatrol.com/',[.36,.36,.63,.58],'#ffe9c9',0x0f3b22],
['stuckinline','Stuck in Line','m',-1.6,-9.2,0,0x2a2f45,0xffc83d,'https://stuckinline.com/',[.03,.16,.49,.62],'#ffc83d',0x12141f],
['sugarbrickroad','Sugar Brick Road','m',1.4,-8.9,0,0xff6fa8,0x8fd9ff,'https://sugarbrickroad.com/',[.075,.41,.475,.76]],
['outbackrun','Outback Run','m',-14.2,-5,Q,0xc8141c,0xffb52e,'https://outbackrun.com/',[.22,.08,.78,.62]],
['handbrakehero','Handbrake Hero','m',-14.2,-1.6,Q,0x1747c9,0xffd21f,'https://handbrakehero.com/',[.02,.1,.7,.53]],
['kestrelstrike','Kestrel Strike','m',-15.2,2.7,Q,0x142238,0x20f0e0,'https://kestrelstrike.30products30days.com/',[.03,.09,.62,.41]],
['jingleflip','Jingle Flip','m',-7.7,-3,0,0xb8121f,0xffd86b,'https://jingleflip.com/',[.04,.24,.41,.655]],
['baublesmash','Bauble Smash','m',-9.9,-3,0,0x0f5a38,0xe0263c,'https://baublesmash.com/',[.05,.27,.63,.76]],
['pumpkinsmash','Pumpkin Smash','m',-5.4,-3,0,0x3a1766,0xff7a14,'https://pumpkinsmash.me/',[.31,.17,.67,.31]],
['santaputt','Santa Putt','m',2.8,1.4,0,0xc3202c,0x2f9c4c,'https://santaputt.com/',[.05,.21,.44,.67]],
['findbarry','Find Barry','m',-7.4,2.6,0,0x4fa05a,0xffd24a,'https://findbarry.30products30days.com/',[.05,.2,.47,.66]],
['freohunt','Freo Hunt','m',-4.2,1.6,0,0x14506b,0x5cf2b0,'https://hunt.freoport.com/',[.05,.2,.32,.54],'#5cf2b0',0x0b1218],
['breakdancehero','Breakdance Hero','m',5.4,-7.9,0,0x25104a,0x22d8ff,'https://breakdancehero.com/',[.06,.22,.6,.58]],
['sausagesizzlehero','Sausage Sizzle Hero','m',7.3,3.8,-Q,0xb5161c,0x1f7a48,'https://sausagesizzlehero.com/',[.05,.26,.42,.84]],
['shaperush','Shape Rush','m',.5,-3.7,0,0x2b0f63,0xff2fa0,'https://shaperush.me/',[.23,.18,.77,.64]],
['shaperecall','Shape Recall','m',1.95,-3.7,0,0x2f54b8,0xffd84d,'https://shaperush.me/recall/',[.1,.21,.45,.72]],
['doodleduel','Doodle Duel','m',3.4,-3.7,0,0xcf4038,0x59d8c4,'https://doodleduel.me/',[.06,.26,.44,.78]],
['tiltrally','Tilt Rally','m',-15.2,1,Q,0xf4f1ea,0xff5a1f,'https://tiltrally.com/',[.05,.31,.37,.63]],
['kickflipcity','Kickflip City','m',-10.4,6.45,PI,0xf6e7cf,0xe8705a,'https://www.kickflipcity.com/',[.08,.3,.38,.6]],
['tablahero','Tabla Hero','m',-5.2,6.9,PI,0x3a1a78,0xffcf4a,'https://tablahero.com/',[.07,.09,.53,.52]],
['hornetbay',HORNET==='arcade'?'Hornet Bay Arcade':'Hornet Bay',HORNET==='arcade'?'m':'d',10.6,-7.6,0,0x7d8c9e,0x1f4f9a,'https://www.hornetbay.com/',[.04,.18,.63,.41]],
['ranairwing',RAN==='arcade'?'RAN Air Wing Arcade':'Ran Air Wing',RAN==='arcade'?'m':'d',14.4,-7.6,0,0xc9ced2,0xd8a51f,'https://ranairwing.com/',[.07,.22,.66,.39]],
['projectx15','Project X-15','d',18,-7.4,0,0x17181d,0x6fe08a,'https://projectx15.com/',[.05,.36,.65,.49]],
['flykaitak',KAITAK==='arcade'?'Fly Kai Tak Arcade':'Fly Kai Tak',KAITAK==='arcade'?'m':'d',18,-1.8,-Q,0xeef1ef,0x0d7a4e,'https://flykaitak.com/',[.04,.36,.46,.51]],
['striketris','StrikeTris','d',19.4,1.4,-Q,0x15182a,0xffcf33,'https://striketris.com/',[.05,.23,.58,.42]],
['crossfaderhero',DECKS==='arcade'?'Crossfader Hero Arcade':'Crossfader Hero',DECKS==='arcade'?'m':'d',18.9,4.7,-Q,0x1b1430,0x31c5ff,'https://crossfaderhero.com/',[.05,.2,.5,.48]],
['lanparty1998',"LAN Party '98",'d',12,6.7,PI,0xd8cdb0,0x2a4fd0,'https://lanparty1998.com/',[.325,.27,.49,.325]]
].map(([slug,name,area,x,z,turn,body,acc,url,title,letters,board])=>({slug,name,area,x,z,turn,body,acc,url,title,letters,board,...ARCADE[slug]==='arcade'&&{page:`/g/${slug}-arcade/`}})); // page: where "New tab" goes, if not the game's own site
// Floor space for a copy's own games (own.js): the places of any machines it leaves out, then these gaps along the walls, [x, z, quarter turns]
const GAPS=[[-3.8,7.2,2],[1.2,7.2,2],[2.4,7.2,2],[3.6,7.2,2],[-7.4,7.2,2],[4.8,7.2,2],[-8.6,7.2,2],[7.8,5.6,-1],[7.8,6.8,-1],[-13.2,7.2,2],[7.8,-3.6,-1],[7.8,-4.8,-1],[-15.4,5.2,1],[-15.4,6.4,1],[9.4,2.2,1],[9.4,-4.4,1],[9.4,3.4,1],[9.4,4.6,1],[9.4,5.8,1],[9.4,7,1],[12.2,-9.2,0],[13.6,7.2,2],[14.8,7.2,2],[16,7.2,2]],BIG=['outbackrun','handbrakehero','hornetbay','ranairwing','projectx15','flykaitak'];
export const KEPT=MALCADE.filter(g=>keeps(g.slug));
export const SPOTS=[...MALCADE.filter(g=>!KEPT.includes(g)).map(g=>({x:g.x,z:g.z,turn:g.turn,area:g.area,big:BIG.includes(g.slug)})).sort((a,b)=>Math.hypot(a.x+1.4,a.z-5.6)-Math.hypot(b.x+1.4,b.z-5.6)),...GAPS.map(([x,z,q])=>({x,z,turn:q*Q,area:x<8.6?'m':'d',big:false}))];
export const GAMES=[...KEPT,...games(SPOTS)];
// The page size each kind of game is laid out for. On a smaller cabinet screen the game is shown scaled down, so nothing is cut off.
export const PAGE={m:[0,740],d:[1240,790]};
// The only games that may ask for a camera or microphone
export const ASKS={sugarbrickroad:'camera',...DECKS==='sim'&&{crossfaderhero:'camera'},lanparty1998:'microphone',...Object.fromEntries(GAMES.filter(g=>g.asks).map(g=>[g.slug,g.asks]))};
// Find Barry has two machines: 'trackball' (stand up, trackball and buttons) or 'touch' (one giant touch screen)
export const BARRY='trackball';
// StrikeTris: 'slide' (the gun slides on rails to walk and turns to aim) or 'stick' (a joystick to walk, a fixed gun to aim)
export const GUN='slide';
