// node film.mjs <wide|tall> <shot> <port> [every] : renders one shot frame by frame at 30fps
import fs from 'fs';import {createRequire} from 'module';import {SHOTS} from './shots.mjs';
process.chdir('/home/user/malcade');process.env.GAMES='/home/user/ragnahhhhrock';
const {chromium}=createRequire('/home/user/malcade/')('playwright-core');const {serve,route,launch}=await import('/home/user/malcade/arcade/local.mjs');
const [,,fmt,name,port,every='1']=process.argv,S=SHOTS[name],tall=fmt==='tall',N=Math.round((+process.env.LEN||S.len)*30),E=+every,out=`/tmp/film/f/${fmt}-${name}${E>1?'-p':''}`;
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});
const DT=1000/30,s=await serve(+port),b=await chromium.launch(launch),vp=tall?{width:1080,height:1920}:{width:1920,height:1080};
const p=await b.newPage({viewport:E>1&&!process.env.HI?{width:vp.width/2,height:vp.height/2}:vp});p.on('pageerror',e=>console.log('ERR',e.message.slice(0,200)));
p.on('crash',()=>console.log('CRASH'));b.on('disconnected',()=>console.log('DISC'));process.on('SIGTERM',()=>console.log('TERM'));await route(p);await p.route('**/arcade/*.js',r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync('/tmp/film/js/'+r.request().url().split('/').pop().split('?')[0])}));
await p.addInitScript(()=>{if(top===window){const pl=HTMLMediaElement.prototype.play;HTMLVideoElement.prototype.play=function(){return Promise.resolve()}}});
await p.addInitScript(()=>{if(top===window)return;for(const G of[WebGLRenderingContext,WebGL2RenderingContext])for(const n of['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']){const f=G.prototype[n];if(f)G.prototype[n]=function(...a){if(!top.__skip||top.__draw)return f.apply(this,a)}}});
await p.clock.install({time:new Date('2026-06-01T10:00:00')});
await p.goto(`http://localhost:${port}/`);
const T00=Date.now(),L=(...a)=>console.log(name,((Date.now()-T00)/1000).toFixed(1)+'s',...a);const nap=t=>new Promise(r=>setTimeout(r,t)),adv=async()=>{await p.clock.fastForward(DT)};
for(let i=0;i<400;i++){await adv();if(await p.evaluate(()=>!!window.__t?.ready))break;await nap(100)}
await p.addStyleTag({content:'#hud,#help,#here,#stick,#start,#bar,#tags,#tube,#note{display:none!important}'});
for(let i=0;i<20;i++){await adv();await nap(60)} // bloom chunk
await p.clock.pauseAt(await p.evaluate(()=>Date.now())+500);await p.clock.pauseAt(await p.evaluate(()=>Date.now())+500);L('ready');await p.evaluate(()=>{__t.enter();window.__skip=1});
const cams=(S.cam[fmt]||S.cam.wide||S.cam);
await p.evaluate(k=>{window.__k=k;const ease=u=>u*u*(3-2*u);window.__u=0;window.__cam=C=>{let K=window.__k;const seat=__t.at?.m?.parts.seat;const a0=K[K.length-1];if(a0.seat&&window.__u>=a0.t){if(seat)seat.visible=false;const v=__t.at.m.seat(C.aspect);C.fov=v.fov;C.updateProjectionMatrix();return}K=K.filter(k=>!k.seat);if(seat)seat.visible=true;let i=0;while(i<K.length-2&&window.__u>K[i+1].t)i++;const a=K[i],b=K[i+1]||a,r=b.t>a.t?Math.max(0,Math.min(1,(window.__u-a.t)/(b.t-a.t))):0,u=a.lin?r:ease(r),m=(x,y)=>x.map((v,j)=>v+(y[j]-v)*u);const e=m(a.p,b.p),l=m(a.l,b.l);C.position.set(...e);C.up.set(0,1,0);C.lookAt(...l);C.fov=a.f+((b.f??a.f)-a.f)*u;C.updateProjectionMatrix();C.updateMatrixWorld()}},cams);
const S0=!S.game;let g=null;const J=f=>p.evaluate(`(()=>{const m=__t.at?.m,c=n=>m.controls.find(c=>c.n===n);${f}})()`);
if(S.game){await p.evaluate(g=>{__t.stepUp(__t.by[g])},S.game);
  for(let i=0;i<300;i++){await adv();if(await J('return m?.on>=1'))break;if(i%10===9)L('seat',i,await J('return [m?.on,m?.ready]'));await nap(60)}L('seated');
  for(let i=0;i<30;i++){await adv();await nap(60)}
  await J("if(m.parts.seat)m.parts.seat.visible=true;m.look="+(S.look??2));
  await p.evaluate(()=>{window.__skip=1});const w0=Date.now();for(let i=0;i<S.warm;i++){await S.play(i,J,p);await adv();await nap(i<40?30:0);if(i%20===19)console.log(name,i,((Date.now()-w0)/(i+1))|0,'ms')}await p.addStyleTag({content:'body>canvas{visibility:hidden!important}'});console.log('warm',((Date.now()-w0)/S.warm)|0,'ms');await p.evaluate(()=>{window.__skip=0})
}
// idle screens: seek every demo loop to the frame that belongs to this moment
const COUNT=Object.fromEntries(fs.readdirSync('/tmp/film/loops').map(n=>[n,fs.readdirSync('/tmp/film/loops/'+n).length]));
await p.route('**/__loop/*',r=>{const[n,k]=r.request().url().split('/').pop().split('-');r.fulfill({contentType:'image/jpeg',body:fs.readFileSync(`/tmp/film/loops/${n}/${String(+k).padStart(3,'0')}.jpg`)})});
// idle screens: put up the picture that belongs to this moment
const seek=T=>p.evaluate(async([T,COUNT])=>{const its=__t.items;await Promise.all(its.map(async(o,i)=>{if(!o.a.mesh?.visible)return;const n=COUNT[o.slug],k=1+Math.floor((T+2.6+i*1.37%5)*15)%n;if(o.a.k===k)return;o.a.k=k;const m=new Image;m.src=`/__loop/${o.slug}-${k}`;await m.decode();const mat=o.a.mesh.material;if(!o.a.cv){const c=o.a.cv=document.createElement('canvas');c.width=m.naturalWidth;c.height=m.naturalHeight;const t=new mat.map.constructor.__proto__(c);t.colorSpace='srgb';t.minFilter=t.magFilter=1006;t.generateMipmaps=false;o.a.x=c.getContext('2d');mat.map=t}o.a.x.drawImage(m,0,0);mat.map.needsUpdate=true}))},[T,COUNT]);
await p.evaluate(()=>{window.__u=0;window.__skip=0;window.__draw=1});L('film');for(let i=0;i<40;i++){await p.evaluate(k=>{window.__skip=k},(S0||i<38)?1:0);if(!S.game)await adv();await nap(60);if(S.game&&i>25)break}
console.log(fmt,name,'state',JSON.stringify(await p.evaluate(()=>({at:__t.at?.slug,dpr:__t.R.getPixelRatio(),g:__t.at?.m?.game?.get?.(),vids:__t.items.filter(o=>o.a.mesh).map(o=>o.slug).join()}))));
const t0=Date.now();
for(let i=0;i<N;i++){const t=i/30;if(S.game)await S.play(S.warm+i,J,p);await p.evaluate(([u,k])=>{window.__skip=k;window.__u=u;__t.draw()},[t,1]);
  if(i%E===0||!S.game){if(i%E&&E>1){continue}const a0=Date.now();if(!process.env.NOSEEK)await seek(t);const a1=Date.now();await adv();const a2=Date.now();if(i%15===0)L('frame',i);if(!S.game){const d=await p.evaluate(()=>{const{C,R}=__t;__cam(C);__comp.render();return R.domElement.toDataURL('image/jpeg',.96)});fs.writeFileSync(`${out}/${String(i/E).padStart(4,'0')}.jpg`,Buffer.from(d.split(',')[1],'base64'))}else{const nm=`${out}/${String(i/E).padStart(4,'0')}`;const d=await p.evaluate(()=>{const{R}=__t,g=R.getContext();__comp.render();const w=g.drawingBufferWidth,h=g.drawingBufferHeight,b=new Uint8Array(w*h*4);g.readPixels(0,0,w,h,g.RGBA,g.UNSIGNED_BYTE,b);const c=window.__2d??=Object.assign(document.createElement('canvas'),{width:w,height:h}),x=c.getContext('2d',{willReadFrequently:true}),I=new ImageData(w,h),A=new ImageData(w,h),q=new Uint32Array(b.buffer),i=new Uint32Array(I.data.buffer),a=new Uint32Array(A.data.buffer);for(let y=0;y<h;y++){const s=(h-1-y)*w,t=y*w;for(let k=0;k<w;k++){const v=q[s+k],al=v>>>24;i[t+k]=v|0xff000000;a[t+k]=0xff000000|al<<16|al<<8|al}}x.putImageData(I,0,0);const o=[c.toDataURL('image/jpeg',.97)];x.putImageData(A,0,0);o.push(c.toDataURL('image/png'));return o});d.forEach((v,k)=>fs.writeFileSync(nm+(k?'-a.png':'-c.jpg'),Buffer.from(v.split(',')[1],'base64')));await p.screenshot({path:`${nm}-g.jpg`,type:'jpeg',quality:96,timeout:90000})}if(0)await p.screenshot({path:`${out}/${String(i/E).padStart(4,'0')}.${'jpg'}`,type:'jpeg',quality:E>1?85:96,timeout:90000});if(i<4*E)L('cost seek',a1-a0,'adv',a2-a1,'shot',Date.now()-a2)}else await adv()}
console.log(fmt,name,N,'frames',((Date.now()-t0)/N/1000).toFixed(2)+'s each');await b.close();s.close();process.exit();
