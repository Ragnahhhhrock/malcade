// Serves a game under /g/<slug>/ so its cabinet's controls can drive it. Nothing on the game's own site changes.
// Read only: scores and visit counts are not sent from here.
const cab = (body) => `window.__cab={${body}};`;
export const PLAY = {
  outbackrun: { from: 'https://outbackrun.com', hook: ["document.getElementById('btn-start').addEventListener('click'", cab(`
    set(n,v){if(n==='steer')input.steerTarget=v;else input[n]=v},
    get(){return{on:gameState==='playing',speed:player.speed/player.maxSpeed||0,steer:input.steer,off:player.offroadTime>0,gear:player.gear}}`)] },
  ranairwing: { from: 'https://ranairwing.com', hook: ['function controls(dt){', cab(`p:0,r:0,y:0,flown:false,
    set(n,v){if(n==='thr')ac.thr=v;else this[n]=v},
    start(){$('bCat').click();setCam('cockpit');setUi(true);this.flown=true},
    get(){const f=new V3(0,0,-1).applyQuaternion(ac.q),r=new V3(1,0,0).applyQuaternion(ac.q);return{on:this.flown&&ac.pilot,air:ac.mode==='air',nose:f.y,wing:r.y,rpm:ac.rpm,thr:ac.thr,cat:ac.launching,crash:!!ac.crashed}}`)
    + 'function controls(dt){const M=window.__cab;if(M.flown&&ac.pilot){const e=(v,t,r)=>v+Math.max(-r*dt,Math.min(r*dt,t-v));ac.stick.p=e(ac.stick.p,M.p,4);ac.stick.r=e(ac.stick.r,M.r,5);ac.stick.y=e(ac.stick.y,M.y,4);ac.rpm+=Math.max(-.5*dt,Math.min(.4*dt,ac.thr-ac.rpm));return}', true] },
  bubblebauble: { from: 'https://bubblebauble.com', hook: ["$('play').onclick=", cab(`
    set(n,v){if(n==='aim'&&state==='play'&&!demo&&!paused)aim=MINA+(MAXA-MINA)*(v+1)/2},
    get(){return{on:state==='play'&&!demo}}`)] },
  handbrakehero: { from: 'https://handbrakehero.com', hook: ['const K={};let TOUCH=false', cab(`
    set(n,v){if(n==='steer')K.tax=v;else if(n==='gas')K.ArrowUp=v>.3?1:0;else if(n==='brake')K.ArrowDown=v>.3?1:0;else if(n==='hand')K.Space=v>.5?1:0},
    get(){return{on:state==='run',speed:Math.min(1,car.vf/60),steer:K.tax||0,off:Math.abs(car.sd)>7,slide:K.Space?1:0}}`)] },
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
  findbarry: { from: 'https://findbarry.30products30days.com' },
  tinselpatrol: { from: 'https://tinselpatrol.com' },
  stuckinline: { from: 'https://stuckinline.com', net: 'wss://stuckinline.com', live: 1 },
  sugarbrickroad: { from: 'https://sugarbrickroad.com', // the Camera button: play with your face, or press again to go back to the stick
    tail: cab(`get(){return null},camera(){const G=window.__sbr,$=(i)=>document.getElementById(i);if(!G)return;
      if(G.S.phase==='setup'||(G.S.mode==='face'&&document.body.classList.contains('game')))$('sTouch').click();else $('bCam').click()}`) },
  baublesmash: { from: 'https://baublesmash.com' },
  pumpkinsmash: { from: 'https://pumpkinsmash.me' },
  santaputt: { from: 'https://santaputt.com' },
  sausagesizzlehero: { from: 'https://sausagesizzlehero.com' },
  striketris: { from: 'https://striketris.com' },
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
const csp = ({ net, cdn = '' }) => `default-src 'self' data: blob:; script-src 'self' 'unsafe-inline' 'unsafe-eval' blob: https://cdnjs.cloudflare.com ${cdn}; style-src 'self' ${cdn} 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; img-src 'self' data: blob: https:; connect-src 'self' data: blob:${net ? ' ' + net : ''} ${cdn}; frame-ancestors 'self'; base-uri 'none'; worker-src 'self' blob:; form-action 'none'`;
export async function play(req) {
  const u = new URL(req.url), [, , slug, ...rest] = u.pathname.split('/'), g = PLAY[slug];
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
export function page(html, slug) {
  const { hook, tail, pad, live, css } = PLAY[slug];
  html = mouse(html).replace(/<script[^>]*src="[^"]*(?:googletagmanager\.com|sea\.marcusholmes\.me|cloudflareinsights\.com|\/metrics\/)[^"]*"[^>]*>\s*<\/script>/g, '')
    .replace(/(\s(?:src|href|poster)=)(["'])\/(?!\/)/g, `$1$2/g/${slug}/`)
    .replace(/<head[^>]*>/i, (m) => `${m}<script src="/bridge.js" data-g="${slug}"${pad ? ' data-pad' : ''}${live ? ` data-live="${new URL(PLAY[slug].from).host}"` : ''}></script>`)
    .replace(/(<script type="importmap">)([\s\S]*?)(<\/script>)/g, (m, a, b, c) => a + b.replace(/:(\s*)"\/(?!\/)/g, `:$1"/g/${slug}/`) + c)
    .replace(/\bimport\((['"])\/(?!\/)/g, `import($1/g/${slug}/`);
  html = html.replace(/<style[^>]*>[\s\S]*?<\/style>/gi, (m) => m.replace(/url\((['"]?)\/(?!\/|g\/)/g, `url($1/g/${slug}/`));
  if (css) html = html.replace(/<\/head>/i, (m) => `<style>${css}</style>${m}`);
  if (tail) html = html.replace(/<\/body>(?![\s\S]*<\/body>)/i, (m) => `<script>${tail}</script>${m}`);
  if (hook) html = html.replace(hook[0], () => hook[1] + (hook[2] ? '' : hook[0]));
  return html;
}
