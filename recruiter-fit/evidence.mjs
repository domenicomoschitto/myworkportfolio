import { readFile } from 'node:fs/promises';

// Read the author's source documents, rather than extracting claims from the design.
// IDs derive from headings and paragraph order; update sources here when integrating.
export async function loadEvidence(root) {
  const sources = [
    { file: 'input/Domenico_Moschitto_CV.md', prefix: 'cv', title: 'CV' },
    { file: 'input/Automations recap.md', prefix: 'projects', title: 'Automation project recap' },
  ];
  const evidence = [];
  for (const source of sources) {
    const content = await readFile(new URL(source.file, root), 'utf8');
    let heading = source.title;
    const counts = new Map();
    for (const paragraph of content.split(/\n\s*\n/)) {
      const text = paragraph.trim();
      if (!text) continue;
      if (/^#{1,6}\s/.test(text)) {
        heading = text.replace(/^#{1,6}\s+/, '').trim();
        continue;
      }
      // Contact details do not establish role fit. Omit authoring instructions too.
      if (heading === 'Domenico Moschitto' || /Context for the résumé-writing LLM/.test(text)) continue;
      const slug = heading.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      const n = (counts.get(slug) || 0) + 1;
      counts.set(slug, n);
      evidence.push({ id: `${source.prefix}-${slug}-${n}`, title: heading, source: source.title, file: source.file, text });
    }
  }
  return evidence;
}
