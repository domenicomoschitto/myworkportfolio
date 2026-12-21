import { createActivityStore } from './activity.mjs';
import { createFitServer } from './server.mjs';
import evidence from './public-evidence.json' with { type: 'json' };

// Atomic shared limits: eight attempts per ten minutes and ten per UTC day.
// Only counters are stored; no job descriptions, results or visitor identifiers.
export function createSharedLimit({ url, token, fetchImpl = fetch, now = Date.now }) {
  return async () => {
    const timestamp = now();
    const response = await fetchImpl(url.replace(/\/$/, ''), {
      method: 'POST', signal: AbortSignal.timeout(5000),
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(['EVAL', `local a=redis.call('INCR',KEYS[1]); redis.call('EXPIRE',KEYS[1],1200); local b=redis.call('INCR',KEYS[2]); redis.call('EXPIRE',KEYS[2],172800); if a<=8 and b<=10 then return 1 else return 0 end`, '2', `fit:window:${Math.floor(timestamp / 600000)}`, `fit:day:${Math.floor(timestamp / 86400000)}`]),
    });
    if (!response.ok) throw new Error('Usage protection unavailable');
    const data = await response.json();
    if (data.error || ![0, 1].includes(data.result)) throw new Error('Invalid counter response');
    return data.result === 1;
  };
}

export async function productionHandler(env = process.env) {
  const url = env.UPSTASH_REDIS_REST_URL;
  const token = env.UPSTASH_REDIS_REST_TOKEN;
  const server = await createFitServer({
    apiKey: env.ANTHROPIC_API_KEY,
    model: env.ANTHROPIC_MODEL || 'claude-sonnet-5-5',
    production: true,
    publicOrigin: env.RECRUITER_FIT_ORIGIN || 'https://domenicomoschitto.vercel.app',
    evidenceRecords: evidence,
    recordEvent: createActivityStore({ url, token }).record,
    sharedLimit: url && token ? createSharedLimit({ url, token }) : undefined,
  });
  return server.listeners('request')[0];
}
