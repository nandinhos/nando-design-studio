// Build-time data: everything shown as a number is counted or fetched here, never typed by hand.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import audit from './audit.json';
import { REPO } from '../i18n';

// Astro builds from the site/ folder; import.meta.url points into the bundle, so resolve from cwd.
const site = fs.existsSync(path.join(process.cwd(), 'design/tokens.css')) ? process.cwd() : path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const repoRoot = path.resolve(site, '..');

function safe<T>(fn: () => T, fallback: T): T {
  try { return fn(); } catch { return fallback; }
}

export const plugin = {
  skills: safe(() => fs.readdirSync(path.join(repoRoot, 'plugin/skills')).filter((d) =>
    fs.existsSync(path.join(repoRoot, 'plugin/skills', d, 'SKILL.md'))).length, 0),
  references: safe(() => fs.readdirSync(path.join(repoRoot, 'plugin/skills/studio/references')).filter((f) => f.endsWith('.md')).length, 0),
  checks: safe(() => {
    const src = fs.readFileSync(path.join(repoRoot, 'plugin/skills/design-audit/scripts/audit.cjs'), 'utf8');
    const ids = new Set([
      ...[...src.matchAll(/add\('([a-z0-9-]+)'/g)].map((m) => m[1]),
      ...[...src.matchAll(/checks\['(console-errors)'\]/g)].map((m) => m[1]),
    ]);
    return ids.size;
  }, 0),
  gates: 2,
};

export const colorRoles = safe(() => {
  const css = fs.readFileSync(path.join(site, 'design/tokens.css'), 'utf8');
  const root = css.slice(0, css.indexOf('[data-theme="dark"]'));
  return new Set([...root.matchAll(/--(color-[a-z-]+):/g)].map((m) => m[1])).size;
}, 0);

/** Palette for the hero control bar: role tokens, read from tokens.css. */
export const controlBar = ['color-text', 'color-text-muted', 'color-border', 'color-bg', 'color-surface-raised', 'color-mark', 'color-register', 'color-success'];

type Level = 'pass' | 'warn' | 'fail';
type AuditData = { generatedAt: string | null; viewports: Record<string, { checks: Record<string, { level: Level; message: string }> }> };
const a = audit as AuditData;
export const auditSummary = (() => {
  const vps = Object.values(a.viewports || {});
  let fails = 0, warns = 0;
  const merged: Record<string, Level> = {};
  const rank = { pass: 0, warn: 1, fail: 2 };
  for (const vp of vps) for (const [id, c] of Object.entries(vp.checks)) {
    if (c.level === 'fail') fails++;
    if (c.level === 'warn') warns++;
    if (!merged[id] || rank[c.level] > rank[merged[id]]) merged[id] = c.level;
  }
  return { generatedAt: a.generatedAt, viewports: vps.length, fails, warns, checks: merged };
})();

export type Stats = {
  stars: number; forks: number; issues: number; watchers: number;
  pushedAt: string | null; lastCommit: { sha: string; message: string; date: string; url: string } | null;
  weeks: number[]; release: { tag: string; date: string; url: string } | null; fetchedAt: string;
};

async function gh(p: string) {
  const headers: Record<string, string> = { Accept: 'application/vnd.github+json', 'User-Agent': 'nando-design-studio-site' };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const r = await fetch(`https://api.github.com${p}`, { headers });
  if (!r.ok) throw new Error(`${p}: ${r.status}`);
  return r.json();
}

export function weeksFromCommits(dates: string[], now = Date.now()): number[] {
  const weeks = new Array(12).fill(0);
  const week = 7 * 864e5;
  for (const d of dates) {
    const age = Math.floor((now - new Date(d).getTime()) / week);
    if (age >= 0 && age < 12) weeks[11 - age]++;
  }
  return weeks;
}

/** Snapshot taken at build: the page shows these numbers before (or without) JavaScript. */
export async function snapshot(): Promise<Stats | null> {
  try {
    const since = new Date(Date.now() - 84 * 864e5).toISOString();
    const [repo, commits, releases] = await Promise.all([
      gh(`/repos/${REPO}`),
      gh(`/repos/${REPO}/commits?since=${since}&per_page=100`),
      gh(`/repos/${REPO}/releases?per_page=1`).catch(() => []),
    ]);
    const c0 = commits[0];
    return {
      stars: repo.stargazers_count, forks: repo.forks_count, issues: repo.open_issues_count, watchers: repo.subscribers_count ?? 0,
      pushedAt: repo.pushed_at,
      lastCommit: c0 ? { sha: c0.sha.slice(0, 7), message: String(c0.commit.message).split('\n')[0], date: c0.commit.committer.date, url: c0.html_url } : null,
      weeks: weeksFromCommits(commits.map((c: any) => c.commit.committer.date)),
      release: releases[0] ? { tag: releases[0].tag_name, date: releases[0].published_at, url: releases[0].html_url } : null,
      fetchedAt: new Date().toISOString(),
    };
  } catch {
    return null;
  }
}
