// The two deck tracks run together from one clock. The crossfader and the player's hands only change how loud each is.
let A,out,master;// An iPhone with its ring switch on silent mutes web sound unless the page says it is playing music. Newer ones are told so; older ones need a sound file playing, so a silent one loops
let hush=null;
export function unlock(){for(const w of[window,parent])try{if(w.navigator.audioSession)w.navigator.audioSession.type='playback'}catch{/* not this page's to set */}
  if(!A)return;if(A.state!=='running'&&!document.hidden)A.resume().catch(()=>{});
  if(!hush){const n=4000,b=new Uint8Array(44+n).fill(128),v=new DataView(b.buffer),s=(o,t)=>[...t].forEach((c,i)=>v.setUint8(o+i,c.charCodeAt(0)));s(0,'RIFF');v.setUint32(4,36+n,true);s(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);s(36,'data');v.setUint32(40,n,true);hush=new Audio(URL.createObjectURL(new Blob([b],{type:'audio/wav'})));hush.loop=true}
  if(hush.paused)hush.play().catch(()=>{})}
const src=[],gain=[],scr=[],buf=[];let t0=0,playing=false;
export const clock=()=>A&&playing?A.currentTime-t0-(A.outputLatency||A.baseLatency||0):0;
export const ready=()=>!!(buf[0]&&buf[1]);
let bytes=null,fail=null;
export const load=s=>{bytes=[s.a,s.b].map(u=>fetch(u).then(r=>{if(!r.ok)throw Error(u+' '+r.status);return r.arrayBuffer()}));bytes.forEach(p=>p.catch(e=>{fail=e}))};
export const failed=()=>fail;
export async function wake(){if(A){unlock();if(A.state!=='running')A.resume().catch(()=>{});return loaded}
  const K=window.AudioContext||window.webkitAudioContext;A=new K;master=A.createGain();master.gain.value=.8;out=A.createDynamicsCompressor();out.threshold.value=-10;out.ratio.value=6;out.connect(master);master.connect(A.destination);unlock();
  for(const i of[0,1]){gain[i]=A.createGain();gain[i].connect(out)}
  return loaded=Promise.all(bytes.map((p,i)=>p.then(b=>A.decodeAudioData(b)).then(b=>{buf[i]=b}))).then(()=>{for(const i of[0,1])scratcher(i)})}
let loaded;
// A scratch: a short bright sound running forwards or backwards as fast as the hand moves the record
function scratcher(i){const n=Math.round(A.sampleRate*.24),f=A.createBuffer(1,n,A.sampleRate),r=A.createBuffer(1,n,A.sampleRate),a=f.getChannelData(0),b=r.getChannelData(0),w=i?392:262;let p=0,z=0;
  for(let k=0;k<n;k++){const x=k/A.sampleRate,e=Math.sin(Math.PI*k/n)**.6,g=w*(1+.5*x);p+=g/A.sampleRate;const o=(p%1*2-1)*.5+(Math.random()*2-1)*.55;z+=.42*(o-z);a[k]=Math.tanh(z*2)*e}for(let k=0;k<n;k++)b[k]=a[n-1-k];
  const g=[f,r].map(u=>{const s=A.createBufferSource(),v=A.createGain();s.buffer=u;s.loop=true;v.gain.value=0;s.connect(v);v.connect(out);s.start();return{s,v}});scr[i]=g}
export function scratch(i,vel){const g=scr[i];if(!g)return;const t=A.currentTime,s=Math.min(1,Math.abs(vel)/9);g.forEach((o,k)=>{o.v.gain.setTargetAtTime((k===0)===(vel>0)?s*.42:0,t,.008);o.s.playbackRate.setTargetAtTime(.35+s*1.5,t,.012)})}
export function play(first=0){stop();playing=true;t0=A.currentTime+.15;for(const i of[0,1]){const s=src[i]=A.createBufferSource();s.buffer=buf[i];s.connect(gain[i]);s.start(t0,first)}t0-=first}
export function stop(at=.05){if(!A)return;for(const i of[0,1]){const s=src[i];if(s){try{s.stop(A.currentTime+at)}catch{/* already stopped */}src[i]=null}scratch(i,0)}playing=false}
// The records grind to a halt when the floor empties
export function brake(){const t=A.currentTime;for(const s of src)s?.playbackRate.setTargetAtTime(.02,t,.3);setTimeout(()=>stop(),1100)}
// fader -1..1; live: is this deck still playing, or dropped by a miss; busy: being scratched
export function mix(fader,live,busy){if(!A||!gain[0])return;const t=A.currentTime;for(const i of[0,1]){const open=Math.min(1,Math.max(0,1+(i?fader:-fader)))*(i?1:.8);gain[i].gain.setTargetAtTime(open*(live[i]?1:.06)*(busy[i]?.45:1),t,.012)}}
export function blip(f,d=.08,v=.1,type='triangle',to){if(!A||A.state!=='running')return;const t=A.currentTime,o=A.createOscillator(),g=A.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(out);o.start(t);o.stop(t+d)}
export function crowd(v=.3,d=1.6){if(!A||A.state!=='running')return;const t=A.currentTime,n=A.sampleRate*d|0,b=A.createBuffer(1,n,A.sampleRate),c=b.getChannelData(0);for(let i=0;i<n;i++)c[i]=Math.random()*2-1;const s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();s.buffer=b;f.type='bandpass';f.frequency.setValueAtTime(700,t);f.frequency.linearRampToValueAtTime(1300,t+d*.4);f.Q.value=.9;g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(v,t+d*.3);g.gain.linearRampToValueAtTime(.001,t+d);s.connect(f);f.connect(g);g.connect(out);s.start(t)}
// quiet while the browser tab is out of sight: the picture stops there too, so the song waits
document.addEventListener('visibilitychange',()=>{if(A)document.hidden?(A.suspend(),hush?.pause()):(A.resume(),unlock())});
