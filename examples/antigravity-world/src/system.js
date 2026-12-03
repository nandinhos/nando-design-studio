import { mountPlayer } from './player.js';
import { mountFlow } from './flow.js';
import { glide, enter } from './glide.js';

const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const start = { film: mountPlayer, flow: mountFlow };
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); start[e.target.dataset.scene](e.target); } }), { rootMargin: '30% 0px' });
requestAnimationFrame(() => $$('[data-scene]').forEach((s) => io.observe(s)));

// Theme
const root = document.documentElement;
const want = new URLSearchParams(location.search).get('theme');
const dark = want ? want === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
const setTheme = (v) => { root.dataset.theme = v; window.dispatchEvent(new Event('themechange')); swatches(); };
$$('input[name="theme"]').forEach((r) => { r.checked = r.value === (dark ? 'dark' : 'light'); r.addEventListener('change', () => setTheme(r.value)); });

// Color roles, measured in the page
const rgb = (s) => (s.match(/[\d.]+/g) || []).slice(0, 3).map(Number);
const lum = (c) => { const [r, g, b] = rgb(c).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const num = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
function swatches() {
  const bg = getComputedStyle(document.body).backgroundColor;
  $$('[data-role]').forEach((el) => {
    const c = getComputedStyle(el.querySelector('.chip')).backgroundColor, [x, y] = [lum(c), lum(bg)].sort((a, b) => b - a);
    el.querySelector('[data-value]').textContent = '#' + rgb(c).map((n) => n.toString(16).padStart(2, '0')).join('') + ', ' + num.format((x + 0.05) / (y + 0.05)) + ':1 no fundo';
  });
}
setTheme(dark ? 'dark' : 'light');

// Tabs with arrow keys
$$('[role="tablist"]').forEach((list) => {
  const tabs = $$('[role="tab"]', list);
  const pick = (t, focus) => { const was = tabs.findIndex((o) => o.getAttribute('aria-selected') === 'true'); tabs.forEach((o) => { const on = o === t; o.setAttribute('aria-selected', on); o.tabIndex = on ? 0 : -1; document.getElementById(o.getAttribute('aria-controls')).hidden = !on; }); if (tabs.indexOf(t) !== was) enter(document.getElementById(t.getAttribute('aria-controls')), tabs.indexOf(t) < was ? -1 : 1); if (focus) t.focus(); };
  tabs.forEach((t, i) => { t.addEventListener('click', () => pick(t)); t.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) pick(tabs[(i + d + tabs.length) % tabs.length], true); }); });
});

// Menus: the marker glides, the changed text enters from its side
$$('.beats').forEach((b) => {
  const items = $$('button', b), note = b.parentElement.querySelector('[data-note]'); let at = 0;
  glide(b, items, (i) => i.getAttribute('aria-pressed') === 'true');
  new MutationObserver(() => { const now = items.findIndex((i) => i.getAttribute('aria-pressed') === 'true'); enter(note, now < at ? -1 : 1); at = now; }).observe(note, { childList: true });
});
$$('.seg').forEach((b) => glide(b, $$('label', b), (l) => l.querySelector('input').checked));
$$('.tabs').forEach((b) => glide(b, $$('button', b), (t) => t.getAttribute('aria-selected') === 'true'));

// Modal, toast, collapsed navigation
const modal = document.getElementById('modal');
$$('[data-open]').forEach((b) => b.addEventListener('click', () => modal.showModal()));
const toast = document.getElementById('toast'); let timer;
$$('[data-toast]').forEach((b) => b.addEventListener('click', () => { toast.textContent = b.dataset.toast; toast.dataset.on = 'true'; clearTimeout(timer); timer = setTimeout(() => { toast.dataset.on = 'false'; }, 5000); }));
$$('[data-menu]').forEach((b) => b.addEventListener('click', () => { const on = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', on); document.getElementById(b.getAttribute('aria-controls')).hidden = !on; }));
$$('form[data-demo]').forEach((f) => f.addEventListener('submit', (e) => e.preventDefault()));
