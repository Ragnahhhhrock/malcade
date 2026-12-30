import { gaTag } from './ga.js';
import { play } from './play.js';
import { GAMES, ASKS } from '../arcade/games.js';
const origin = (g) => new URL(g.url).origin;
// a site may send players on to its www or bare address
const frames = [...new Set(GAMES.flatMap((g) => { const o = origin(g), h = new URL(o).host; return h.startsWith('www.') ? [o, `https://${h.slice(4)}`] : h.split('.').length === 2 ? [o, `https://www.${h}`] : [o]; }))];
const asks = (what) => `${what}=(self ${GAMES.filter((g) => ASKS[g.slug] === what).map((g) => `"${origin(g)}"`).join(' ')})`;
const HEADERS = {
  'content-security-policy': `default-src 'self'; frame-src 'self' ${frames.join(' ')}; media-src 'self' blob:; script-src 'self' https://www.googletagmanager.com; img-src 'self' data: blob: https://*.google-analytics.com https://*.googletagmanager.com; style-src 'self' 'unsafe-inline'; connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com; frame-ancestors 'none'; base-uri 'none'`,
  'x-content-type-options': 'nosniff', 'referrer-policy': 'strict-origin-when-cross-origin',
  'strict-transport-security': 'max-age=31536000', 'permissions-policy': `${asks('camera')}, ${asks('microphone')}, geolocation=()`,
};
export default {
  async fetch(req, env) {
    if (new URL(req.url).pathname.startsWith('/g/')) return play(req);
    if (/^\/preview(\.html|\/)?$/.test(new URL(req.url).pathname)) return Response.redirect(new URL('/', req.url), 302); // the preview became the arcade
    const asset = await env.ASSETS.fetch(req), res = new Response(asset.body, asset);
    for (const [k, v] of Object.entries(HEADERS)) res.headers.set(k, v);
    const tag = res.headers.get('content-type')?.startsWith('text/html') && gaTag(env.GA_ID);
    return tag ? new HTMLRewriter().on('head', { element(e) { e.append(tag, { html: true }); } }).transform(res) : res;
  },
};
