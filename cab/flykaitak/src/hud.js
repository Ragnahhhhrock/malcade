// What is painted over the picture: score, prompts, instruments, and the title and score screens.
import {W,H,LINE,FLIGHTS} from 'game/config.js';import {ui,AMB,ICE,RED,GRN} from '../../shooter/ui.js';
export function hud(root){const{x,text,logo,n0,blink,table,naming}=ui(root);
  const plane=(px,py,s,col)=>{x.fillStyle=col;x.beginPath();for(const[a,b]of[[0,-1],[.12,-.75],[.13,-.2],[1,.35],[1,.5],[.13,.22],[.1,.7],[.4,.92],[.4,1],[0,.9],[-.4,1],[-.4,.92],[-.1,.7],[-.13,.22],[-1,.5],[-1,.35],[-.13,-.2],[-.12,-.75]])x.lineTo(px+a*s,py+b*s);x.fill()};
  const star=(px,py,r,col)=>{x.fillStyle=col;x.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,q=i%2?r*.45:r;x.lineTo(px+Math.cos(a)*q,py+Math.sin(a)*q)}x.fill()};
  const shade=a=>{x.fillStyle=`rgba(4,10,28,${a})`;x.fillRect(0,0,W,H)};
  return(G,I,P,F,at)=>{x.clearRect(0,0,W,H);const e=G.t-G.t0,live=['play','intro','roll','clear','miss','paused'].includes(G.mode)&&!G.demo;
    if(!G.loaded){x.fillStyle='#07122a';x.fillRect(0,0,W,H);logo(300,92);text(G.failed?'The city did not load. Please try again.':'Building Kowloon',W/2,400,28,ICE,'center');return}
    if(F.rain){x.strokeStyle=`rgba(215,230,245,${.16+F.rain*.16})`;x.lineWidth=2;x.beginPath();for(let i=0;i<70+F.rain*110;i++){const a=(i*137.5+G.t*340*(i%3+2)*.3)%W,b=(i*89.3+G.t*(1500+i%7*160))%H;x.moveTo(a,b);x.lineTo(a-6-F.wind*10,b+34)}x.stroke()}
    if(G.flash){x.fillStyle=`rgba(230,238,255,${G.flash*.55})`;x.fillRect(0,0,W,H)}
    for(let i=G.pops.length;i--;){const p=G.pops[i];p.t+=1/60;if(p.t>.9){G.pops.splice(i,1);continue}x.globalAlpha=Math.min(1,1.8-p.t*2);text(p.s,W/2+130,H/2-40-p.t*60,34,AMB,'center');x.globalAlpha=1}
    if(live){text('SCORE',44,50,24,AMB);text(n0(G.score),44,96,46);text('TOP',W/2,46,23,AMB,'center');text(n0(Math.max(G.score,G.table[0][1])),W/2,82,32,ICE,'center');text(`FLIGHT ${G.flight+1+G.tour*FLIGHTS.length}`,W-44,50,24,AMB,'right');for(let i=0;i<G.lives-1;i++)plane(W-62-i*46,86,20,ICE);
      const y=H-46,a=at(P.d),low=P.y-a.alt;if(G.chain>1)text('CHAIN x'+Math.min(G.chain,12),44,142,30,AMB);
      text('SPEED',44,y-32,23,AMB);text(Math.round(P.v*1.15)+'',44,y+12,44,P.d<900&&!P.down&&P.v>150?RED:ICE);text('HEIGHT',190,y-32,23,AMB);text(Math.max(0,Math.round((P.y-9)*3.28/10)*10)+'',190,y+12,44,low<-40&&P.d>700?RED:ICE);
      text(P.down?'RUNWAY LEFT':'TO RUNWAY',W-44,y-32,23,AMB,'right');text(P.down?Math.max(0,Math.round((3390+P.d)/10)*10)+' m':(Math.max(0,P.d)/1000).toFixed(1)+' km',W-44,y+12,44,P.down&&P.d<-2500?RED:ICE,'right');
      text('THROTTLE',W/2-30,y-32,23,AMB,'center');x.fillStyle='rgba(4,10,28,.7)';x.fillRect(W/2-152,y-20,244,24);for(let i=0;i<12;i++){x.fillStyle=i/12<G.thr?(i>8?RED:i>5?AMB:GRN):'#26334a';x.fillRect(W/2-148+i*20,y-16,16,16)}}
    if(G.mode==='roll'){if(P.d<-700&&P.v>45&&G.thr>=.15&&blink(G.t,4))text('THROTTLE RIGHT BACK',W/2,250,P.d<-2300?68:52,P.d<-2300?RED:AMB,'center')}
    if(G.say&&G.t-G.say.at<G.say.t&&!G.demo&&['play','roll'].includes(G.mode)){const w=G.say.k==='warn';if(!w||blink(G.t,4))text(G.say.s,W/2,190,44,w?RED:ICE,'center')}
    if(G.mode==='intro'){x.globalAlpha=Math.min(1,e*4,Math.max(0,(2.4-e)*3));text(`FLIGHT ${G.flight+1+G.tour*FLIGHTS.length}, ${F.type}`,W/2,210,30,AMB,'center');text(F.name,W/2,278,64,ICE,'center');text(F.line,W/2,322,26,ICE,'center');if(!G.flight&&!G.tour)text('Fly the rings. Throttle back to land, and all the way back to stop.',W/2,H-150,28,AMB,'center');x.globalAlpha=1}
    if(G.mode==='miss'){text(G.why,W/2,220,66,RED,'center');text(G.lives>0?G.how==='swim'?'Everybody out. Next aircraft.':'Going around':'Last try gone',W/2,272,32,ICE,'center')}
    if(G.mode==='clear'){shade(.32);text('LANDED',W/2,190,70,AMB,'center');for(let i=0;i<5;i++)star(W/2+(i-2)*56,232,24,i<G.star&&e>.3+i*.18?AMB:'#38455e');G.rows.forEach((r,i)=>{if(e>.6+i*.35){text(r[0],W/2-250,316+i*48,30);text(n0(r[1]),W/2+250,316+i*48,30,ICE,'right')}});if(e>2.2){text('Bonus'+(G.tour?` x${G.tour+1}`:''),W/2-250,524,34,AMB);text(n0(G.bonus),W/2+250,524,34,AMB,'right')}}
    if(G.mode==='paused'){shade(.6);text('PAUSED',W/2,H/2-10,72,ICE,'center');text('Press Start to carry on',W/2,H/2+44,28,AMB,'center')}
    if(['name','table','over'].includes(G.mode))shade(.62);
    if(G.mode==='name'){naming(G);text('Stick to choose. Start to enter.',W/2,540,28,ICE,'center')}
    if(G.mode==='table')table(G,220);
    if(G.mode==='over'){text('GAME OVER',W/2,240,84,ICE,'center');text(n0(G.score),W/2,306,40,AMB,'center');if(blink(G.t,1.5))text('PRESS START TO CONTINUE',W/2,430,38,ICE,'center');text(Math.max(0,Math.ceil(11-e))+'',W/2,520,64,AMB,'center')}
    if(G.demo){const k=G.t%18;shade(.16);if(k<11){logo(220,92);text(LINE,W/2,290,28,ICE,'center')}else{shade(.4);table(G,190)}if(blink(G.t,1))text('PRESS START',W/2,H-130,46,AMB,'center')}}}
