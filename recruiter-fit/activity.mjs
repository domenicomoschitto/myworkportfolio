// Anonymous, bounded activity history. Never pass request data to this module.
export const EVENTS = ['portfolio_view', 'fit_page_view', 'fit_started', 'fit_requested', 'fit_generated', 'fit_failed'];
export const ACTIVITY_KEY = 'portfolio:activity:v1';
export const RETENTION_MS = 90 * 86400000;

export function createActivityStore({ url, token, fetchImpl = fetch, now = Date.now } = {}) {
  async function command(body) {
    if (!url || !token) throw new Error('Activity storage is not configured.');
    const response = await fetchImpl(url.replace(/\/$/, ''), {
      method: 'POST', signal: AbortSignal.timeout(3000),
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!response.ok) throw new Error('Activity storage unavailable.');
    const data = await response.json();
    if (data.error || data.result === undefined) throw new Error('Activity storage unavailable.');
    return data.result;
  }
  return {
    async record(event) {
      if (!EVENTS.includes(event)) throw new Error('Unknown activity event.');
      const timestamp = now();
      // Atomic insertion, expiry, pruning and a global daily cap (no IP tracking).
      return command(['EVAL', `local n=redis.call('INCR',KEYS[2]); redis.call('EXPIRE',KEYS[2],172800); if n>2000 then return 0 end; redis.call('ZREMRANGEBYSCORE',KEYS[1],'-inf',ARGV[1]); redis.call('ZADD',KEYS[1],ARGV[2],ARGV[3]); redis.call('ZREMRANGEBYRANK',KEYS[1],0,-10001); redis.call('EXPIRE',KEYS[1],7776000); return 1`, '2', ACTIVITY_KEY, `portfolio:activity:cap:${Math.floor(timestamp / 86400000)}`, String(timestamp - RETENTION_MS), String(timestamp), JSON.stringify({ event, at: new Date(timestamp).toISOString(), nonce: crypto.randomUUID() })]);
    },
    async read() {
      const rows = await command(['ZRANGEBYSCORE', ACTIVITY_KEY, String(now() - RETENTION_MS), '+inf']);
      if (!Array.isArray(rows)) throw new Error('Invalid activity history.');
      return rows.map(row => { const { event, at } = JSON.parse(row); return { event, at }; });
    },
  };
}
