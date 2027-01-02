// Makes the stand-in music: deck A (drums and bass) and deck B (synths) as two files that play together.
// node cab/crossfaderhero/music.mjs   (needs ffmpeg)
import fs from 'fs';import {execFileSync} from 'child_process';import {STAGE,chart} from './src/stage.js';
const R=44100,st=60/STAGE.bpm/4,N=STAGE.bars.length,C=chart(),len=Math.ceil((C.length+2.2)*R),out=new URL('./files/',import.meta.url).pathname;
let seed=7;const rnd=()=>((seed=Math.imul(seed,1103515245)+12345>>>0)/2**31)-1,hz=n=>440*2**((n-69)/12);
const track=()=>[new Float32Array(len),new Float32Array(len)],A=track(),B=track(),wet=track();
const put=(T,t,d,f,v=1,pan=0,send=0)=>{const s=Math.round(t*R),n=Math.round(d*R),l=v*Math.min(1,1-pan),r=v*Math.min(1,1+pan);for(let i=0;i<n&&s+i<len;i++){const x=f(i/R,i/n);T[0][s+i]+=x*l;T[1][s+i]+=x*r;if(send){wet[0][s+i]+=x*l*send;wet[1][s+i]+=x*r*send}}};
// a low pass filter that can move
const lp=()=>{let a=0,b=0;return(x,f,q=.3)=>{const k=Math.min(.95,2*Math.sin(Math.PI*Math.min(f,9000)/R));a+=k*(x-a+q*(a-b));b+=k*(a-b);return b}};
const saw=(p)=>{p%=1;return 2*p-1},env=(t,a,d)=>Math.min(1,t/a)*Math.exp(-t/d);
const kick=t=>put(A,t,.32,x=>Math.sin(2*Math.PI*(48*x+110*.03*(1-Math.exp(-x/.03))))*Math.exp(-x/.13)+(x<.004?rnd()*.5:0),.85);
const snare=(t,v=1)=>{let p=0;put(A,t,.22,x=>{const n=rnd(),h=n-p;p=n;return h*.5*Math.exp(-x/.07)+Math.sin(2*Math.PI*190*x)*.45*Math.exp(-x/.05)},.5*v)};
const hat=(t,d,v)=>{let p=0,q=0;put(A,t,d*4,x=>{const n=rnd(),h=n-2*p+q;q=p;p=n;return h*.25*Math.exp(-x/d)},v,.25)};
const bass=(t,n,d,pop)=>{const f=lp(),w=hz(n);put(A,t,d,(x,k)=>{const o=saw(w*x)*.6+Math.sign(Math.sin(2*Math.PI*w*x))*.3;return Math.tanh(f(o,140+(pop?2600:1100)*Math.exp(-x/.07),.7)*1.6)*Math.min(1,x/.003)*(1-k**6)},pop?.42:.46)};
const pop=(t,n)=>put(A,t,.2,x=>(Math.sin(2*Math.PI*hz(n)*x+2.2*Math.sin(2*Math.PI*hz(n)*2.01*x)*Math.exp(-x/.04)))*env(x,.001,.06),.34,-.15);
const chord=(T,t,ns,d,cut,v,dec=9)=>ns.forEach((n,i)=>{for(const[s,pan]of[[-.09,-.6],[.09,.6],[0,0]]){const f=lp(),w=hz(n+s),o=i*.31+s;put(T,t,d,(x,k)=>f(saw(w*x+o+5),cut*(.25+Math.exp(-x/.12)),.5)*Math.min(1,x/.004)*Math.exp(-x/dec)*Math.min(1,(1-k)*12),v/ns.length,pan,.3)}});
// scratch notes get a lead that wobbles, so there is something to scratch
const lead=(T,t,n,d,v)=>{const f=lp();let p=0;put(T,t,d,(x,k)=>{p+=hz(n)*(1+.004*Math.sin(x*34))/R;return f(saw(p)*.6+saw(p*1.006)*.5,700+1900*(.5+.5*Math.sin(2*Math.PI*x/(st*2)-1.5)),.8)*Math.min(1,x/.01)*Math.min(1,(1-k)*9)},v,0,.35)};
const ROOT=[33,33,29,31],CH=[[57,60,64,67],[57,60,64,69],[57,60,65,69],[55,59,62,67]],RIFF=[[0,0,2],[3,12,1],[6,0,1],[7,0,1],[10,12,1],[11,10,1],[13,7,1],[14,12,1]],ARP=[0,2,1,3,2,0,3,1];
for(let b=0;b<N-1;b++){const t0=b*16*st,r=ROOT[b%4],c=CH[b%4],calm=b===22||b===23,intro=b<4;
  for(let s=0;s<16;s++){const t=t0+s*st;if(!calm){if(s%4===0)kick(t);if(!intro&&s%8===4)snare(t);if(intro&&b===3&&s>=12)snare(t,.5+s*.03);if(s%4===2)hat(t,.035,.5);else if(!intro)hat(t,.012,s%2?.22:.34)}else if(b===23&&s>=8)snare(t,(s-6)*.1)}
  if(!calm)for(const[s,n,l]of RIFF)if(!intro||s<8)bass(t0+s*st,r+n,l*st*.95,n>=10);
  if(calm)bass(t0,r,st*15,false);
  chord(B,t0,c,st*16,calm?900:intro?380:520,.3,3);
  if(b>3)for(let s=0;s<16;s++)if(!calm||s%2===0){const n=c[ARP[s%8]]+12+(s%16>11?12:0);put(B,t0+s*st,.16,x=>(Math.sin(2*Math.PI*hz(n)*x)+.35*saw(hz(n)*x))*env(x,.002,.05),b>=24?.15:.1,s%2?.5:-.5,.5)}}
for(const n of C.notes){const b=n.step/16|0,c=CH[b%4],r=ROOT[b%4];if(n.d===0){if(n.len)lead(A,n.t,r+24,n.end-n.t,.3);else pop(n.t,r+36+(n.step%8===4?3:0))}else if(n.len)lead(B,n.t,c[2]+12,n.end-n.t,.36);else chord(B,n.t,c.map(x=>x+12),.3,4200,.75,.16)}
{const p=lp();put(B,22*16*st,32*st,(x,k)=>p(rnd(),300+7000*k*k,.6)*k*k*.5,.6)}// the build before the drop
const E=(N-1)*16*st;kick(E);bass(E,33,1.4,false);chord(B,E,[57,60,64,69,76],2.2,3200,.9,.7);{let p=0;put(A,E,2,x=>{const n=rnd(),h=n-p;p=n;return h*.3*Math.exp(-x/.5)},.5)}
// echo for the synths, and the kick ducks them
const dl=Math.round(st*3*R);for(let i=dl;i<len;i++){wet[0][i]+=wet[1][i-dl]*.45;wet[1][i]+=wet[0][i-dl]*.45}
for(let i=0;i<len;i++){const t=i/R,bar=t/(16*st)|0,k=bar===22||bar===23||bar>=N-1?1:1-.5*Math.exp(-(t%(4*st))/.09);for(const c of[0,1])B[c][i]=(B[c][i]+(i>=dl?wet[c][i-dl]*.5:0))*k}
for(const[name,T]of[['deck-a',A],['deck-b',B]]){let m=0;for(const c of T)for(let i=0;i<len;i++){c[i]=Math.tanh(c[i]*(T===B?2.6:1.15));m=Math.max(m,Math.abs(c[i]))}
  const w=Buffer.alloc(44+len*4);w.write('RIFF');w.writeUInt32LE(36+len*4,4);w.write('WAVEfmt ',8);w.writeUInt32LE(16,16);w.writeUInt16LE(1,20);w.writeUInt16LE(2,22);w.writeUInt32LE(R,24);w.writeUInt32LE(R*4,28);w.writeUInt16LE(4,32);w.writeUInt16LE(16,34);w.write('data',36);w.writeUInt32LE(len*4,40);
  for(let i=0;i<len;i++)for(const c of[0,1])w.writeInt16LE(Math.round(T[c][i]/m*.88*32767),44+i*4+c*2);
  const f=`${process.env.TMPDIR||'/tmp'}/${name}.wav`;fs.writeFileSync(f,w);execFileSync('ffmpeg',['-loglevel','error','-y','-i',f,'-b:a','128k',`${out}${name}.mp3`])}
