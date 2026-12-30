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
  jingleflip: { from: 'https://jingleflip.com' },
  breakdancehero: { from: 'https://breakdancehero.com' },
};
const CSP = "default-src 'self' data: blob:; script-src 'self' 'unsafe-inline' 'unsafe-eval' blob: https://cdnjs.cloudflare.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; img-src 'self' data: blob: https:; connect-src 'self' data: blob:; frame-ancestors 'self'; base-uri 'none'; form-action 'none'";
export async function play(req) {
  const u = new URL(req.url), [, , slug, ...rest] = u.pathname.split('/'), g = PLAY[slug];
  if (!g || !u.pathname.startsWith(`/g/${slug}/`)) return new Response('Not found', { status: 404 });
  if (req.method !== 'GET' && req.method !== 'HEAD') return Response.json({ error: 'The arcade does not send scores' }, { status: 405 });
  const h = new Headers();
  for (const k of ['accept', 'range', 'if-none-match', 'if-modified-since']) if (req.headers.get(k)) h.set(k, req.headers.get(k));
  const r = await fetch(`${g.from}/${rest.join('/')}${u.search}`, { method: req.method, headers: h }), type = r.headers.get('content-type') || '';
  const out = new Headers();
  for (const k of ['content-type', 'cache-control', 'etag', 'last-modified', 'accept-ranges', 'content-range']) if (r.headers.get(k)) out.set(k, r.headers.get(k));
  out.set('x-content-type-options', 'nosniff'); out.set('x-robots-tag', 'noindex'); out.set('content-security-policy', CSP);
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
  const { hook } = PLAY[slug];
  html = mouse(html).replace(/<script[^>]*src="[^"]*(?:googletagmanager\.com|sea\.marcusholmes\.me)[^"]*"[^>]*>\s*<\/script>/g, '')
    .replace(/(\s(?:src|href|poster)=)(["'])\/(?!\/)/g, `$1$2/g/${slug}/`)
    .replace(/<head[^>]*>/i, (m) => `${m}<script src="/bridge.js" data-g="${slug}"></script>`);
  if (hook) html = html.replace(hook[0], () => hook[1] + (hook[2] ? '' : hook[0]));
  return html;
}
