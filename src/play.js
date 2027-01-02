// Serves a game under /g/<slug>/ so its cabinet's controls can drive it. Nothing on the game's own site changes.
// Read only: scores and visit counts are not sent from here.
const cab = (body) => `window.__cab={${body}};`;
export const PLAY = {
  outbackrun: { from: 'https://outbackrun.com', hook: ["document.getElementById('btn-start').addEventListener('click'", cab(`
    set(n,v){if(n==='steer')input.steerTarget=v;else input[n]=v},
    get(){if(gameState==='playing'){const v=player.speed/player.maxSpeed;if(!player.gear&&v>.52)player.gear=1;else if(player.gear&&v<.4)player.gear=0}return{on:gameState==='playing',speed:player.speed/player.maxSpeed||0,steer:input.steer,off:player.offroadTime>0,gear:player.gear}}`)] },
  ranairwing: { from: 'https://ranairwing.com', hook: ['function controls(dt){', cab(`p:0,r:0,y:0,flown:false,
    set(n,v){if(n==='thr')ac.thr=v;else this[n]=v},
    start(){$('bCat').click();setCam('cockpit');setUi(true);this.flown=true},
    get(){const f=new V3(0,0,-1).applyQuaternion(ac.q),r=new V3(1,0,0).applyQuaternion(ac.q);return{on:this.flown&&ac.pilot,air:ac.mode==='air',nose:f.y,wing:r.y,rpm:ac.rpm,thr:ac.thr,cat:ac.launching,crash:!!ac.crashed}}`)
    + 'function controls(dt){const M=window.__cab;if(M.flown&&ac.pilot){const e=(v,t,r)=>v+Math.max(-r*dt,Math.min(r*dt,t-v));ac.stick.p=e(ac.stick.p,M.p,4);ac.stick.r=e(ac.stick.r,M.r,5);ac.stick.y=e(ac.stick.y,M.y,4);ac.rpm+=Math.max(-.5*dt,Math.min(.4*dt,ac.thr-ac.rpm));return}', true] },
  bubblebauble: { from: 'https://bubblebauble.com', hook: ["$('play').onclick=", cab(`
    set(n,v){if(n==='aim'&&state==='play'&&!demo&&!paused)aim=MINA+(MAXA-MINA)*(v+1)/2},
    get(){return{on:state==='play'&&!demo}}`)] },
  handbrakehero: { from: 'https://handbrakehero.com', hook: ['const K={};let TOUCH=false', cab(`
    set(n,v){if(n==='steer')K.tax=v;else if(n==='gas')K.ArrowUp=v>.3?1:0;else if(n==='hand'){const d=v>.5;if(d&&!K.tdn)K.tbT=performance.now();K.tdn=d}},
    get(){return{on:state==='run',speed:Math.min(1,car.vf/60),steer:K.tax||0,off:Math.abs(car.sd)>7,slide:hbT?1:0}}`)] },
  flykaitak: { from: 'https://flykaitak.com', hook: ['function readInputs(dt){', cab(`
    set(n,v){if(n==='r')stickV=[v,stickV[1]];else if(n==='p')stickV=[stickV[0],v];else if(n==='thr'&&ST){if(ST.ap)toggleAP(false);ST.throttle=v}},
    get(){const f=mode==='fly'&&ST;return{on:!!f,air:!!f&&!ST.onGround,nose:f?ST.theta||0:0,wing:f?-(ST.phi||0):0,rpm:f?ST.throttle:0,thr:f?ST.throttle:undefined}}`)] },
  hornetbay: { from: 'https://www.hornetbay.com', tail: cab(`t:null,
    start(){const g=window.G,k=c=>{for(const t of['keydown','keyup'])dispatchEvent(new KeyboardEvent(t,{code:c,key:c.slice(-1),bubbles:true}))};const b=[...document.querySelectorAll('#brief-fly,#debrief-next')].find(e=>e.offsetWidth);if(b)return b.click();k(g?.state==='menu'?'Digit2':g?.state==='mapselect'||g?.state==='planesel'?'Digit1':'Enter')},
    set(n,v){const i=window.G?.input;if(!i)return;if(n==='r'||n==='p'){i.taActive=true;i[n==='r'?'tax':'tay']=v/1.7}else if(n==='thr'&&G.player)G.player.throttle=v;else if(n==='gun')i.mb0=v>0},
    get(){const g=window.G,p=g?.player,q=p?.quat;if(!q||g.state!=='flying')return{on:false};return{on:true,air:!p.onGround,nose:2*(q.w*q.x-q.y*q.z),wing:2*(q.x*q.y+q.w*q.z),rpm:p.throttle,thr:p.throttle,crash:!!p.dead}}`) },
  projectx15: { from: 'https://projectx15.com', pad: true },
  kestrelstrike: { from: 'https://kestrelstrike.30products30days.com' },
  bellhop: { from: 'https://bellhop.30products30days.com' },
  moonpaw: { from: 'https://moonpaw.30products30days.com' },
  sketchbound: { from: 'https://sketchbound.30products30days.com' },
  typerush: { from: 'https://typerush.30products30days.com', css: // number and colour each answer like the button that picks it
    '#choices .option{position:relative}#choices .option::before{position:absolute;left:6px;top:6px;width:20px;height:20px;border:2px solid #1a1a1a;border-radius:5px;font:700 13px/20px sans-serif;text-align:center;color:#1a1a1a}'
    + ['#b9a1ff', '#fff', '#1a1a1a;color:#fff', '#ff7a5a'].map((c, i) => `#choices .option:nth-child(${i + 1})::before{content:"${i + 1}";background:${c}}`).join('') },
  // Trackball machine only (sight() turns it on): the ball scrolls the scene under a sight, zooming happens round the sight, and Select taps whoever is in it
  findbarry: { from: 'https://findbarry.30products30days.com', css: '.sighted .zoom{display:none!important}#sight{position:fixed;left:0;top:0;width:54px;height:54px;margin:-27px 0 0 -27px;border:4px solid #ffd24a;border-radius:50%;box-shadow:0 0 0 2px #1c1a2a,inset 0 0 0 2px #1c1a2a;pointer-events:none;z-index:9;box-sizing:border-box}#sight[hidden]{display:none}#sight.tap{background:#ffd24a88}',
    tail: cab(`x:0,y:0,z:0,mine:false,el:null,
      get(){return null},up(){const h=document.querySelector('.hud');return!!h&&!h.hidden},
      ev(t,x,y,to){this.mine=true;to.dispatchEvent(new PointerEvent(t,{clientX:x,clientY:y,bubbles:true,cancelable:true,pointerId:1,pointerType:'mouse',isPrimary:true,button:0,buttons:t==='pointerup'?0:1}));this.mine=false},
      // the same sums as the game's own camera, kept in step from the events it gets, to know when the scene can go no further
      c:{x:500,y:900,k:1,min:1,max:2.4,trav:0,p:null},fit(){const c=this.c;c.min=Math.min(innerWidth/1000,(innerHeight-64)/1800);c.max=Math.max(2.4,c.min*4);c.k=c.min;c.x=500;c.y=900;c.p=null},
      lim(ax,v){const[size,view,o]=ax==='x'?[1000,innerWidth,64]:[1800,innerHeight-64,40],k=this.c.k,h=view/k/2;return h*2>=size?size/2:Math.max(h,Math.min(size-h+o/k,v))},
      follow(e){const c=this.c;if(!this.up())return;if(e.type==='wheel'){const wx=c.x+(e.clientX-innerWidth/2)/c.k,wy=c.y+(e.clientY-(innerHeight+64)/2)/c.k;c.k=Math.max(c.min,Math.min(c.max,c.k*Math.exp(-e.deltaY*(e.ctrlKey?.01:.0016))));c.x=this.lim('x',wx-(e.clientX-innerWidth/2)/c.k);c.y=this.lim('y',wy-(e.clientY-(innerHeight+64)/2)/c.k)}
        else if(e.type==='pointerdown'){c.p=[e.clientX,e.clientY];c.trav=0}else if(e.type==='pointermove'&&c.p){const dx=e.clientX-c.p[0],dy=e.clientY-c.p[1];c.p=[e.clientX,e.clientY];c.trav+=Math.hypot(dx,dy);if(c.trav>9){c.x=this.lim('x',c.x-dx/c.k);c.y=this.lim('y',c.y-dy/c.k)}}else if(e.type!=='pointermove')c.p=null},
      // the ball scrolls the scene under the sight. Where the scene ends, the sight goes on alone, and comes back to the middle first
      roll(dx,dy){if(!this.up())return;const c=this.c,go=(ax,d,mid,lo,hi)=>{let s=this[ax],o=mid-s;if(o*d>0){const b=Math.sign(d)*Math.min(Math.abs(o),Math.abs(d));s+=b;d-=b}const u=(this.lim(ax,c[ax]+d/c.k)-c[ax])*c.k;this[ax]=Math.max(lo,Math.min(hi,s+d-u));return u};
        const px=go('x',dx,innerWidth/2,10,innerWidth-10),py=go('y',dy,(innerHeight+64)/2,74,innerHeight-10);if(Math.hypot(px,py)>.01){const s=document.querySelector('canvas'),a=innerWidth/2,b=innerHeight/2;this.ev('pointerdown',a,b,s);this.ev('pointermove',a+4.5,b,s);this.ev('pointermove',a,b,s);this.ev('pointermove',a-px,b-py,s);this.ev('pointerup',a-px,b-py,s)}this.show()},
      zoom(f){if(this.up())document.querySelector('canvas').dispatchEvent(new WheelEvent('wheel',{deltaY:-Math.log(f)/.0016,clientX:this.x,clientY:this.y,bubbles:true,cancelable:true}))},
      select(){if(!this.up()){document.querySelector('[data-act=go],.primary')?.click();return}const e=document.elementFromPoint(this.x,this.y)||document.body,b=e.closest('button');if(b)b.click();else{this.ev('pointerdown',this.x,this.y,e);this.ev('pointerup',this.x,this.y,e)}this.el.classList.add('tap');setTimeout(()=>this.el.classList.remove('tap'),180)},
      show(){this.el.hidden=!this.up();this.el.style.transform='translate('+this.x+'px,'+this.y+'px)'},
      sight(){if(this.el)return;document.body.classList.add('sighted');this.el=document.body.appendChild(Object.assign(document.createElement('div'),{id:'sight',hidden:true}));let on=false,last=0;
        addEventListener('pointerdown',e=>{if(!this.mine&&this.up()&&e.target.closest?.('canvas')){this.x=e.clientX;this.y=Math.max(74,e.clientY)}},true);
        for(const t of['pointerdown','pointermove','pointerup','pointercancel','wheel'])addEventListener(t,e=>this.follow(e),{capture:true,passive:true});
        const key=d=>e=>{const k={Equal:1,Minus:-1}[e.code];if(k){this.z=d?k:0;if(d&&!e.repeat)this.zoom(k>0?1.25:.8)}else if(e.code==='Space'){e.preventDefault();if(d&&!e.repeat)this.select()}};addEventListener('keydown',key(1));addEventListener('keyup',key(0));
        const f=t=>{const dt=Math.min(.05,Math.max(0,(t-last)/1000));last=t;if(this.z)this.zoom(Math.exp(this.z*dt*1.6));if(this.up()&&!on){this.fit();this.x=innerWidth/2;this.y=(innerHeight+64)/2}on=this.up();this.show();requestAnimationFrame(f)};requestAnimationFrame(f)}`) },
  // A tower viewer: it swings the view about, its wheel zooms, and Tag it picks whatever is in the ring. Always opens in the lowest detail, the quickest to load.
  // The screen is two lenses with a plate under them (body.eyes), so the middle of the picture sits behind the lenses, and the clue, the title and the score are all on the
  // plate. No buttons there: the machine has them. The game is told its panel is out of the way, so it puts what you found in the middle
  freohunt: { from: 'https://hunt.freoport.com', css: '#hAim[hidden]{display:none!important}body.eyes>canvas{transform:translateY(-15%)}body.eyes{background:#05080b!important}body.eyes :is(#hAim,#hArrow){top:35%}body.eyes #hMsg{top:54%!important;left:50%;max-width:66%;transform:translateX(-50%);font-size:14px}body.eyes :is(#front,#hWrap){opacity:0!important;pointer-events:none}body.eyes :is(#hHud,#vp){--fp-ink:#3a3226;--fp-ink-strong:#17130c;--fp-muted:#6b5f49;--fp-phosphor:#17130c;--fp-amber:#b3261e;--fp-bg:#cfc3a1;inset:72.4% 2.4% 0!important;width:auto;transform:none;box-sizing:border-box;padding:10px 18px 0;overflow:hidden;border:0;border-radius:0;background:#ece2c4;box-shadow:none}#vp{position:fixed;z-index:70;color:#17130c;font:500 14px/1.3 system-ui,sans-serif}#vp[hidden]{display:none}#vp b{display:block;font-size:20px;line-height:1.25}#vp i{display:block;margin-top:6px;font-style:normal;font-weight:700;color:#b3261e}body.eyes #hTop{align-items:center}body.eyes #hTop h2{font-size:18px}body.eyes #hNo{font-size:11px;line-height:1.2}body.eyes #hSec{font-size:24px}body.eyes #hBar{height:4px;margin:5px 0}body.eyes #hClues li{font-size:14px;line-height:1.3;color:#17130c}body.eyes #hClues li:not(:last-child){display:none}body.eyes #hAct{position:fixed;left:-999px}@media(min-width:500px){#vp{font-size:18px}#vp b{font-size:27px}body.eyes :is(#hHud,#vp){padding:14px 26px 0}body.eyes #hTop h2{font-size:24px}body.eyes #hSec{font-size:30px}body.eyes #hClues li{font-size:18px}body.eyes #hMsg{font-size:17px}}',
    hook: ['<script>window.LOAD=', "<script>try{localStorage.setItem('freoport.detail','low')}catch{}</script>"],
    tail: cab(`lx:0,ly:0,z:0,left:0,t:0,$:(i)=>document.getElementById(i),
      set(n,v){this[n]=v},
      start(){const s=this.$('sfxBtn');if(!this.heard&&s){this.heard=true;if(s.getAttribute('aria-pressed')!=='true')s.click()}
        for(const q of['#hNext','#hDlg [data-do=start]','#huntGo']){const b=document.querySelector(q);if(b&&b.getClientRects().length){this.soon=false;b.click();return}}
        if(!window.HUNT?.on)this.soon=true},
      zoom(f){if(window.HUNT?.on&&HUNT.phase==='play')zoomAt(f)},
      find(){const g=window.HUNT;if(g?.phase==='show'||!g?.on)return this.start();if(g.phase!=='play')return;g.tap(W/2,H/2);const m=this.$('hMsg');
        if(/in the way/.test(m.textContent)&&!m.hidden){m.textContent='Something is in the way. The view is turning, so try again.';this.left=.9}},
      get(){const n=performance.now(),dt=Math.min(.05,(n-this.t)/1000);this.t=n;const g=window.HUNT,on=!!g?.on,play=on&&g.phase==='play';if(this.$('hAim'))this.$('hAim').hidden=!play;
        if(play){const f=(v)=>Math.sign(v)*Math.abs(v)**1.6*Math.max(W,H)*.85*dt;if(this.lx||this.ly){const a=unP(W/2,H/2),b=unP(W/2+f(this.lx),H/2+f(this.ly));cam.x+=b[0]-a[0];cam.y+=b[1]-a[1]}
          if(this.z)zoomAt(Math.exp(this.z*dt*1.7));if(this.left>0){const r=Math.min(this.left,dt*1.8);this.left-=r;rotate(r)}}else this.left=0;
        this.say(on);return{on}},
      say(on){let p=this.$('vp');const h=this.$('hHud');if(!p){p=document.body.appendChild(document.createElement('div'));p.id='vp'}if(h&&!this.told){this.told=1;h.getBoundingClientRect=()=>new DOMRect(0,0,W,H*.05)}
        p.hidden=!!(on&&h&&!h.hidden);if(p.hidden)return;const ready=this.$('huntReady'),t=on&&this.$('hTot')?[this.$('hTitle').textContent,this.$('hTot').textContent,'Press Start to hunt again']:['Freo Hunt','Find five Fremantle landmarks and locals before the clock runs out.',ready&&!ready.hidden?'Press Start':'Loading '+(this.$('ldPc')?.textContent||'')],s=t.join('|');
        if(s!==this.said){this.said=s;p.innerHTML='<b></b><span></span><i></i>';t.forEach((x,i)=>p.children[i].textContent=x)}}`) + "{document.body.classList.add('eyes');__cab.say();const k=(d)=>(e)=>{const z={Equal:1,Minus:-1}[e.code];if(z)window.__cab.z=d?z:0};addEventListener('keydown',k(1),true);addEventListener('keyup',k(0),true);addEventListener('portready',()=>window.__cab.soon&&window.__cab.start())}" },
  tinselpatrol: { from: 'https://tinselpatrol.com' },
  stuckinline: { from: 'https://stuckinline.com', net: 'wss://stuckinline.com', live: 1 },
  sugarbrickroad: { from: 'https://sugarbrickroad.com', // the Camera button: play with your face, or press again to go back to the stick
    tail: cab(`get(){return null},camera(){const G=window.__sbr,$=(i)=>document.getElementById(i);if(!G)return;
      if(G.S.phase==='setup'||(G.S.mode==='face'&&document.body.classList.contains('game')))$('sTouch').click();else $('bCam').click()}`) },
  baublesmash: { from: 'https://baublesmash.com' },
  pumpkinsmash: { from: 'https://pumpkinsmash.me' },
  santaputt: { from: 'https://santaputt.com' },
  sausagesizzlehero: { from: 'https://sausagesizzlehero.com' },
  striketris: { from: 'https://striketris.com', // the gun on its rails walks at part speed too, through the value the game's own thumb stick sets
    hook: ['<script type="module" src="', `<script type="module">import {TouchControls as C} from './src/touch.js';Object.defineProperty(C.prototype,'move',{set(v){window.__walk=v;Object.defineProperty(this,'move',{value:v,writable:true})}})</script>`],
    tail: cab(`set(){},get(){return{on:document.body.dataset.mode==='play'}}`) },
  crossfaderhero: { from: 'https://crossfaderhero.com', tail: cab(`
    start(){const all=()=>[...document.querySelectorAll('button')].filter(b=>b.offsetWidth&&!b.disabled),n=document.querySelector('input[placeholder*=flyer]');if(n&&!n.value)all().find(b=>/suggest/i.test(b.textContent))?.click();setTimeout(()=>{const v=all(),t=r=>v.find(b=>r.test(b.textContent)),x=t(/skip/i)||t(/go to the decks|enter|start|let.s go|set up|continue|save|done|got it/i);if(x)return x.click();},120)},set(){},get(){return{on:false}}`) },
  lanparty1998: { from: 'https://lanparty1998.com', net: 'wss://room.lanparty1998.com https://room.lanparty1998.com', cdn: 'https://cdn.emulatorjs.org' },
  shaperush: { from: 'https://shaperush.me' },
  shaperecall: { from: 'https://shaperush.me', home: 'recall/' },
  doodleduel: { from: 'https://doodleduel.me' },
  tiltrally: { from: 'https://tiltrally.com', css: '#left,#right,#tiltBtn{display:none!important}', // steered through the game's own tilt steering. The phone's real tilt is kept out
    hook: ['<script src="game.js', "<script>addEventListener('deviceorientation',(e)=>{if(e.isTrusted)e.stopImmediatePropagation()},true);if(window.DeviceOrientationEvent?.requestPermission)DeviceOrientationEvent.requestPermission=async()=>'granted'</script>"],
    tail: cab(`$:(i)=>document.getElementById(i),v:0,
    set(n,v){if(n==='brake'){const d=v>.3;if(d!==!!this.b){this.b=d;dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:'Space',key:' ',bubbles:true}))}return}
      this.v=v;if(/off/.test(this.$('tiltBtn').textContent))this.$('tiltBtn').click();const g=v*22,a=screen.orientation?.angle||window.orientation||0;dispatchEvent(Object.assign(new Event('deviceorientation'),{gamma:g,beta:a===90?g:-g}))},
    get(){const h=(i)=>this.$(i).classList.contains('hidden');return{on:!h('speed')&&h('pause')&&h('over'),speed:Math.min(1,parseInt(this.$('speed').textContent)/190)||0,steer:this.v}}`) },
  kickflipcity: { from: 'https://www.kickflipcity.com', css: '#pad{display:none!important}', // the skateboard steers, so the on-screen pad is not needed. Kick and Jump stay on the screen too
    tail: cab(`set(){},get(){const S=window.KFC?.S;return{on:!document.getElementById('hud').hidden,air:S?.mode==='air'}}`) },
  tablahero: { from: 'https://tablahero.com' },
  jingleflip: { from: 'https://jingleflip.com' },
  breakdancehero: { from: 'https://breakdancehero.com' },
};
// Games made for a cabinet, kept in public/cab. Their sounds come from the game they are based on
const HERE = {
  'hornetbay-arcade': { dir: '/cab/hornetbay/', music: 'https://www.hornetbay.com/audio/hornet-bay-anthem.mp3', sfx: 'https://www.hornetbay.com/sfx/' },
  'ranairwing-arcade': { dir: '/cab/ranairwing/', music: 'https://ranairwing.com/assets/theme.mp3' },
  'flykaitak-arcade': { dir: '/cab/flykaitak/', sfx: 'https://flykaitak.com/assets/radio/' },
  'crossfaderhero-arcade': { dir: '/cab/crossfaderhero/' },
};
async function here(u, slug, file, req, env) {
  const g = HERE[slug], snd = file.startsWith('sfx/') && !file.includes('..') ? g.sfx && g.sfx + file.slice(4) : file === 'music.mp3' ? g.music : '', h = new Headers();
  if (req.headers.get('range')) h.set('range', req.headers.get('range'));
  const r = snd ? await fetch(snd, { headers: h }) : await env.ASSETS.fetch(new Request(new URL(g.dir + file, u))), out = new Headers();
  for (const k of ['content-type', 'cache-control', 'etag', 'accept-ranges', 'content-range', 'content-length']) if (r.headers.get(k) && !(k === 'content-length' && (!file || r.headers.get('content-encoding')))) out.set(k, r.headers.get(k));
  out.set('x-content-type-options', 'nosniff'); out.set('x-robots-tag', 'noindex'); out.set('content-security-policy', csp({}));
  return new Response(file ? r.body : (await r.text()).replace('<head>', `<head><script src="/bridge.js" data-g="${slug}"></script>`), { status: r.status, headers: out });
}
const csp = ({ net, cdn = '' }) => `default-src 'self' data: blob:; script-src 'self' 'unsafe-inline' 'unsafe-eval' blob: https://cdnjs.cloudflare.com ${cdn}; style-src 'self' ${cdn} 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; img-src 'self' data: blob: https:; connect-src 'self' data: blob:${net ? ' ' + net : ''} ${cdn}; frame-ancestors 'self'; base-uri 'none'; worker-src 'self' blob:; form-action 'none'`;
export async function play(req, env) {
  const u = new URL(req.url), [, , slug, ...rest] = u.pathname.split('/'), g = PLAY[slug];
  if (HERE[slug] && (req.method === 'GET' || req.method === 'HEAD')) return here(u, slug, rest.join('/'), req, env);
  if (!g || !u.pathname.startsWith(`/g/${slug}/`)) return new Response('Not found', { status: 404 });
  if (req.method !== 'GET' && req.method !== 'HEAD') return Response.json({ error: 'The arcade does not send scores' }, { status: 405 });
  if (rest[0] === 'metrics') return new Response(null, { status: 204 }); // visit counts stay on the games' own sites
  const h = new Headers();
  for (const k of ['accept', 'range', 'if-none-match', 'if-modified-since']) if (req.headers.get(k)) h.set(k, req.headers.get(k));
  const r = await fetch(`${g.from}/${rest.join('/') || g.home || ''}${u.search}`, { method: req.method, headers: h }), type = r.headers.get('content-type') || '';
  const out = new Headers();
  for (const k of ['content-type', 'cache-control', 'etag', 'last-modified', 'accept-ranges', 'content-range']) if (r.headers.get(k)) out.set(k, r.headers.get(k));
  out.set('x-content-type-options', 'nosniff'); out.set('x-robots-tag', 'noindex'); out.set('content-security-policy', csp(g));
  const P = `/g/${slug}/`;
  if (type.startsWith('text/html')) return new Response(page(await r.text(), slug), { status: r.status, headers: out });
  if (type.startsWith('text/css')) return new Response(mouse(await r.text()).replace(/url\((['"]?)\/(?!\/)/g, `url($1${P}`), { status: r.status, headers: out });
  if (r.headers.get('content-length') && !r.headers.get('content-encoding')) out.set('content-length', r.headers.get('content-length'));
  return new Response(r.body, { status: r.status, headers: out });
}
// Touch-only layouts are switched off: the cabinet is the controller, on a phone too
const mouse = (s) => s.replace(/\((?:any-)?pointer:\s*coarse\)|\((?:any-)?hover:\s*none\)/g, '(max-width:0px)')
  .replace(/\((?:any-)?pointer:\s*fine\)|\((?:any-)?hover:\s*hover\)/g, '(min-width:0px)');
// Arcade machines have no pause, so the games' own pause buttons are hidden. Start still resumes one that paused itself
const NOPAUSE = '<style>button:is([aria-label^="Pause" i],[id^="pause" i],#tMenu):not(#amp-pause,#demoControl){display:none!important}</style>';
export function page(html, slug) {
  const { hook, tail, pad, live, css } = PLAY[slug];
  html = mouse(html).replace(/<script[^>]*src="[^"]*(?:googletagmanager\.com|sea\.marcusholmes\.me|cloudflareinsights\.com|\/metrics\/)[^"]*"[^>]*>\s*<\/script>/g, '')
    .replace(/(\s(?:src|href|poster)=)(["'])\/(?!\/)/g, `$1$2/g/${slug}/`)
    .replace(/<head(?:\s[^>]*)?>/i.test(html) ? /<head(?:\s[^>]*)?>/i : /<html[^>]*>/i, (m) => `${m}<script src="/bridge.js" data-g="${slug}"${pad ? ' data-pad' : ''}${live ? ` data-live="${new URL(PLAY[slug].from).host}"` : ''}></script>${NOPAUSE}`)
    .replace(/(<script type="importmap">)([\s\S]*?)(<\/script>)/g, (m, a, b, c) => a + b.replace(/:(\s*)"\/(?!\/)/g, `:$1"/g/${slug}/`) + c)
    .replace(/\bimport\((['"])\/(?!\/)/g, `import($1/g/${slug}/`);
  html = html.replace(/<style[^>]*>[\s\S]*?<\/style>/gi, (m) => m.replace(/url\((['"]?)\/(?!\/|g\/)/g, `url($1/g/${slug}/`));
  if (css) html = html.replace(/<\/head>/i, (m) => `<style>${css}</style>${m}`);
  if (tail) html = html.replace(/<\/body>(?![\s\S]*<\/body>)/i, (m) => `<script>${tail}</script>${m}`);
  if (hook) html = html.replace(hook[0], () => hook[1] + (hook[2] ? '' : hook[0]));
  return html;
}
