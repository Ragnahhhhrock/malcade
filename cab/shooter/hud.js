// What is painted over the picture: score, sight, locks, warnings, and the title and score screens.
import {W,H,SAY} from 'game/config.js';import {ui,AMB,ICE,RED,GRN} from './ui.js';import {STAGES} from 'game/stages.js';
export function hud(root){const{x,text,logo,n0,blink,table,naming}=ui(root);
  const box=(e,s,col)=>{x.strokeStyle=col;x.lineWidth=3;const h=s/2,k=s*.3;x.beginPath();for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]]){x.moveTo(e.sx+a*h,e.sy+b*(h-k));x.lineTo(e.sx+a*h,e.sy+b*h);x.lineTo(e.sx+a*(h-k),e.sy+b*h)}x.stroke()};
  const plane=(px,py,s,col)=>{x.fillStyle=col;x.beginPath();for(const[a,b]of[[0,-1],[.16,-.3],[1,.35],[1,.55],[.2,.4],[.18,.7],[.45,.95],[-.45,.95],[-.18,.7],[-.2,.4],[-1,.55],[-1,.35],[-.16,-.3]])x.lineTo(px+a*s,py+b*s);x.fill()};
  return(G,I,P,sight,theirs,px)=>{x.clearRect(0,0,W,H);const live=['play','intro','launch','clear','down'].includes(G.mode)&&!G.demo,e=G.t-G.t0;
    if(G.mode==='play'){
      for(const k of G.locks){const a=Math.min(1,(G.t-k.lock)*7),s=Math.max(30,Math.min(150,k.r*1900/-k.z))*(2.2-a*1.2);box(k,s,a<1?'#fff':RED);if(a>=1&&!G.demo&&k===G.locks.find(q=>q.sent*6<q.hp))text('LOCK',k.sx,k.sy-s/2-8,22,RED,'center')}
      if(G.mode==='play'){const col=G.locks.length?RED:GRN;x.strokeStyle=col;x.lineWidth=3;x.beginPath();x.arc(sight.x,sight.y,30,0,7);for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){x.moveTo(sight.x+a*22,sight.y+b*22);x.lineTo(sight.x+a*46,sight.y+b*46)}x.stroke();x.fillStyle=col;x.fillRect(sight.x-2,sight.y-2,4,4)}
      if(!G.demo)for(const m of theirs){if(m.lost||m.z>-20)continue;const[a,b,back]=px(m.x,m.y,m.z);if(back)continue;const d=-m.z/m.vz,s=16+Math.max(0,1.6-d)*16;x.strokeStyle=blink(G.t,6)?RED:'#ffd24a';x.lineWidth=4;x.beginPath();x.moveTo(a,b-s);x.lineTo(a+s,b);x.lineTo(a,b+s);x.lineTo(a-s,b);x.closePath();x.stroke()}
      if(G.chase&&!G.demo){const c=G.chase,g=Math.max(0,Math.min(1,c.gap)),[a,b,back]=px(c.x,c.y,c.z);if(!back&&b<H){const s=26;x.strokeStyle=blink(G.t,6)?RED:'#ffd24a';x.lineWidth=5;x.beginPath();x.moveTo(a,b-s);x.lineTo(a+s,b);x.lineTo(a,b+s);x.lineTo(a-s,b);x.closePath();x.stroke()}
        text('MISSILE BEHIND YOU',W/2,168,40,RED,'center');if(G.lit)text('GO! GO! GO!',W/2,226,50,GRN,'center');else if(blink(G.t,4))text('THROTTLE UP!',W/2,226,56,AMB,'center');x.fillStyle='rgba(4,10,28,.7)';x.fillRect(W/2-152,246,304,20);x.fillStyle=g>.6?GRN:g>.3?AMB:RED;x.fillRect(W/2-150,248,300*g,16)}
      if(!G.demo&&G.inbound<1.6&&blink(G.t,5)){text(G.inbound<.9?'STEER AWAY!':'MISSILE',W/2,H-150,G.inbound<.9?58:42,RED,'center')}}
    if(G.red){const g=x.createRadialGradient(W/2,H/2,H*.3,W/2,H/2,H*.75);g.addColorStop(0,'rgba(255,30,10,0)');g.addColorStop(1,`rgba(255,30,10,${G.red*.7})`);x.fillStyle=g;x.fillRect(0,0,W,H)}
    for(let i=G.pops.length;i--;){const p=G.pops[i];p.t+=1/60;if(p.t>1){G.pops.splice(i,1);continue}if(!G.demo){x.globalAlpha=Math.min(1,2-p.t*2);text(p.s,p.x,p.y-p.t*40,24,p.c,'center');x.globalAlpha=1}}
    if(live){text('SCORE',44,50,24,AMB);text(n0(G.score),44,96,46);text('TOP',W/2,46,23,AMB,'center');text(n0(Math.max(G.score,G.table[0][1])),W/2,82,32,ICE,'center');text(`STAGE ${G.stage+1+G.tour*STAGES.length}`,W-44,50,24,AMB,'right');for(let i=0;i<G.lives-1;i++)plane(W-62-i*42,82,17,ICE);
      const y=H-46;text('ARMOUR',44,y-32,23,AMB);x.fillStyle='rgba(4,10,28,.7)';x.fillRect(42,y-20,204,24);x.fillStyle=G.armour>60?GRN:G.armour>32?AMB:RED;x.fillRect(44,y-18,200*G.armour/100,20);
      text('MISSILES',W-44,y-32,23,AMB,'right');text(G.msl+'',W-44,y+12,48,G.msl>10?ICE:RED,'right');}
    if(G.say&&G.t-G.say.at<G.say.t&&!G.demo){const w=G.say.k==='warn';if(!w||blink(G.t,4))text(G.say.s,W/2,190,44,w?RED:ICE,'center')}
    if(G.mode==='launch'&&e>.2)text(e<1?'STAND BY':'LAUNCH!',W/2,H/2-120,e<1?46:72,e<1?ICE:AMB,'center');
    if(G.mode==='intro'){const s=STAGES[G.stage],k=Math.min(1,e*4);x.globalAlpha=Math.min(k,Math.max(0,(2.6-e)*3));text(`STAGE ${G.stage+1+G.tour*STAGES.length}`,W/2,250,30,AMB,'center');text(s.name,W/2,318,64,ICE,'center');text(s.line,W/2,362,26,ICE,'center');if(G.stage===0&&!G.tour)text('Red button: gun. Sweep the sight over them to lock, then yellow: missiles.',W/2,H-160,26,AMB,'center');x.globalAlpha=1}
    if(G.mode==='clear'){text(G.stage===STAGES.length-1?SAY.won:'STAGE CLEAR',W/2,220,68,AMB,'center');const row=(i,a,b)=>{if(e>.5+i*.35){text(a,W/2-230,300+i*48,30);text(b,W/2+230,300+i*48,30,ICE,'right')}};row(0,'Shot down',Math.round(G.hitRate*100)+'%');row(1,'Missiles left',G.msl+'');row(2,'Armour left',G.armour+'%');row(3,G.perfect?'Bonus, clean sweep':'Bonus',n0(G.bonus));if(e>3)text('Rearmed and repaired',W/2,540,26,GRN,'center')}
    if(['name','table','over'].includes(G.mode)){x.fillStyle='rgba(4,10,28,.62)';x.fillRect(0,0,W,H)}
    if(G.mode==='name'){naming(G);text('Stick to choose. Gun to enter.',W/2,540,28,ICE,'center')}
    if(G.mode==='table')table(G,220);
    if(G.mode==='over'){text('GAME OVER',W/2,240,84,ICE,'center');text(n0(G.score),W/2,306,40,AMB,'center');if(blink(G.t,1.5))text('PRESS START TO CONTINUE',W/2,430,38,ICE,'center');text(Math.max(0,Math.ceil(11-e))+'',W/2,520,64,AMB,'center')}
    if(G.demo){const k=G.t%18;x.fillStyle='rgba(4,10,28,.18)';x.fillRect(0,0,W,H);if(k<11){logo(230,92);text(SAY.line,W/2,300,28,ICE,'center')}else{x.fillStyle='rgba(4,10,28,.4)';x.fillRect(0,0,W,H);table(G,190)}if(blink(G.t,1))text('PRESS START',W/2,H-130,46,AMB,'center')}}}
