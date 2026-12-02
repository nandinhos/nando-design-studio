// Client behavior: theme, proof marks (signature), copy, tabs, menu, sticky header, live GitHub numbers.
const root = document.documentElement;
const numbers = document.querySelector<HTMLElement>('#numeros');
const T = numbers ? JSON.parse(numbers.dataset.t || '{}') : {};
const lang = numbers?.dataset.lang || root.lang || 'pt-BR';

const store = {
  get(k: string) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k: string, v: string) { try { localStorage.setItem(k, v); } catch { /* storage unavailable */ } },
};

/* ---------- Theme: auto → light → dark ---------- */
const themeBtn = document.querySelector<HTMLButtonElement>('[data-theme-toggle]');
const themeOrder = ['auto', 'light', 'dark'] as const;
function applyTheme(mode: string) {
  if (mode === 'auto') delete root.dataset.theme; else root.dataset.theme = mode;
  themeBtn?.setAttribute('aria-label', `${T.theme?.label ?? 'Tema'}: ${T.theme?.[mode] ?? mode}`);
  requestAnimationFrame(drawMarks);
}
let theme = store.get('nds-theme') || 'auto';
applyTheme(theme);
themeBtn?.addEventListener('click', () => {
  theme = themeOrder[(themeOrder.indexOf(theme as any) + 1) % 3];
  store.set('nds-theme', theme);
  applyTheme(theme);
});

/* ---------- Sticky header surface ---------- */
const header = document.querySelector('[data-header]');
const onScroll = () => header?.classList.toggle('is-scrolled', scrollY > 8);
addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* ---------- Mobile menu ---------- */
const menuBtn = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
const panel = document.getElementById('menu-mobile');
function setMenu(open: boolean) {
  if (!menuBtn || !panel) return;
  panel.dataset.open = String(open);
  menuBtn.setAttribute('aria-expanded', String(open));
  menuBtn.setAttribute('aria-label', open ? T.close : T.menu);
}
menuBtn?.addEventListener('click', () => setMenu(panel?.dataset.open !== 'true'));
panel?.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
addEventListener('keydown', (e) => { if (e.key === 'Escape' && panel?.dataset.open === 'true') { setMenu(false); menuBtn?.focus(); } });

/* ---------- Copy commands ---------- */
const copyState = document.querySelector<HTMLElement>('[data-copy-state]');
document.querySelectorAll<HTMLButtonElement>('[data-copy]').forEach((btn) => {
  btn.addEventListener('click', async () => {
    let ok = true;
    try { await navigator.clipboard.writeText(btn.dataset.copy || ''); } catch { ok = false; }
    const target = btn.classList.contains('p-cmd') ? copyState : null;
    const msg = ok ? T.copied : T.copyFail;
    if (target) { target.textContent = msg; setTimeout(() => (target.textContent = T.copy), 2400); }
    else { const old = btn.textContent; btn.textContent = msg; setTimeout(() => (btn.textContent = old), 2400); }
  });
});

/* ---------- Tabs (roving focus) ---------- */
document.querySelectorAll<HTMLElement>('[data-tabs]').forEach((list) => {
  const tabs = [...list.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
  const select = (tab: HTMLButtonElement, focus = false) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      const p = document.getElementById(t.getAttribute('aria-controls') || '');
      if (p) p.hidden = !on;
    });
    if (focus) tab.focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') select(tabs[(i + 1) % tabs.length], true);
      if (e.key === 'ArrowLeft') select(tabs[(i - 1 + tabs.length) % tabs.length], true);
    });
  });
});

/* ---------- Proof marks: measured live from computed styles ---------- */
const layer = document.querySelector<HTMLElement>('[data-marks-layer]');
const toggles = document.querySelectorAll<HTMLInputElement>('[data-marks-toggle]');
const num = (n: number, d = 0) => new Intl.NumberFormat(lang, { maximumFractionDigits: d, minimumFractionDigits: d }).format(n);
const parseRGB = (c: string) => (c.match(/[\d.]+/g) || []).map(Number);
const lum = ([r, g, b]: number[]) => {
  const f = (v: number) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
function bgOf(el: Element | null): number[] {
  for (let n = el; n; n = n.parentElement) {
    const c = parseRGB(getComputedStyle(n).backgroundColor);
    if (c.length >= 3 && (c[3] ?? 1) > 0) return c;
  }
  return parseRGB(getComputedStyle(document.body).backgroundColor);
}
function contrast(el: Element) {
  const a = lum(parseRGB(getComputedStyle(el).color)), b = lum(bgOf(el));
  const [x, y] = a > b ? [a, b] : [b, a];
  return (x + 0.05) / (y + 0.05);
}

function drawMarks() {
  if (!layer) return;
  layer.textContent = '';
  if (root.dataset.marks === 'off') return;
  const narrow = innerWidth < 720;
  document.querySelectorAll<HTMLElement>('[data-measure]').forEach((el) => {
    const kinds = (el.dataset.measure || '').split(' ');
    const r = el.getBoundingClientRect();
    if (!r.width) return;
    const top = r.top + scrollY, left = r.left + scrollX;
    const cs = getComputedStyle(el);
    const fs = parseFloat(cs.fontSize);

    const dim = document.createElement('span');
    dim.className = 'mk-dim';
    dim.style.left = `${Math.max(6, left - (narrow ? 10 : 20))}px`;
    dim.style.top = `${top}px`;
    dim.style.height = `${r.height}px`;
    layer.append(dim);

    if (narrow) return;
    const lines: string[] = [];
    if (kinds.includes('type')) {
      const lh = parseFloat(cs.lineHeight) / fs;
      lines.push(`${num(fs)} px · ${T.leading} ${num(lh, 2)}`);
      const ls = parseFloat(cs.letterSpacing);
      if (!Number.isNaN(ls)) lines.push(`${T.tracking} ${num(ls / fs, 3)} em`);
    }
    if (kinds.includes('contrast')) lines.push(`${T.contrast} ${num(contrast(el), 1)}:1`);
    if (lines.length) {
      const label = document.createElement('span');
      label.className = 'mk-label';
      lines.forEach((l) => { const s = document.createElement('span'); s.textContent = l; label.append(s); });
      const room = innerWidth - r.right;
      if (room > 230) { label.style.left = `${r.right + scrollX + 24}px`; label.style.top = `${top}px`; }
      else { label.style.left = `${left}px`; label.style.top = `${top - 52}px`; }
      layer.append(label);
    }
    if (kinds.includes('gap')) {
      const next = el.nextElementSibling;
      if (next) {
        const nr = next.getBoundingClientRect();
        const gap = Math.round(nr.top - r.bottom);
        if (gap > 0) {
          const line = document.createElement('span');
          line.className = 'mk-gap';
          const start = Math.max(4, left - 34);
          line.style.left = `${start}px`; line.style.width = `${Math.max(0, left - 6 - start)}px`; line.style.top = `${r.bottom + scrollY + gap / 2}px`;
          const lab = document.createElement('span');
          lab.className = 'mk-label';
          lab.textContent = `${num(gap)} px`;
          lab.style.top = `${r.bottom + scrollY + gap / 2 - 10}px`;
          // Inside the measured gap: the page gutter is too narrow for the line and the label side by side.
          lab.style.left = `${left}px`;
          layer.append(line, lab);
        }
      }
    }
  });
}
function setMarks(on: boolean) {
  root.dataset.marks = on ? 'on' : 'off';
  toggles.forEach((t) => { t.checked = on; t.closest('label')?.setAttribute('title', on ? T.marksOn : T.marksOff); });
  store.set('nds-marks', on ? 'on' : 'off');
  layer?.classList.remove('marks--still');
  drawMarks();
}
setMarks(root.dataset.marks !== 'off');
toggles.forEach((t) => t.addEventListener('change', () => setMarks(t.checked)));
addEventListener('keydown', (e) => {
  const tag = (e.target as HTMLElement)?.tagName;
  if ((e.key === 'm' || e.key === 'M') && !e.metaKey && !e.ctrlKey && !e.altKey && !['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) setMarks(root.dataset.marks === 'off');
});
// Resizing only repositions the marks; the draw animation belongs to page load and the toggle.
function redrawStill() { layer?.classList.add('marks--still'); drawMarks(); }
let resizeTimer = 0;
addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = window.setTimeout(redrawStill, 120); });
document.fonts?.ready.then(drawMarks);
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', drawMarks);

/* ---------- Live GitHub numbers ---------- */
type Stats = { stars: number; forks: number; issues: number; weeks: number[]; fetchedAt: string;
  lastCommit: { sha: string; message: string; date: string; url: string } | null };
const nf = new Intl.NumberFormat(lang);
const rtf = new Intl.RelativeTimeFormat(lang, { numeric: 'auto' });
function ago(iso: string) {
  const s = (new Date(iso).getTime() - Date.now()) / 1000;
  const units: [Intl.RelativeTimeFormatUnit, number][] = [['year', 31536000], ['month', 2592000], ['week', 604800], ['day', 86400], ['hour', 3600], ['minute', 60]];
  for (const [u, sec] of units) if (Math.abs(s) >= sec) return rtf.format(Math.round(s / sec), u);
  return rtf.format(Math.round(s), 'second');
}
const fill = (s: string, v: Record<string, string>) => s.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? '');
const $ = (sel: string) => numbers?.querySelector<HTMLElement>(sel);
let current: Stats | null = numbers?.dataset.stats && numbers.dataset.stats !== 'null' ? JSON.parse(numbers.dataset.stats) : null;
let live = false;

function render(s: Stats) {
  const set = (k: string, v: string) => { const el = $(`[data-stat="${k}"]`); if (el && el.textContent !== v) el.textContent = v; };
  set('stars', nf.format(s.stars)); set('forks', nf.format(s.forks)); set('issues', nf.format(s.issues));
  set('commits', nf.format(s.weeks.reduce((a, b) => a + b, 0)));
  const bars = $('[data-weeks]');
  if (bars) {
    const max = Math.max(1, ...s.weeks);
    bars.querySelectorAll('span').forEach((b, i) => {
      const n = s.weeks[i] ?? 0;
      (b as HTMLElement).style.height = `${Math.round((n / max) * 100)}%`;
      n === 0 ? b.setAttribute('data-zero', '') : b.removeAttribute('data-zero');
    });
    bars.setAttribute('aria-label', `${bars.getAttribute('aria-label')?.split(':')[0]}: ${s.weeks.join(', ')}`);
  }
  if (s.lastCommit) {
    set('last-commit', ago(s.lastCommit.date));
    const m = $('[data-stat="last-commit-msg"]') as HTMLAnchorElement | null;
    if (m) { m.textContent = `${s.lastCommit.sha} · ${s.lastCommit.message}`; m.href = s.lastCommit.url; }
  }
  const time = $('[data-stats-time]');
  if (time) time.textContent = live ? fill(T.updated, { time: ago(s.fetchedAt) }) : fill(T.snapshot, { time: ago(s.fetchedAt) });
}

async function fromEndpoint(): Promise<Stats> {
  const r = await fetch('/api/stats', { headers: { Accept: 'application/json' } });
  if (!r.ok) throw new Error(String(r.status));
  return r.json();
}
async function fromGitHub(): Promise<Stats> {
  const repo = numbers?.dataset.repo;
  const since = new Date(Date.now() - 84 * 864e5).toISOString();
  const [rr, cr] = await Promise.all([fetch(`https://api.github.com/repos/${repo}`), fetch(`https://api.github.com/repos/${repo}/commits?since=${since}&per_page=100`)]);
  if (!rr.ok || !cr.ok) throw new Error('github');
  const r = await rr.json(), c = await cr.json();
  const weeks = new Array(12).fill(0);
  for (const x of c) { const age = Math.floor((Date.now() - new Date(x.commit.committer.date).getTime()) / (7 * 864e5)); if (age >= 0 && age < 12) weeks[11 - age]++; }
  return { stars: r.stargazers_count, forks: r.forks_count, issues: r.open_issues_count, weeks, fetchedAt: new Date().toISOString(),
    lastCommit: c[0] ? { sha: c[0].sha.slice(0, 7), message: String(c[0].commit.message).split('\n')[0], date: c[0].commit.committer.date, url: c[0].html_url } : null };
}
async function refresh() {
  const err = $('[data-stats-error]');
  try {
    let s: Stats;
    try { s = await fromEndpoint(); } catch { s = await fromGitHub(); }
    live = true; current = s; render(s);
    if (err) err.hidden = true;
  } catch {
    if (current) render(current);
    if (err) {
      const txt = $('[data-stats-error-text]');
      if (txt) txt.textContent = fill(T.error, { time: current ? ago(current.fetchedAt) : '' });
      err.hidden = false;
    }
  }
}
if (numbers) {
  if (current) render(current);
  refresh();
  setInterval(() => { if (document.visibilityState === 'visible') refresh(); }, 60_000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') refresh(); });
}
