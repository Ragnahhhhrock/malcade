// Lettering the cabinet games share: outlined text, the logo, and the high score table.
import {NAME,W,H} from 'game/config.js';import {PHONE} from './phone.js';
export const F=(s,w=700)=>`${w} ${s}px Rubik, "Arial Black", sans-serif`,LOGO=s=>`italic 700 ${s}px "DejaVu Serif", Georgia, "Times New Roman", serif`,AMB='#ffb52e',ICE='#eaf4ff',RED='#ff4a3a',GRN='#7dff9a';
export function ui(root){const c=root.appendChild(Object.assign(document.createElement('canvas'),{width:W,height:H})),x=c.getContext('2d');
  // on a phone the screen is small, so small lettering is drawn bigger, and brought down again where it would not fit
  const text=(s,px,py,size,col=ICE,al='left',font)=>{if(PHONE&&!font){size=size<30?size*1.42:size<44?size*1.18:size;x.font=F(size);const w=x.measureText(s).width,m=al==='center'?2*Math.min(px,W-px)-36:al==='right'?px-18:W-px-18;if(w>m)size*=m/w}x.font=font||F(size);x.textAlign=al;x.lineWidth=Math.max(3,size*.16);x.lineJoin='round';x.strokeStyle='rgba(4,10,28,.85)';x.strokeText(s,px,py);x.fillStyle=col;x.fillText(s,px,py)};
  const logo=(y,s)=>{x.font=LOGO(s);const full=x.measureText(NAME.join(' ')).width;if(full>W-120){s*=(W-120)/full;x.font=LOGO(s)}const w=NAME.map(n=>x.measureText(n+' ').width),a=(W-w[0]-w[1]+x.measureText(' ').width)/2;text(NAME[0],a,y,s,ICE,'left',LOGO(s));text(NAME[1],a+w[0],y,s,AMB,'left',LOGO(s));x.fillStyle=AMB;x.fillRect(a,y+s*.24,w[0]+w[1]-x.measureText(' ').width,5)};
  const n0=n=>Math.floor(n).toLocaleString('en'),blink=(t,r=2)=>Math.floor(t*r*2)%2===0;
  const table=(G,y)=>{text('HIGH SCORES',W/2,y,34,AMB,'center');G.table.forEach((e,i)=>{const c=G.last===i&&G.mode==='table'?(blink(G.t,3)?AMB:'#fff'):ICE;text(i+1+'',W/2-210,y+54+i*44,30,c);text(e[0],W/2-140,y+54+i*44,30,c);text(n0(e[1]),W/2+220,y+54+i*44,30,c,'right')})};
  // three letters for the table, picked with the stick
  const naming=(G,e)=>{text('NEW HIGH SCORE',W/2,200,56,AMB,'center');text(n0(G.score),W/2,262,44,ICE,'center');const n=G.name;n.s.forEach((v,i)=>{const px=W/2+(i-1)*110;text(AZ[v],px,430,96,i===n.i&&blink(G.t,3)?AMB:ICE,'center');x.fillStyle=i===n.i?AMB:'#5a6a86';x.fillRect(px-38,450,76,6)})};
  return{x,text,logo,n0,blink,table,naming}}
export const AZ='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-';

