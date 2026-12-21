import { createActivityStore, EVENTS } from '../recruiter-fit/activity.mjs';
try { process.loadEnvFile('.env'); } catch (error) { if (error.code !== 'ENOENT') throw error; }
try {
  const rows = await createActivityStore({ url: process.env.UPSTASH_REDIS_REST_URL, token: process.env.UPSTASH_REDIS_REST_TOKEN }).read();
  console.log('Portfolio activity · last 90 days, up to 10,000 events · times in Malta');
  console.log('Page views include reloads and your own visits; these are not unique people.');
  console.table(EVENTS.map(event => ({ event, count: rows.filter(row => row.event === event).length })));
  const time = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Malta', dateStyle: 'medium', timeStyle: 'medium' });
  console.table(rows.slice(-100).reverse().map(row => ({ time: time.format(new Date(row.at)), event: row.event })));
} catch { console.error('Could not read activity. Check the Redis credentials in .env and your connection.'); process.exitCode = 1; }
