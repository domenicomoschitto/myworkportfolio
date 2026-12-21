import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const plain = html => html.replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').trim();

export function syncRoles(records, html) {
  const roles = [...html.matchAll(/<article class="role">([\s\S]*?)<\/article>/g)];
  if (roles.length !== 2) throw new Error('Expected two portfolio experience sections');
  const updated = records.map(record => ({ ...record }));
  for (const [, section] of roles) {
    const title = plain(section.match(/<h3>([\s\S]*?)<\/h3>/)?.[1] || '');
    const bullets = [...(section.match(/<ul class="role-bullets">([\s\S]*?)<\/ul>/)?.[1] || '').matchAll(/<li>([\s\S]*?)<\/li>/g)].map(([, text]) => plain(text));
    const intro = section.match(/<\/div><\/div>\s*<p>([\s\S]*?)<\/p>/)?.[1];
    const record = updated.find(e => e.source === 'CV' && e.title.startsWith(title + ' |') && e.text.startsWith('- ')) || updated.find(e => e.source === 'Portfolio experience' && e.title.startsWith(title + ' |') && e.text.includes('\n- '));
    if (!record || !intro || !bullets.length) throw new Error(`Missing role evidence for ${title}`);
    record.text = plain(intro) + '\n\n' + bullets.map(b => '- ' + b).join('\n');
    record.source = 'Portfolio experience';
    record.file = 'index.html';
  }
  return updated;
}

export async function syncRoleEvidence() {
  const file = new URL('recruiter-fit/public-evidence.json', root);
  const records = JSON.parse(await readFile(file, 'utf8'));
  const html = await readFile(new URL('index.html', root), 'utf8');
  await writeFile(file, JSON.stringify(syncRoles(records, html), null, 2) + '\n');
}
if (process.argv[1] === fileURLToPath(import.meta.url)) await syncRoleEvidence();
