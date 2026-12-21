import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFitServer, validateBrief } from './server.mjs';
import evidence from './public-evidence.json' with { type: 'json' };

const JOB = 'We need someone to coordinate operational projects and deliver AI tools with documentation, stakeholder management and user training.';
const valid = () => ({ summary: 'There is documented operational delivery experience.', matches: [{ requirement: 'coordinate operational projects', connection: 'The CV documents cross-market operational project coordination.', evidence_ids: [evidence[0].id] }], gaps: [{ requirement: 'Team leadership', clarification: 'Direct line management is not documented.' }], interview_questions: ['How did you coordinate delivery?', 'What did you build personally?', 'How did you support adoption?'] });
const providerResponse = brief => new Response(JSON.stringify({ stop_reason: 'end_turn', content: [{ type: 'text', text: JSON.stringify(brief) }] }), { status: 200 });
async function fixture(t, options = {}) {
  const server = await createFitServer({ evidenceRecords: evidence, apiKey: 'test-secret-never-send-to-browser', fetchImpl: async () => providerResponse(valid()), ...options });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => { server.close(resolve); server.closeAllConnections(); }));
  const base = `http://127.0.0.1:${server.address().port}`;
  return { base, post: (jobDescription = JOB, extra = {}) => fetch(`${base}/api/fit`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ jobDescription }), ...extra }) };
}

test('evidence preserves project limitations and excludes contacts/author instructions', () => {
  assert.ok(evidence.length > 20);
  assert.equal(new Set(evidence.map(e => e.id)).size, evidence.length);
  assert.ok(evidence.some(e => e.text.includes('AI extraction and scheduled delivery remained disabled')));
  assert.ok(evidence.some(e => e.text.includes('136 automated tests')));
  assert.ok(!evidence.some(e => e.text.includes('domenico.moschitto9@gmail.com')));
  assert.ok(!evidence.some(e => e.text.includes('Context for the résumé-writing LLM')));
});

test('valid brief gets only server-owned source links and exact excerpts', async t => {
  let request, destination, headers;
  const app = await fixture(t, { fetchImpl: async (url, options) => { destination = url; headers = options.headers; request = JSON.parse(options.body); return providerResponse(valid()); } });
  const response = await app.post(); assert.equal(response.status, 200);
  const brief = await response.json();
  assert.equal(brief.matches[0].evidence[0].text, evidence[0].text);
  assert.equal(brief.matches[0].evidence[0].url, `/evidence#${evidence[0].id}`);
  assert.equal(destination, 'https://api.anthropic.com/v1/messages');
  assert.equal(headers['anthropic-version'], '2023-06-01');
  assert.equal(headers['x-api-key'], 'test-secret-never-send-to-browser');
  assert.equal(request.output_config.format.type, 'json_schema');
  assert.ok(!/maxItems/.test(JSON.stringify(request.output_config.format.schema)));
  assert.ok(request.system[0].text.includes('not documented'));
  assert.ok(!JSON.stringify(brief).includes('test-secret'));
});

test('unrelated roles can return zero matches', () => {
  assert.equal(validateBrief({ ...valid(), matches: [] }, evidence, JOB).matches.length, 0);
});

test('fabricated citations and job requirements fail validation', async t => {
  const badCitation = valid(); badCitation.matches[0].evidence_ids = ['made-up'];
  assert.throws(() => validateBrief(badCitation, evidence, JOB));
  const fakeRequirement = valid(); fakeRequirement.matches[0].requirement = 'Lead NASA missions';
  const app = await fixture(t, { fetchImpl: async () => providerResponse(fakeRequirement) });
  const response = await app.post(); assert.equal(response.status, 502);
  assert.match((await response.json()).error, /evidence checks/);
});

test('short, whitespace-only, oversized and malformed input never reach provider', async t => {
  let calls = 0;
  const app = await fixture(t, { fetchImpl: async () => { calls++; throw new Error(); } });
  for (const input of ['too short', ' '.repeat(90), 'x'.repeat(12001), null]) assert.equal((await app.post(input)).status, 400);
  assert.equal((await app.post(JOB, { body: 'not json' })).status, 400);
  assert.equal((await app.post('x'.repeat(60000))).status, 413);
  assert.equal(calls, 0);
});

test('credential files, source files and traversal paths are not served', async t => {
  const app = await fixture(t);
  for (const path of ['/.env', '/.gitignore', '/input/Domenico_Moschitto_CV.md', '/recruiter-fit/server.mjs', '/%2e%2e/.env']) {
    const response = await fetch(app.base + path); assert.equal(response.status, 404);
    assert.ok(!(await response.text()).includes('test-secret'));
  }
  const source = await fetch(app.base + '/evidence');
  assert.equal(source.status, 200); assert.ok((await source.text()).includes(`id="${evidence[0].id}"`));
});

test('missing key reports setup status without attempting provider', async t => {
  const app = await fixture(t, { apiKey: '' });
  assert.equal((await app.post()).status, 503);
  assert.deepEqual(await (await fetch(app.base + '/api/health')).json(), { configured: false });
});

test('cross-origin, rebinding, unsupported content and methods are rejected', async t => {
  const app = await fixture(t);
  assert.equal((await app.post(JOB, { headers: { 'Content-Type': 'application/json', Origin: 'https://other.example' } })).status, 403);
  assert.equal((await app.post(JOB, { headers: { 'Content-Type': 'application/json', 'Sec-Fetch-Site': 'cross-site' } })).status, 403);
  assert.equal((await app.post(JOB, { headers: { 'Content-Type': 'text/plain' } })).status, 415);
  assert.equal((await fetch(app.base + '/api/fit')).status, 405);
  // Host manipulation is tested with the native client to avoid fetch's forbidden-header handling.
  const { request } = await import('node:http');
  const code = await new Promise((resolve, reject) => { const req = request(app.base, { headers: { Host: 'attacker.example' } }, res => { res.resume(); resolve(res.statusCode); }); req.on('error', reject); req.end(); });
  assert.equal(code, 403);
});

test('usage limit blocks requests and resets after the time window', async t => {
  let time = 100000;
  const app = await fixture(t, { rateLimit: 1, now: () => time });
  assert.equal((await app.post()).status, 200);
  const limited = await app.post(); assert.equal(limited.status, 429); assert.ok(limited.headers.has('Retry-After'));
  time += 600001; assert.equal((await app.post()).status, 200);
});

test('upstream credential errors are sanitised', async t => {
  const app = await fixture(t, { fetchImpl: async () => new Response('raw private upstream details', { status: 401 }) });
  const response = await app.post(); assert.equal(response.status, 502);
  const body = await response.text(); assert.ok(!body.includes('raw private')); assert.match(body, /not accepted/);
});

test('refusal and incomplete output produce actionable errors', async t => {
  const refusal = await fixture(t, { fetchImpl: async () => new Response(JSON.stringify({ stop_reason: 'refusal', content: [] })) });
  assert.equal((await refusal.post()).status, 422);
  const incomplete = await fixture(t, { fetchImpl: async () => new Response(JSON.stringify({ stop_reason: 'max_tokens', content: [] })) });
  assert.equal((await incomplete.post()).status, 502);
});

test('provider timeout is handled without exposing an exception', async t => {
  const app = await fixture(t, { fetchImpl: async () => { throw new DOMException('private timeout details', 'TimeoutError'); } });
  const response = await app.post(); assert.equal(response.status, 502);
  assert.match((await response.json()).error, /timed out/);
});
