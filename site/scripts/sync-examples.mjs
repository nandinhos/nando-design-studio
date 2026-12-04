// Copies built static examples into site/dist/exemplos/ so local builds, preview and audit match production.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const site = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const repoRoot = path.resolve(site, '..');

const examples = [
  {
    src: path.join(repoRoot, 'examples/antigravity-world/design'),
    dest: path.join(site, 'dist/exemplos/antigravity-world'),
  },
];

for (const { src, dest } of examples) {
  if (!fs.existsSync(src)) {
    console.error(`[sync-examples] Source directory not found: ${src}`);
    process.exit(1);
  }
  fs.rmSync(dest, { recursive: true, force: true });
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.cpSync(src, dest, { recursive: true });
  console.log(`[sync-examples] Copied ${path.relative(repoRoot, src)} -> ${path.relative(repoRoot, dest)}`);
}
