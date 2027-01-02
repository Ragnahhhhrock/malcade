// Sounds: the game's own recordings and music where they load, with synthesised stand-ins.
import {FILES} from 'game/config.js';
let A,out,eng,nz,mus;const buf={};
export function wake(){if(A){if(A.state!=='running')A.resume().catch(()=>{});return}
  const K=window.AudioContext||window.webkitAudioContext;if(!K)return;A=new K;out=A.createDynamicsCompressor();const g=A.createGain();g.gain.value=.8;out.connect(g);g.connect(A.destination);
  nz=A.createBuffer(1,A.sampleRate*2,A.sampleRate);const d=nz.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const s=A.createBufferSource(),f=A.createBiquadFilter(),v=A.createGain(),o=A.createOscillator(),og=A.createGain();s.buffer=nz;s.loop=true;f.type='bandpass';f.frequency.value=400;f.Q.value=.5;v.gain.value=0;o.type='sawtooth';o.frequency.value=70;og.gain.value=.05;s.connect(f);f.connect(v);o.connect(og);og.connect(v);v.connect(out);s.start();o.start();eng={f,v,o};
  for(const n of FILES)fetch(`sfx/${n}`+(n.includes('.')?'':'.wav')).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>A.decodeAudioData(b)).then(b=>buf[n]=b).catch(()=>{})}
export function engine(thr,on){if(!A)return;const t=A.currentTime;eng.v.gain.setTargetAtTime(on?.1+thr*.13:0,t,.15);eng.f.frequency.setTargetAtTime(260+thr*900,t,.2);eng.o.frequency.setTargetAtTime(60+thr*70,t,.2)}
export function play(n,vol=1,rate=1,len){if(!A||A.state!=='running')return;const t=A.currentTime,g=A.createGain();g.gain.value=vol;g.connect(out);
  if(buf[n]){const s=A.createBufferSource();s.buffer=buf[n];s.playbackRate.value=rate;s.connect(g);s.start(t);if(len){g.gain.setValueAtTime(vol,t+len*.7);g.gain.linearRampToValueAtTime(0,t+len);s.stop(t+len)}return}
  const s=A.createBufferSource(),f=A.createBiquadFilter(),L=n==='boom'?.9:n==='whoosh'?.6:.06;s.buffer=nz;f.type='lowpass';f.frequency.setValueAtTime(n==='boom'?900:2400,t);f.frequency.exponentialRampToValueAtTime(80,t+L);g.gain.setValueAtTime(vol*.8,t);g.gain.exponentialRampToValueAtTime(.001,t+L);s.connect(f);f.connect(g);s.start(t,Math.random());s.stop(t+L)}
export function beep(f=880,d=.06,vol=.12,type='square',to){if(!A||A.state!=='running')return;const t=A.currentTime,o=A.createOscillator(),g=A.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(out);o.start(t);o.stop(t+d)}
export const tune=(a,vol=.12)=>a.forEach(([f,at,d])=>setTimeout(()=>beep(f,d,vol,'triangle'),at*1000));
export function music(on){if(!mus){mus=new Audio('music.mp3');mus.loop=true;mus.volume=.5}want=on;if(on)mus.play().catch(()=>{});else mus.pause()}
// a phone only lets music start as a finger lifts, and the arcade calls __cabWake then
let want=false;{const w=window.__cabWake;window.__cabWake=()=>{w?.();if(want&&mus.paused&&!document.hidden)mus.play().catch(()=>{})}}
// quiet while the browser tab is out of sight: the picture stops there too
let hushed=false;document.addEventListener('visibilitychange',()=>{if(document.hidden){hushed=!!mus&&!mus.paused;if(hushed)mus.pause();engine(0,false)}else if(hushed){hushed=false;mus.play().catch(()=>{})}});
