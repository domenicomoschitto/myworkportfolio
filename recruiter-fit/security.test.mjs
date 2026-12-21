import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createFitServer } from './server.mjs';
import { checkPublicSecrets } from '../scripts/check-public-secrets.mjs';

test('production rejects missing origins, misleading content types and extra fields before consuming quota', async () => {
  let calls = 0;
  const origin = 'https://portfolio.example';
  const server = await createFitServer({ apiKey: 'test', production: true, publicOrigin: origin, evidenceRecords: [], sharedLimit: async () => { calls++; return true; } });
  const handler = server.listeners('request')[0];
  const jobDescription = 'Coordinate operational projects and support teams with documentation, training and stakeholder management.';
  for (const [headers, body, expected] of [
    [{ 'content-type': 'application/json' }, { jobDescription }, 403],
    [{ origin: 'null', 'content-type': 'application/json' }, { jobDescription }, 403],
    [{ origin, 'content-type': 'application/jsonp' }, { jobDescription }, 415],
    [{ origin, 'content-type': 'application/json' }, { jobDescription, apiKey: 'injected' }, 400],
    [{ origin, 'content-type': 'application/json' }, [{ jobDescription }], 400],
    [{ origin, 'content-type': 'application/json' }, { jobDescription: ' '.repeat(90) }, 400],
  ]) {
    const res = { setHeader() {}, writeHead(s) { this.status = s; }, end() {} };
    await handler({ method: 'POST', url: '/api/fit', headers, body }, res);
    assert.equal(res.status, expected);
  }
  assert.equal(calls, 0);
});

test('production provider errors cannot expose credentials or internal setup details', async () => {
  const secret = 'private-test-credential';
  const server = await createFitServer({ apiKey: secret, production: true, publicOrigin: 'https://portfolio.example', evidenceRecords: [], sharedLimit: async () => true, fetchImpl: async () => new Response(secret, { status: 401 }) });
  const res = { setHeader() {}, writeHead(s) { this.status = s; }, end(body) { this.body = body; } };
  await server.listeners('request')[0]({ method: 'POST', url: '/api/fit', headers: { origin: 'https://portfolio.example', 'content-type': 'application/json' }, body: { jobDescription: 'Coordinate operational projects and support teams with documentation, training and stakeholder management.' } }, res);
  assert.equal(res.status, 502);
  assert.ok(!res.body.includes(secret));
  assert.ok(!res.body.includes('ANTHROPIC_API_KEY'));
  assert.ok(!res.body.includes('.env'));
});

test('public build guard blocks credential files and secrets without printing them', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'portfolio-security-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const path = join(dir, 'test.js');
  await writeFile(path, 'console.log("safe")');
  await checkPublicSecrets(dir, {});
  const secret = 'private-test-credential-long-enough';
  await writeFile(path, secret);
  await assert.rejects(checkPublicSecrets(dir, { API_TOKEN: secret }), error => !error.message.includes(secret));
  await writeFile(path, 'sk-ant-' + 'x'.repeat(40));
  await assert.rejects(checkPublicSecrets(dir, {}));
  await writeFile(path, 'safe');
  await writeFile(join(dir, '.env'), 'safe placeholder');
  await assert.rejects(checkPublicSecrets(dir, {}));
});
