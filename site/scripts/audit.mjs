// Builds the site, serves it (php -S with the same routing as production), runs the plugin's own audit,
// stores the full report in design/audit/ and a summary in src/data/audit.json, then rebuilds so the
// page shows its real audit result. Usage: npm run audit
import { spawn, execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const site = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const auditScript = path.resolve(site, '../plugin/skills/design-audit/scripts/audit.cjs');
const out = path.join(site, 'design/audit');
const port = 4322;
const run = (cmd) => execSync(cmd, { cwd: site, stdio: 'inherit' });

run('npx astro build && node scripts/sync-examples.mjs');
const server = spawn('php', ['-S', `127.0.0.1:${port}`, '-t', 'dist', 'scripts/router.php'], { cwd: site, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 800));

let failed = false;
try {
  for (const [name, url] of [['pt', `http://127.0.0.1:${port}/`], ['en', `http://127.0.0.1:${port}/en/`]]) {
    run(`node "${auditScript}" ${url} --out "${path.join(out, name)}" --wait 1500 --use-project-deps`);
  }
} catch {
  failed = true;
} finally {
  server.kill();
}
if (failed) process.exit(1);

const report = JSON.parse(fs.readFileSync(path.join(out, 'pt/audit.json'), 'utf8'));
const summary = { generatedAt: report.date, viewports: {} };
for (const [vp, res] of Object.entries(report.viewports)) {
  summary.viewports[vp] = { checks: Object.fromEntries(Object.entries(res.checks).map(([id, c]) => [id, { level: c.level, message: c.message }])) };
}
fs.copyFileSync(path.join(out, 'pt/audit.json'), path.join(out, 'audit.json'));
fs.writeFileSync(path.join(site, 'src/data/audit.json'), JSON.stringify(summary, null, 2) + '\n');
run('npx astro build && node scripts/sync-examples.mjs');
console.log('\nAudit summary written to src/data/audit.json and the site rebuilt.');
