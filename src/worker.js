import { gaTag } from './ga.js';
const HEADERS = {
  'content-security-policy': "default-src 'self'; script-src 'self' https://www.googletagmanager.com; img-src 'self' data: https://*.google-analytics.com https://*.googletagmanager.com; style-src 'self' 'unsafe-inline'; connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com; frame-ancestors 'none'; base-uri 'none'",
  'x-content-type-options': 'nosniff', 'referrer-policy': 'strict-origin-when-cross-origin',
  'strict-transport-security': 'max-age=31536000', 'permissions-policy': 'camera=(), microphone=(), geolocation=()',
};
export default {
  async fetch(req, env) {
    const asset = await env.ASSETS.fetch(req), res = new Response(asset.body, asset);
    for (const [k, v] of Object.entries(HEADERS)) res.headers.set(k, v);
    const tag = res.headers.get('content-type')?.startsWith('text/html') && gaTag(env.GA_ID);
    return tag ? new HTMLRewriter().on('head', { element(e) { e.append(tag, { html: true }); } }).transform(res) : res;
  },
};
