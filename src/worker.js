import { gaTag } from './ga.js';
import { play } from './play.js';
import { GAMES, ASKS } from '../arcade/games.js';
import { SITE, keeps } from '../arcade/own.js';
const origin = (g) => new URL(g.url).origin;
// a site may send players on to its www or bare address
const frames = [...new Set(GAMES.flatMap((g) => { const o = origin(g), h = new URL(o).host; return h.startsWith('www.') ? [o, `https://${h.slice(4)}`] : h.split('.').length === 2 ? [o, `https://www.${h}`] : [o]; }))];
const asks = (what) => `${what}=(self ${GAMES.filter((g) => ASKS[g.slug] === what).map((g) => `"${origin(g)}"`).join(' ')})`;
const HEADERS = {
  'content-security-policy': `default-src 'self'; frame-src 'self' ${frames.join(' ')}; media-src 'self' blob:; script-src 'self' https://www.googletagmanager.com; img-src 'self' data: blob: https://*.google-analytics.com https://*.googletagmanager.com; style-src 'self' 'unsafe-inline'; connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com; frame-ancestors 'none'; base-uri 'none'`,
  'x-content-type-options': 'nosniff', 'referrer-policy': 'strict-origin-when-cross-origin',
  'strict-transport-security': 'max-age=31536000', 'permissions-policy': `${asks('camera')}, ${asks('microphone')}, geolocation=()`,
};
// A game's own address, /<slug>: the arcade, opened at that machine, with a title and share picture to match
export function named(html, g) {
  const url = `${SITE.address}/${g.slug}`, name = g.name.replace(/&/g, '&amp;'), title = `${name} at ${SITE.name}, a walk-in 3D arcade`;
  const text = `Play ${name} on its own arcade machine in ${SITE.name}, a walk-in 3D arcade in your browser. Free, ${g.area === 'm' ? 'on phones and computers' : 'on a computer with a keyboard and mouse'}.`;
  const set = (h, k, v) => h.replace(new RegExp(`(<meta (?:name|property)="${k}" content=")[^"]*`), (m, a) => a + v);
  let h = html.replace(/<title>[^<]*/, () => `<title>${title}`).replace(/(<link rel="canonical" href=")[^"]*/, (m, a) => a + url);
  for (const [k, v] of [['description', text], ['og:url', url], ['og:title', title], ['og:description', text], ['twitter:title', title], ['twitter:description', text],
    ...['og:image', 'twitter:image'].map((k) => [k, `${SITE.address}/share/${g.slug}.jpg`]), ...['og:image:alt', 'twitter:image:alt'].map((k) => [k, `The ${name} arcade machine in ${SITE.name}`])]) h = set(h, k, v);
  return h;
}
export default {
  async fetch(req, env) {
    if (new URL(req.url).pathname.startsWith('/g/')) return keeps(new URL(req.url).pathname.split('/')[2].replace(/-arcade$/, '')) ? play(req, env) : new Response('Not found', { status: 404 });
    if (/^\/preview(\.html|\/)?$/.test(new URL(req.url).pathname)) return Response.redirect(new URL('/', req.url), 302); // the preview became the arcade
    const u = new URL(req.url), slug = u.pathname.slice(1).replace(/\/$/, '').toLowerCase(), game = GAMES.find((g) => g.slug === slug);
    if (game && u.pathname !== `/${slug}`) return Response.redirect(new URL(`/${slug}${u.search}`, u), 301);
    const asset = await env.ASSETS.fetch(game ? new Request(new URL('/', u), { headers: req.headers }) : req);
    const res = game && asset.ok ? new Response(named(await asset.text(), game), { headers: [...asset.headers].filter(([k]) => !/^(etag|content-length|last-modified)$/i.test(k)) }) : new Response(asset.body, asset);
    for (const [k, v] of Object.entries(HEADERS)) res.headers.set(k, v);
    const tag = res.headers.get('content-type')?.startsWith('text/html') && gaTag(env.GA_ID);
    return tag ? new HTMLRewriter().on('head', { element(e) { e.append(tag, { html: true }); } }).transform(res) : res;
  },
};
