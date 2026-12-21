import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createActivityHandler } from '../api/activity.mjs';
import { createActivityStore, RETENTION_MS } from './activity.mjs';
import { createFitServer } from './server.mjs';

const origin = 'https://portfolio.example';
function response() { return { setHeader() {}, end() {} }; }
test('public activity endpoint rejects reads, foreign origins and arbitrary data', async () => {
  const events = [];
  const handler = createActivityHandler({ RECRUITER_FIT_ORIGIN: origin }, { record: async e => events.push(e) });
  const base = { method: 'POST', headers: { origin, 'content-type': 'application/json' }, body: { event: 'portfolio_view' } };
  for (const [override, expected] of [
    [{ method: 'GET' }, 405],
    [{ headers: { origin: 'https://evil.example', 'content-type': 'application/json' } }, 403],
    [{ headers: { 'content-type': 'application/json' } }, 403],
    [{ body: { event: 'fit_generated' } }, 400],
    [{ body: { event: 'portfolio_view', jobDescription: 'private' } }, 400],
    [{ body: 'x'.repeat(129) }, 413],
    [{ body: '{' }, 400],
    [{}, 204],
  ]) { const res = response(); await handler({ ...base, ...override }, res); assert.equal(res.statusCode, expected); }
  assert.deepEqual(events, ['portfolio_view']);
});

test('storage timestamps events on the server and limits retention and history size', async () => {
  const commands = [];
  const now = 1800000000000;
  const store = createActivityStore({ url: 'https://redis.example', token: 'secret', now: () => now, fetchImpl: async (_, options) => {
    const command = JSON.parse(options.body); commands.push(command);
    return Response.json({ result: command[0] === 'EVAL' ? 1 : [JSON.stringify({ event: 'portfolio_view', at: new Date(now).toISOString(), nonce: 'event-only' })] });
  } });
  await store.record('portfolio_view');
  const command = commands[0];
  assert.equal(command[5], String(now - RETENTION_MS));
  assert.match(command[1], /-10001/);
  assert.match(command[1], /n>2000/);
  assert.deepEqual(Object.keys(JSON.parse(command[7])).sort(), ['at', 'event', 'nonce']);
  assert.deepEqual(await store.read(), [{ event: 'portfolio_view', at: new Date(now).toISOString() }]);
  await assert.rejects(store.record('arbitrary'));
});

test('fit outcomes are recorded server-side and analytics outages do not break generation', async () => {
  for (const failTracking of [false, true]) {
    const events = [];
    const server = await createFitServer({ apiKey: 'test', evidenceRecords: [], recordEvent: async e => { events.push(e); if (failTracking) throw new Error('offline'); }, fetchImpl: async () => Response.json({ stop_reason: 'end_turn', content: [{ type: 'text', text: JSON.stringify({ summary: 'Discussion brief.', matches: [], gaps: [], interview_questions: ['One?', 'Two?', 'Three?'] }) }] }) });
    const handler = server.listeners('request')[0];
    let status;
    const res = { setHeader() {}, writeHead(s) { status = s; }, end() {} };
    await handler({ method: 'POST', url: '/api/fit', headers: { host: 'localhost', 'content-type': 'application/json' }, body: { jobDescription: 'Coordinate operational projects and support teams with documentation, training and stakeholder management.' } }, res);
    assert.equal(status, 200);
    assert.deepEqual(events, ['fit_requested', 'fit_generated']);
  }
});
