// A copy of the arcade: its name, which of Malcade's games it keeps and the games it adds are all in my-arcade.json.
// With no "address" there, this is Malcade itself.
import MY from '../my-arcade.json' with {type:'json'};
export const OWN=!!MY.address;
export const SITE=OWN?{name:MY.name||'My Arcade',address:MY.address.replace(/\/+$/,'')}:{name:'Malcade',address:'https://malcade.malgordon.com'};
const KEEP=OWN&&MY.malcadeGames!==undefined?MY.malcadeGames:'all',DROP=OWN&&MY.remove||[];
export const keeps=slug=>(KEEP==='all'||KEEP.includes(slug))&&!DROP.includes(slug);
export const CABINETS=['upright','tall','car','plane','jet'];
const BIG=['car','plane','jet'],COLOURS=[[0xc8141c,0xffb52e],[0x1747c9,0xffd21f],[0x5a2ea6,0xff7ad0],[0x0f6b52,0xffd86b],[0x1b1f3a,0x25d3ff],[0xf2bf12,0x8f6bff]];
export const slugOf=n=>n.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g,'');
const hex=(c,d)=>/^#[0-9a-f]{6}$/i.test(c||'')?parseInt(c.slice(1),16):d;
// Each game takes over the floor space of one of Malcade's machines: `spots` is that list, nearest the door first.
// Cars and aircraft need the big spaces. Desktop games go in the room on the right while it has space.
export function place(list,spots){const free=[...spots];return list.map((g,i)=>{
  const cabinet=g.cabinet||'upright',big=BIG.includes(cabinet),area=g.desktop?'d':'m',fits=s=>!big||s.big,score=s=>(s.area!==area)*2+(s.big&&!big);
  const s=free.filter(fits).sort((a,b)=>score(a)-score(b))[0];if(!s)throw Error(big&&free.length?`No space for ${g.name} as a ${cabinet}: that needs the place of one of Malcade's own car or aircraft machines. Remove one of those, or make this one "upright" or "tall".`:`No floor space left for ${g.name}. Remove one of the other machines first.`);
  free.splice(free.indexOf(s),1);const[c,a]=COLOURS[i%COLOURS.length];
  return{own:true,slug:g.slug||slugOf(g.name),name:g.name,area,x:s.x,z:s.z,turn:s.turn,body:hex(g.colour,c),acc:hex(g.accent,a),url:g.url,title:[.3,.3,.7,.7],cabinet,category:g.category||'Games',about:g.about||'',tab:g.open==='tab',asks:g.asks}})}
export const games=spots=>OWN?place(MY.games||[],spots):[];
export default MY;
