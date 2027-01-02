// What idle machines do: play their demo loop on the screen, and make noise that grows as you walk up to them.
// Loops live in public/attract as <slug>.mp4 (silent picture) and <slug>.mp3 (sound); arcade/attract.mjs records them.
import * as T from 'three';
const RANGE=11;
// How loud a machine is from here: full volume at arm's length, nothing past RANGE metres
export const loud=d=>d>=RANGE?0:Math.min(1,((RANGE-d)/(RANGE-1.1))**2.4);
export function floor({items,mat,C,touch,wake}){
  const MAX=touch?4:10,KEEP=touch?6:16,fr=new T.Frustum,pm=new T.Matrix4,sp=new T.Sphere;let n=0,here=false,own=null,ctx=null,out=null,on=true,busy=0;
  // On a phone, only one thing can be sure of the speaker, so the room goes quiet and its demos stop while you play
  const quiet=()=>touch&&!!own,rouse=()=>{if(ctx&&ctx.state!=='running'&&!quiet())ctx.resume().catch(()=>{})};
  try{on=localStorage.getItem('floor')!=='0'}catch{/* private window */}
  for(const o of items)o.a={v:null,pic:null,src:null,buf:null,try:0};
  // ---- the pictures
  function open(o){const a=o.a;a.pic='loading';busy++;fetch(`/attract/${o.slug}.mp4`).then(r=>r.ok?r.blob():Promise.reject()).then(b=>{const v=a.v=document.createElement('video');v.muted=v.loop=v.playsInline=true;v.src=a.url=URL.createObjectURL(b);
      v.onloadeddata=()=>{if(a.v!==v||a.mesh)return;const t=new T.VideoTexture(v);t.colorSpace=T.SRGBColorSpace;const s=o.tube,g=new T.PlaneGeometry(s.w,s.h),k=g.attributes.position.count;g.setAttribute('st',g.attributes.uv.clone());g.setAttribute('a',new T.BufferAttribute(new Float32Array(Array.from({length:k*2},(_,i)=>i%2?1:1.12)),2));
        const m=a.mesh=new T.Mesh(g,mat(t));m.position.set(...s.p);m.rotation.set(...s.r);m.translateZ(.003);m.visible=o!==own;const h=o.m?.pivot&&o.m.body;if(h)m.position.sub(h.position);(h||o.cab).add(m);wake()};
      v.onerror=()=>{a.pic='none'};if(a.want)v.play().catch(()=>{})}).catch(()=>{a.pic='none'}).finally(()=>busy--)}
  function shut(o){const a=o.a;a.v?.pause();if(a.mesh){a.mesh.material.map.dispose();a.mesh.material.dispose();a.mesh.geometry.dispose();a.mesh.removeFromParent()}if(a.url)URL.revokeObjectURL(a.url);a.v=a.mesh=a.url=a.pic=null}
  function pictures(list){C.updateMatrixWorld();fr.setFromProjectionMatrix(pm.multiplyMatrices(C.projectionMatrix,C.matrixWorldInverse));let k=0;
    list.forEach((o,i)=>{const a=o.a;sp.set(o.screen.c,.8);const want=a.want=o!==own&&!quiet()&&k<MAX&&!document.hidden&&fr.intersectsSphere(sp);if(want)k++;
      if(want&&!a.pic&&busy<2)open(o);if(a.v)if(want&&a.v.paused)a.v.play().catch(()=>{});else if(!want&&!a.v.paused)a.v.pause();if(a.mesh)a.mesh.visible=o!==own;if(i>KEEP&&a.pic&&a.pic!=='loading'&&a.pic!=='none'&&!want)shut(o)})}
  // ---- the noise
  function sound(){if(ctx||!on)return;const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ctx=new A;out=ctx.createGain();const c=ctx.createDynamicsCompressor();c.threshold.value=-16;c.ratio.value=5;out.connect(c).connect(ctx.destination)}
  function tune(o){const a=o.a;a.try=1;fetch(`/attract/${o.slug}.mp3`).then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(b=>ctx.decodeAudioData(b)).then(b=>{a.buf=b}).catch(()=>{a.try=2})}
  function noise(list){if(!ctx)return;if(quiet()){if(ctx.state==='running')ctx.suspend().catch(()=>{});return}if(here&&on&&!document.hidden)rouse();const t=ctx.currentTime,sx=Math.cos(C.rotation.y),sz=-Math.sin(C.rotation.y);
    out.gain.setTargetAtTime(on&&here&&!document.hidden?own?.18:1:0,t,.15);
    for(const o of list){const a=o.a,g=loud(o.d);if(g>0&&!a.try)tune(o);
      if(a.buf&&g>0&&!a.src){const s=a.src=ctx.createBufferSource(),f=a.f=ctx.createBiquadFilter(),p=a.p=ctx.createStereoPanner(),v=a.g=ctx.createGain();s.buffer=a.buf;s.loop=true;f.type='lowpass';v.gain.value=0;s.connect(f).connect(p).connect(v).connect(out);s.start(0,Math.random()*a.buf.duration)}
      if(!a.src)continue;if(g<=0){a.src.stop();a.src.disconnect();a.g.disconnect();a.src=null;continue}
      const dx=o.screen.c.x-C.position.x,dz=o.screen.c.z-C.position.z,side=(dx*sx+dz*sz)/Math.max(1.2,o.d);
      a.level=o===own?0:g*o.level();a.g.gain.setTargetAtTime(a.level,t,.09);a.p.pan.setTargetAtTime(Math.max(-1,Math.min(1,side))*.75,t,.09);a.f.frequency.setTargetAtTime(700+17000*g,t,.09)}}
  return{get on(){return on},get ctx(){return ctx},
    enter(){here=true;sound();rouse()},own(o){own=o;n=0;if(!o&&here&&on)rouse()},
    toggle(){on=!on;try{localStorage.setItem('floor',on?'1':'0')}catch{/* not remembered */}if(on){sound();rouse()}n=0;return on},
    // called every frame; looks round a few times a second
    tick(){if(n-->0)return;n=6;for(const o of items)o.d=Math.hypot(o.screen.c.x-C.position.x,o.screen.c.z-C.position.z);const list=[...items].sort((a,b)=>a.d-b.d);pictures(list);noise(list)}}}
