import { readFile, readdir } from 'node:fs/promises';

export async function checkPublicSecrets(directory, env = process.env) {
  const credentials = Object.entries(env)
    .filter(([key, value]) => /(?:KEY|TOKEN|SECRET|PASSWORD)/i.test(key) && typeof value === 'string' && value.length >= 20)
    .map(([, value]) => Buffer.from(value));
  async function scan(folder) {
    for (const entry of await readdir(folder, { withFileTypes: true })) {
      const path = `${folder}/${entry.name}`;
      if (entry.isDirectory()) { await scan(path); continue; }
      const content = await readFile(path);
      if (entry.name.startsWith('.env') || credentials.some(secret => content.includes(secret)) || /sk-ant-[a-zA-Z0-9_-]{30,}/.test(content.toString())) {
        // Never print matching text or the secret itself.
        throw new Error(`Refusing to publish a possible credential in ${path}`);
      }
    }
  }
  await scan(directory);
}
