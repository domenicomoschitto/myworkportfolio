import { createActivityStore } from '../recruiter-fit/activity.mjs';

const PUBLIC_EVENTS = new Set(['portfolio_view', 'fit_page_view', 'fit_started']);
export function createActivityHandler(env = process.env, store = createActivityStore({ url: env.UPSTASH_REDIS_REST_URL, token: env.UPSTASH_REDIS_REST_TOKEN })) {
  return async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    const finish = status => { res.statusCode = status; res.end(); };
    if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return finish(405); }
    if (req.headers.origin !== (env.RECRUITER_FIT_ORIGIN || 'https://domenicomoschitto.vercel.app') || req.headers['sec-fetch-site'] === 'cross-site') return finish(403);
    if (req.headers['content-type']?.split(';')[0].trim().toLowerCase() !== 'application/json') return finish(415);
    let payload;
    try {
      if (req.body !== undefined) {
        const body = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
        if (Buffer.byteLength(body) > 128) return finish(413);
        payload = JSON.parse(body);
      } else {
        let body = '';
        for await (const chunk of req) { body += chunk.toString(); if (Buffer.byteLength(body) > 128) return finish(413); }
        payload = JSON.parse(body);
      }
    } catch { return finish(400); }
    if (!payload || Object.keys(payload).length !== 1 || !PUBLIC_EVENTS.has(payload.event)) return finish(400);
    try { await store.record(payload.event); return finish(204); }
    catch { return finish(503); }
  };
}
export default createActivityHandler();
