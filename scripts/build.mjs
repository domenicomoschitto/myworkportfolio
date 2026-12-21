import { copyFile, mkdir, readFile, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkPublicSecrets } from './check-public-secrets.mjs';

const { syncRoleEvidence } = await import('./sync-role-evidence.mjs');
await syncRoleEvidence();

const root = fileURLToPath(new URL('../', import.meta.url));
const output = path.join(root, 'dist');
const files = new Set(['index.html', 'styles.css', 'script.js', 'activity.js', 'recruiter-fit.html', 'recruiter-fit/client.js', 'recruiter-fit/fit.css']);

// Publish only the site and the assets it references.
for (const entry of ['index.html', 'styles.css', 'script.js']) {
  const content = await readFile(path.join(root, entry), 'utf8');
  for (const match of content.matchAll(/assets\/[a-zA-Z0-9_./-]+/g)) {
    files.add(match[0]);
  }
}

await rm(output, { recursive: true, force: true });
for (const file of files) {
  const destination = path.join(output, file);
  await mkdir(path.dirname(destination), { recursive: true });
  await copyFile(path.join(root, file), destination);
}
console.log(`Built ${files.size} public files in dist/.`);

const { default: evidence } = await import('../recruiter-fit/public-evidence.json', { with: { type: 'json' } });
const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
await mkdir(path.join(output, 'evidence'), { recursive: true });
await import('node:fs/promises').then(({writeFile}) => writeFile(path.join(output, 'evidence/index.html'), `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Source evidence — Domenico Moschitto</title><link rel="stylesheet" href="/recruiter-fit/fit.css"><body><main><a href="/recruiter-fit.html">Back to role fit</a><h1>Source evidence</h1><p>Author-supplied professional records. These are self-reported, not independently verified.</p>${evidence.map(e=>`<article id="${escape(e.id)}"><h2>${escape(e.title)}</h2><p>${escape(e.source)}</p><pre>${escape(e.text)}</pre></article>`).join('')}</main></body></html>`));
await checkPublicSecrets(output);
