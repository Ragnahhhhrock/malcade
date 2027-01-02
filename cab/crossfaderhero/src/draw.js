// The picture: the festival crowd seen from the booth, with two lanes running down to the two decks and the crossfader line between them.
import {lineAt} from './stage.js';
export const W=1240,H=790;const HZ=262,HY=668,AHEAD=2.5,COL=['#5cc8ff','#ffa040'],RGB=['92,200,255','255,160,64'],INK='#ece8df',DX=[300,W-300],TAU=Math.PI*2;
export const cv=document.querySelector('canvas')||document.body.appendChild(document.createElement('canvas'));const g=cv.getContext('2d',{alpha:false});let K=1;
const sheet=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));return c};
const glow=c=>sheet(128,128,x=>{const r=x.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,`rgba(${c},1)`);r.addColorStop(.25,`rgba(${c},.45)`);r.addColorStop(1,`rgba(${c},0)`);x.fillStyle=r;x.fillRect(0,0,128,128)});
const GL=[...RGB,'255,245,225','199,90,255'].map(glow);
const beam=c=>sheet(160,600,x=>{const l=x.createLinearGradient(0,0,0,600);l.addColorStop(0,`rgba(${c},.75)`);l.addColorStop(.5,`rgba(${c},.22)`);l.addColorStop(1,`rgba(${c},0)`);x.fillStyle=l;for(const[k,a]of[[1,.35],[.6,.4],[.25,.5]]){x.globalAlpha=a;x.beginPath();x.moveTo(80-4*k,0);x.lineTo(80+4*k,0);x.lineTo(80+78*k,600);x.lineTo(80-78*k,600);x.fill()}});
const BEAM=[RGB[0],RGB[1],'199,90,255','255,93,143'].map(beam);
let seed=3;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
// the night and, far off over the crowd, the screens on the delay towers
const BACK=sheet(W,H,x=>{const s=x.createLinearGradient(0,0,0,HZ+60);s.addColorStop(0,'#06051a');s.addColorStop(.6,'#1a1050');s.addColorStop(1,'#6b2a8c');x.fillStyle=s;x.fillRect(0,0,W,H);for(let i=0;i<150;i++){x.globalAlpha=.15+rnd()*.6;x.fillStyle='#fff';x.fillRect(rnd()*W,rnd()*170,1.6,1.6)}x.globalAlpha=1;
  x.fillStyle='#150c33';x.beginPath();x.moveTo(0,HZ+10);for(let i=0;i<=40;i++)x.lineTo(i*W/40,HZ-16-Math.sin(i*.55)*9-rnd()*12);x.lineTo(W,H);x.lineTo(0,H);x.fill();
  for(const X of[170,W-170]){x.fillStyle='#0a0716';x.fillRect(X-92,70,8,210);x.fillRect(X+84,70,8,210);x.fillRect(X-96,64,192,10);x.fillStyle='#0b1317';x.fillRect(X-80,82,160,104)}
  const f=x.createLinearGradient(0,HZ,0,H);f.addColorStop(0,'rgba(20,10,48,0)');f.addColorStop(.3,'#0c0722');f.addColorStop(1,'#05040c');x.fillStyle=f;x.fillRect(0,HZ,W,H-HZ)});
// six rows of people, each drawn once with arms down and once with arms up
const ROWS=[...Array(6)].map((_,r)=>{const s=.3+r*r*.062+r*.1,w=W+160,h=Math.ceil(190*s),n=Math.round(w/(52*s)),ps=[...Array(n)].map((_,i)=>({x:(i+.5+(rnd()-.5)*.5)*w/n,k:.88+rnd()*.24,a:rnd(),b:rnd(),c:rnd()})),l=.3-r*.034;
  return{s,h,y:HZ+14+r*26+r*r*9,pic:[0,1].map(up=>sheet(w,h,x=>{x.lineCap='round';for(const p of ps){const z=s*p.k,base=h,hy=base-74*z,t=p.x/w,c=[[70,150,210],[190,90,210],[230,140,70]],q=t*2,i=Math.min(1,q|0),f=q-i,m=c[i].map((v,j)=>(v+(c[i+1][j]-v)*f)*l+8|0);x.fillStyle=x.strokeStyle=`rgb(${m})`;x.beginPath();x.arc(p.x,hy,12.5*z,0,TAU);x.fill();x.beginPath();x.ellipse(p.x,base,25*z,52*z,0,0,TAU);x.fill();
    if(up&&p.a<.8){x.lineWidth=8.5*z;for(const e of p.b<.35?[-1]:p.b<.7?[1]:[-1,1]){x.beginPath();x.moveTo(p.x+e*17*z,hy+28*z);x.lineTo(p.x+e*(25+p.c*6)*z,hy-6*z);x.lineTo(p.x+e*(15+p.c*14)*z,hy-(40+p.a*12)*z);x.stroke()}if(p.a<.1){x.fillStyle='#e8f4ff';x.fillRect(p.x+12*z,hy-58*z,9*z,14*z)}}}}))}});
export function size(){K=Math.min(2,devicePixelRatio||1)*innerWidth/W;K=Math.min(K,1.4);cv.width=Math.round(W*K);cv.height=Math.round(H*K)}size();addEventListener('resize',size);
const at=dt=>1/(1+Math.max(-.3,dt)*2.1),Y=f=>HZ+(HY-HZ)*f,XL=(d,f,o=0)=>W/2+((DX[d]-W/2)*(.14+.86*f)+o*f);
const text=(s,x,y,z,c=INK,a='center',w=0)=>{g.font=`700 ${z}px Chakra,sans-serif`;g.textAlign=a;g.textBaseline='middle';if(w){g.lineWidth=w;g.lineJoin='round';g.strokeStyle='rgba(5,4,14,.85)';g.strokeText(s,x,y)}g.fillStyle=c;g.fillText(s,x,y)};
const puff=(i,x,y,r,a)=>{if(a<=0)return;g.globalAlpha=Math.min(1,a);g.drawImage(GL[i],x-r,y-r,r*2,r*2);g.globalAlpha=1};
const rings=(x,y,r,off=0)=>{g.lineWidth=r*.36;for(const d of[0,1]){g.strokeStyle=COL[d];g.beginPath();g.arc(x+(d?.92:-.92)*r,y,r,0,TAU);g.stroke()}g.fillStyle=INK;g.beginPath();g.roundRect(x-r*.54+off*r*.8,y-r*.3,r*1.08,r*.6,r*.15);g.fill()};
const fx=[],bits=[];
export function spark(e){if(e.k==='hit'){fx.push({d:e.d,t:0,good:e.good});for(let i=0;i<(e.good?14:7);i++){const a=-Math.PI*rnd(),v=180+rnd()*330;bits.push({x:DX[e.d]+Math.cos(a)*70,y:HY,vx:Math.cos(a)*v,vy:Math.sin(a)*v-80,t:0,d:e.d})}}else if(e.k==='miss')fx.push({d:e.d,t:0,miss:1})}
const say={s:'',t:9,c:INK};export const call=(s,c=INK)=>{say.s=s;say.t=0;say.c=c};
let shown=0,mood=.5;
// v: {t song time, dt, G, fader, spin [a,b], mode, hi}
export function draw(v){const{t,dt,G,fader,spin}=v,c=G.c,b=t/c.beat,beat=Math.exp(-(((b%1)+1)%1)*4),pl=v.mode==='play',now=performance.now()/1000;
  g.setTransform(K,0,0,K,0,0);g.drawImage(BACK,0,0);mood+=(G.crowd-mood)*Math.min(1,dt*4);const wash=Math.max(0,G.want??0),cold=Math.max(0,-(G.want??0));
  // towers
  for(const[i,X]of[[0,170],[1,W-170]]){g.save();g.beginPath();g.rect(X-80,82,160,104);g.clip();g.globalAlpha=.25+.3*beat;g.fillStyle=COL[i];g.fillRect(X-80,82,160,104);g.globalAlpha=1;for(let k=0;k<9;k++){const q=(.2+.8*Math.abs(Math.sin(b*(1.2+k*.17)+k*1.7)))*(.45+beat*.55)*84;g.fillStyle=i?'#ffd9ae':'#c5ecff';g.fillRect(X-74+k*17,182-q,12,q)}g.restore()}
  // lights
  g.globalCompositeOperation='lighter';const big=.25+mood*.75;
  for(let i=0;i<8;i++){const X=90+i*(W-180)/7,a=Math.sin(b*Math.PI/(i%2?4:3)+i*1.1)*.55;g.save();g.translate(X,-14);g.rotate(a);const k=i%4<2?(i<4?0:1):2+(i%2);g.globalAlpha=(.16+.34*beat)*big*(k===0?1-wash*.7:k===1?1-cold*.7:1);g.drawImage(BEAM[k],-110,0,220,620);g.restore()}
  puff(0,200,HZ+10,380,.22*big*(1-wash));puff(1,W-200,HZ+10,380,.22*big*(1-cold));puff(3,W/2,HZ,420,.16+beat*.14*big);g.globalCompositeOperation='source-over';
  // crowd: the more they like it, the more hands go up and the higher they jump
  ROWS.forEach((r,i)=>{const up=mood*6.6>i+.6,j=Math.abs(Math.sin((b+.5+i*.03)*Math.PI))*(4+20*mood)*r.s;g.drawImage(r.pic[+up],-80+Math.sin(b*Math.PI/2+i)*5,r.y-r.h-j+74*r.s)});
  // lanes
  const f0=at(AHEAD),f1=at(-.24);for(const d of[0,1]){const w=104,q=g.createLinearGradient(0,Y(f0),0,Y(1));q.addColorStop(0,'rgba(6,5,16,.25)');q.addColorStop(.4,'rgba(6,5,16,.8)');q.addColorStop(1,'rgba(6,5,16,.9)');const quad=(a,z)=>{g.beginPath();g.moveTo(XL(d,f0,a),Y(f0));g.lineTo(XL(d,f0,z),Y(f0));g.lineTo(XL(d,f1,z),Y(f1));g.lineTo(XL(d,f1,a),Y(f1));g.closePath()};
    quad(-w,w);g.fillStyle=q;g.fill();const on=d?cold:wash;g.fillStyle=`rgba(${RGB[d]},${(.13-.1*on)*(1+beat*.6)})`;g.fill();for(const o of[-w,w]){quad(o-5,o+5);g.fillStyle=`rgba(${RGB[d]},${.95-.6*on})`;g.fill()}quad(-1.5,1.5);g.fillStyle=`rgba(${RGB[d]},.25)`;g.fill();
    for(let k=Math.ceil(b);k<b+AHEAD/c.beat;k++){const f=at((k-b)*c.beat);g.fillStyle=`rgba(${RGB[d]},${k%4?.16:.42})`;g.fillRect(XL(d,f,-w),Y(f)-f*1.5,w*2*f,(k%4?2:4)*f)}}
  // the crossfader line
  {const sw=92,X=(x,f)=>W/2+x*sw*(.14+.86*f);g.beginPath();g.moveTo(X(-1.3,f0),Y(f0));g.lineTo(X(1.3,f0),Y(f0));g.lineTo(X(1.3,f1),Y(f1));g.lineTo(X(-1.3,f1),Y(f1));g.fillStyle='rgba(6,5,16,.72)';g.fill();
    for(const x of[-1,0,1]){g.beginPath();g.moveTo(X(x,f0),Y(f0));g.lineTo(X(x,1),HY);g.lineWidth=3;g.strokeStyle='rgba(236,232,223,.16)';g.stroke()}
    const P=[];for(let k=0;k<=56;k++){const u=-.24+(AHEAD+.24)*(k/56)**1.6,f=at(u),x=lineAt(c,t+u);P.push([X(x,f),Y(f),f,x])}
    const good=G.off<.12;for(const[w,a]of[[34,.22],[17,.6],[6,1]])for(let k=0;k<56;k++){const[x0,y0,p0,l]=P[k],[x1,y1,p1]=P[k+1],m=w===6?'255,255,255':l<-.3?RGB[0]:l>.3?RGB[1]:'236,232,223';g.fillStyle=`rgba(${m},${a*(good?1:.75)})`;g.beginPath();g.moveTo(x0-w*p0,y0);g.lineTo(x0+w*p0,y0);g.lineTo(x1+w*p1,y1-.6);g.lineTo(x1-w*p1,y1-.6);g.fill()}
    // the fader cap rides on it
    g.fillStyle='#050607';g.beginPath();g.roundRect(W/2-sw-52,HY-9,sw*2+104,18,9);g.fill();g.strokeStyle='rgba(236,232,223,.35)';g.lineWidth=2;g.stroke();const x=W/2+fader*sw;g.globalCompositeOperation='lighter';puff(good?2:3,x,HY,110,good?.5+beat*.3:.25);g.globalCompositeOperation='source-over';
    g.fillStyle=good?INK:'#8b8790';g.beginPath();g.roundRect(x-40,HY-25,80,50,10);g.fill();g.fillStyle='#1c1e22';g.fillRect(x-3,HY-25,6,50);
    if(pl&&G.off>.3){const s=Math.sign((G.want??0)-fader),k=Math.sin(now*14)*6;g.fillStyle='#ff5d5d';g.beginPath();const ax=x+s*(66+k);g.moveTo(ax+s*30,HY);g.lineTo(ax,HY-24);g.lineTo(ax,HY+24);g.fill()}}
  // records at the end of each lane
  for(const d of[0,1]){const x=DX[d],h=G.held[d],r=124;g.globalCompositeOperation='lighter';puff(d,x,HY,210,(G.live[d]?.28:.06)+(h?.35:0)+beat*.12);g.globalCompositeOperation='source-over';g.save();g.translate(x,HY+(h?4:0));g.scale(1,.42);
    g.fillStyle='#0c0c0e';g.beginPath();g.arc(0,0,r,0,TAU);g.fill();g.lineWidth=9;g.strokeStyle=G.live[d]?COL[d]:'#4a4f57';g.stroke();g.lineWidth=2;g.strokeStyle='rgba(120,124,135,.35)';for(const q of[62,80,98]){g.beginPath();g.arc(0,0,q,0,TAU);g.stroke()}
    g.rotate(spin[d]);g.fillStyle=G.live[d]?COL[d]:'#4a4f57';g.beginPath();g.arc(0,0,44,0,TAU);g.fill();g.fillStyle='#0c0c0e';g.fillRect(-4,-44,8,30);g.beginPath();g.arc(0,0,8,0,TAU);g.fill();g.fillStyle=INK;g.fillRect(-5,-116,10,50);g.restore()}
  // notes, far ones first
  for(let i=G.notes.length-1;i>=0;i--){const n=G.notes[i];if(n.t>t+AHEAD||n.done&&n.done!=='miss'||n.end<t-.24)continue;const d=n.d,lost=n.done==='miss',C=lost?'#4a4f57':COL[d];
    if(n.len){const held=n.grab&&G.held[d],a=held?Math.max(0,n.t-t):Math.max(-.22,n.t-t),z=Math.min(AHEAD,n.end-t);if(z<=a)continue;const N=30,L=[],R=[];for(let k=0;k<=N;k++){const u=a+(z-a)*(k/N)**1.3,f=at(u),o=held?Math.sin((t+u)*30)*9:0;L.push([XL(d,f,-58+o),Y(f)]);R.push([XL(d,f,58+o),Y(f)])}
      g.beginPath();L.forEach((p,k)=>k?g.lineTo(...p):g.moveTo(...p));R.reverse().forEach(p=>g.lineTo(...p));g.closePath();g.globalAlpha=lost?.35:held?.95:.62;g.fillStyle=C;g.fill();g.globalAlpha=1;
      // arrows both ways: rub it
      g.strokeStyle=lost?'#777':'#fff';const q=c.beat/2;for(let k=Math.ceil((t+a-n.t)/q);k<(t+z-n.t)/q;k++){const u=n.t+k*q-t,f=at(u);if(u<a+.02)continue;const s=k%2?1:-1;g.lineWidth=9*f;g.beginPath();g.moveTo(XL(d,f,-s*26),Y(f)-13*f);g.lineTo(XL(d,f,s*26),Y(f));g.lineTo(XL(d,f,-s*26),Y(f)+13*f);g.stroke()}
      if(held){g.globalCompositeOperation='lighter';puff(d,DX[d],HY,170,.7);g.globalCompositeOperation='source-over'}}
    if(n.t>t-.24&&!n.grab){const f=at(n.t-t),x=XL(d,f),y=Y(f);if(!lost){g.globalCompositeOperation='lighter';puff(d,x,y,120*f,.6);g.globalCompositeOperation='source-over'}g.fillStyle=C;g.beginPath();g.ellipse(x,y,76*f,29*f,0,0,TAU);g.fill();g.fillStyle=lost?'#2c3036':'#0d0b18';g.beginPath();g.ellipse(x,y-3*f,58*f,20*f,0,0,TAU);g.fill();g.fillStyle=lost?'#4a4f57':'#fff';g.beginPath();g.ellipse(x,y-4*f,40*f,13*f,0,0,TAU);g.fill()}}
  // bursts
  for(let i=fx.length-1;i>=0;i--){const e=fx[i];e.t+=dt;const k=e.t/.38;if(k>=1){fx.splice(i,1);continue}if(!e.miss){g.globalCompositeOperation='lighter';puff(d2(e.d),DX[e.d],HY,(e.good?260:180)*(.6+k*.5),(1-k)*.9);g.globalCompositeOperation='source-over'}g.strokeStyle=e.miss?'#ff5d5d':e.good?'#fff':COL[e.d];g.globalAlpha=1-k;g.lineWidth=10*(1-k)+1;g.beginPath();g.ellipse(DX[e.d],HY,124+k*80,52+k*34,0,0,TAU);g.stroke();g.globalAlpha=1}
  for(let i=bits.length-1;i>=0;i--){const p=bits[i];p.t+=dt;if(p.t>.55){bits.splice(i,1);continue}p.vy+=900*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;g.globalAlpha=1-p.t/.55;g.fillStyle=p.d?'#ffd9ae':'#c5ecff';g.fillRect(p.x-4,p.y-4,8,8)}g.globalAlpha=1;
  // score, crowd, multiplier
  if(v.mode!=='title'){shown+=(G.score-shown)*Math.min(1,dt*12);if(G.score<shown-999||G.score===0)shown=G.score;text(Math.round(shown).toLocaleString('en-AU'),44,58,62,INK,'left',10);const m=G.mult();text('×'+m,W-44,58,m>1?76:62,['#a3a7ad','#5ee0d0','#ffcc33','#ff5d8f'][m-1],'right',10);
    const cw=400,cx=W/2-cw/2;g.fillStyle='rgba(5,6,7,.85)';g.beginPath();g.roundRect(cx-8,30,cw+16,46,14);g.fill();const lo=mood<.25,cc=lo?'#ff5d5d':mood<.6?'#ffcc33':'#43e08c';g.globalAlpha=lo?.6+.4*Math.sin(now*12):1;g.fillStyle=cc;g.beginPath();g.roundRect(cx,38,Math.max(14,cw*mood),30,8);g.fill();g.globalAlpha=1;text('Crowd',cx-24,54,28,INK,'right',8);
    g.fillStyle='rgba(236,232,223,.2)';g.fillRect(cx,84,cw,5);g.fillStyle=INK;g.fillRect(cx,84,cw*Math.max(0,Math.min(1,t/c.length)),5)}
  say.t+=dt;if(say.t<1.5&&v.mode==='play'){const k=Math.min(1,say.t*8);g.globalAlpha=Math.min(1,(1.5-say.t)*4);text(say.s,W/2,190,74*(1.35-.35*k),say.c,'center',14);g.globalAlpha=1}
  if(v.tip&&v.mode==='play')for(const[s,x,y,col]of v.tip){g.font='700 42px Chakra,sans-serif';const w=g.measureText(s).width+44;g.fillStyle='rgba(5,4,14,.88)';g.beginPath();g.roundRect(x-w/2,y-29,w,58,14);g.fill();g.lineWidth=4;g.strokeStyle=col;g.stroke();text(s,x,y+2,42,INK)}
  if(v.mode==='title'){g.fillStyle='rgba(5,4,14,.5)';g.fillRect(0,0,W,H);rings(W/2,178,54,Math.sin(now*1.6)*.6);text('Crossfader Hero',W/2,328,124,INK,'center',18);text('Arcade',W/2,424,66,COL[1],'center',14);if(v.wait)text(v.wait,W/2,560,52,INK,'center',12);else if(Math.sin(now*5)>-.5)text('Press Start',W/2,560,68,'#fff','center',14);if(v.hi)text('Best '+v.hi.toLocaleString('en-AU'),W/2,650,42,'#ffcc33','center',10)}
  if(v.mode==='end'){const won=G.over==='won';g.fillStyle='rgba(5,4,14,.66)';g.fillRect(0,0,W,H);text(won?'What a set!':'The floor emptied',W/2,188,104,won?INK:'#ff5d5d','center',16);if(won){const n=G.stars();for(let i=0;i<5;i++)star(W/2+(i-2)*104,308,i<n&&v.since>.3+i*.16?'#ffcc33':'#33373e')}
    text(Math.round(G.score).toLocaleString('en-AU'),W/2,won?436:330,110,'#fff','center',16);if(v.hi)text(v.best?'New best score':'Best '+v.hi.toLocaleString('en-AU'),W/2,won?530:424,44,'#ffcc33','center',10);if(v.since>1.4&&Math.sin(now*5)>-.5)text('Press Start to play again',W/2,640,56,INK,'center',12)}}
const d2=d=>d,star=(x,y,c)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<10;i++){const r=i%2?19:45,a=i*Math.PI/5-Math.PI/2;g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}g.fill()};
export const XY={deck:d=>[DX[d],HY+78],line:[W/2,HY+78],COL,INK};
