import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { syncRoles } from '../scripts/sync-role-evidence.mjs';
const root = new URL('../', import.meta.url);
test('role evidence reflects the current portfolio and preserves stable citations', async () => {
  const records=JSON.parse(await readFile(new URL('recruiter-fit/public-evidence.json',root),'utf8'));
  const html=await readFile(new URL('index.html',root),'utf8');
  const synced=syncRoles(records,html);
  const betclic=synced.find(e=>e.source==='Portfolio experience' && e.title.startsWith('Safer Gaming'));
  assert.ok(betclic.text.includes('Governance tracker.'));
  assert.ok(betclic.text.includes('using the OpenAI API'));
  assert.ok(!betclic.text.includes('**Maintain the Safer Gaming Confluence knowledge base**'));
  assert.deepEqual(synced.map(e=>e.id),records.map(e=>e.id));
  assert.deepEqual(syncRoles(synced,html),synced);
  assert.throws(()=>syncRoles(records,''));
});
