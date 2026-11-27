import { copyFile, mkdir, readFile, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = path.join(root, 'dist');
const files = new Set(['index.html', 'styles.css', 'script.js']);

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
