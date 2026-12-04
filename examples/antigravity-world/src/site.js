import { mountPlayer } from './player.js';
import { mountFlow } from './flow.js';
import { glide, enter } from './glide.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const norm = (s) => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

const i18n = JSON.parse($('#site-i18n')?.textContent || '{}');
const fmt = new Intl.NumberFormat(i18n.locale || 'pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

// 1. Scenes (film + living flowchart)
const start = { film: mountPlayer, flow: mountFlow };
const io = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    io.unobserve(entry.target);
    start[entry.target.dataset.scene]?.(entry.target);
  });
}, { rootMargin: '30% 0px' });
requestAnimationFrame(() => $$('[data-scene]').forEach((s) => io.observe(s)));

// 2. Theme sync (?theme= > localStorage > prefers-color-scheme)
const root = document.documentElement;
const STORAGE_KEY = 'aw-theme';
const readSavedTheme = () => { try { return localStorage.getItem(STORAGE_KEY); } catch { return null; } };
const saveTheme = (v) => { try { localStorage.setItem(STORAGE_KEY, v); } catch { /* ignore */ } };

const qTheme = new URLSearchParams(location.search).get('theme');
const saved = readSavedTheme();
const initialTheme = (qTheme === 'dark' || qTheme === 'light')
  ? qTheme
  : (saved === 'dark' || saved === 'light')
    ? saved
    : (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

function setTheme(v, persist = false) {
  root.dataset.theme = v;
  if (persist) saveTheme(v);
  $$('input[name="theme"]').forEach((r) => { r.checked = r.value === v; });
  window.dispatchEvent(new Event('themechange'));
}
$$('input[name="theme"]').forEach((r) => {
  r.addEventListener('change', () => { if (r.checked) setTheme(r.value, true); });
});
setTheme(initialTheme, false);

// 3. Header scroll surface + responsive .nav-small menu
const header = $('[data-header]');
if (header) {
  const onScroll = () => { header.dataset.scrolled = String(window.scrollY > 24); };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
}

const menuBtn = $('[data-menu]');
const menuList = menuBtn ? document.getElementById(menuBtn.getAttribute('aria-controls')) : null;
const narrowNav = matchMedia('(max-width: 59.99rem)');
if (menuBtn && menuList) {
  let open = false;
  const syncNav = () => {
    if (narrowNav.matches) {
      menuList.hidden = !open;
      menuBtn.setAttribute('aria-expanded', String(open));
    } else {
      open = false;
      menuList.hidden = false;
      menuBtn.setAttribute('aria-expanded', 'false');
    }
  };
  syncNav();
  narrowNav.addEventListener('change', syncNav);
  menuBtn.addEventListener('click', () => { open = !open; syncNav(); });
  $$('a', menuList).forEach((a) => a.addEventListener('click', () => {
    if (narrowNav.matches && open) { open = false; syncNav(); }
  }));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && narrowNav.matches && open) { open = false; syncNav(); menuBtn.focus(); }
  });
}

// 4. Tabs (autonomous repositories) with keyboard arrows + glide
$$('[role="tablist"]').forEach((list) => {
  const tabs = $$('[role="tab"]', list);
  const pick = (t, focus = false) => {
    const was = tabs.findIndex((o) => o.getAttribute('aria-selected') === 'true');
    const idx = tabs.indexOf(t);
    tabs.forEach((o) => {
      const on = o === t;
      o.setAttribute('aria-selected', String(on));
      o.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(o.getAttribute('aria-controls'));
      if (panel) panel.hidden = !on;
    });
    if (idx !== was) {
      const panel = document.getElementById(t.getAttribute('aria-controls'));
      if (panel) enter(panel, idx < was ? -1 : 1);
    }
    if (focus) t.focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => pick(t));
    t.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); pick(tabs[(i + 1) % tabs.length], true); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); pick(tabs[(i - 1 + tabs.length) % tabs.length], true); }
      else if (e.key === 'Home') { e.preventDefault(); pick(tabs[0], true); }
      else if (e.key === 'End') { e.preventDefault(); pick(tabs[tabs.length - 1], true); }
    });
  });
});

// 5. Gliding markers on beats, segmented controls, and tabs
$$('.beats').forEach((b) => {
  const items = $$('button', b), note = b.parentElement.querySelector('[data-note]');
  let at = 0;
  glide(b, items, (i) => i.getAttribute('aria-pressed') === 'true');
  if (note) {
    new MutationObserver(() => {
      const now = items.findIndex((i) => i.getAttribute('aria-pressed') === 'true');
      if (now >= 0 && now !== at) { enter(note, now < at ? -1 : 1); at = now; }
    }).observe(note, { childList: true });
  }
});
$$('.seg').forEach((b) => glide(b, $$('label', b), (l) => l.querySelector('input')?.checked));
$$('.tabs').forEach((b) => glide(b, $$('button', b), (t) => t.getAttribute('aria-selected') === 'true'));

// 6. Interactive Hook Chain (Elos dos hooks)
const hooksDataEl = $('#hooks-data');
const hookChain = $('#hook-chain');
if (hooksDataEl && hookChain) {
  const hooksData = JSON.parse(hooksDataEl.textContent);
  const scenarios = hooksData.scenarios;
  const marks = hooksData.marks;
  const radios = $$('input[name="hook-scenario"]');
  const cmdEl = $('#hook-cmd');
  const alertEl = $('#hook-alert');
  const stepBtn = $('#hook-step');
  const linkEls = $$('[data-link]', hookChain);
  let curIdx = 0;
  let stepTimers = [];

  const clearSteps = () => {
    stepTimers.forEach((id) => clearTimeout(id));
    stepTimers = [];
    linkEls.forEach((el) => { delete el.dataset.active; });
    if (stepBtn) {
      stepBtn.removeAttribute('aria-busy');
      stepBtn.disabled = false;
      stepBtn.textContent = i18n.step_btn || stepBtn.textContent;
    }
  };

  function renderScenario(id, animate = true) {
    clearSteps();
    const nextIdx = scenarios.findIndex((s) => s.id === id);
    if (nextIdx < 0) return;
    const dir = nextIdx < curIdx ? -1 : 1;
    curIdx = nextIdx;
    const sc = scenarios[nextIdx];

    if (cmdEl) {
      cmdEl.textContent = sc.cmd;
      if (animate) enter(cmdEl, dir);
    }
    if (alertEl) {
      alertEl.className = `alert ${sc.alert_kind}`;
      alertEl.querySelector('b').textContent = sc.alert_title;
      alertEl.querySelector('span').textContent = sc.alert_body;
      if (animate) enter(alertEl, dir);
    }
    sc.steps.forEach(([state, desc], idx) => {
      const li = linkEls[idx];
      if (!li) return;
      li.dataset.state = state;
      const mark = li.querySelector('[data-link-mark]');
      if (mark) {
        mark.className = state === 'skipped' ? 'small muted' : `mark mark-${state}`;
        mark.textContent = marks[state] || state;
      }
      const p = li.querySelector('[data-link-desc]');
      if (p) p.textContent = desc;
    });
  }

  radios.forEach((r) => r.addEventListener('change', () => {
    if (r.checked) renderScenario(r.value, true);
  }));

  if (stepBtn) {
    stepBtn.addEventListener('click', () => {
      clearSteps();
      if (reduce()) {
        const lastIdx = linkEls.length - 1;
        if (linkEls[lastIdx]) linkEls[lastIdx].dataset.active = 'true';
        return;
      }
      stepBtn.disabled = true;
      stepBtn.setAttribute('aria-busy', 'true');
      stepBtn.innerHTML = `<span class="swing" aria-hidden="true"></span>${i18n.stepping_btn || '...'}`;
      linkEls.forEach((li, idx) => {
        stepTimers.push(setTimeout(() => {
          linkEls.forEach((o) => { delete o.dataset.active; });
          li.dataset.active = 'true';
        }, idx * 320));
      });
      stepTimers.push(setTimeout(() => {
        clearSteps();
      }, linkEls.length * 320 + 450));
    });
  }
}

// 7. Evidence & Parity Matrix filter + search + real empty state
const evSearch = $('#ev-search');
const evStatusRadios = $$('input[name="ev-status"]');
const evRows = $$('[data-ev-row]');
const evCount = $('#ev-count');
const evScroll = $('#ev-scroll');
const evEmpty = $('#ev-empty');
const evClear = $('#ev-clear');

if (evSearch && evRows.length) {
  const filterEvidence = () => {
    const q = norm(evSearch.value.trim());
    const st = evStatusRadios.find((r) => r.checked)?.value || 'all';
    let shown = 0;
    evRows.forEach((tr) => {
      const matchStatus = st === 'all' || tr.dataset.status === st;
      const matchQuery = !q || norm(tr.dataset.search).includes(q);
      const ok = matchStatus && matchQuery;
      tr.hidden = !ok;
      if (ok) shown++;
    });
    if (evCount) {
      evCount.textContent = (i18n.count_fmt || '{shown}/{total}')
        .replace('{shown}', String(shown))
        .replace('{total}', String(evRows.length));
    }
    const isEmpty = shown === 0;
    if (evScroll) evScroll.hidden = isEmpty;
    if (evEmpty) evEmpty.hidden = !isEmpty;
  };
  evSearch.addEventListener('input', filterEvidence);
  evStatusRadios.forEach((r) => r.addEventListener('change', filterEvidence));
  if (evClear) {
    evClear.addEventListener('click', () => {
      evSearch.value = '';
      evStatusRadios.forEach((r) => { r.checked = r.value === 'all'; });
      evStatusRadios[0]?.dispatchEvent(new Event('change', { bubbles: true }));
      filterEvidence();
      evSearch.focus();
    });
  }
}

// 8. Toast helper
const toastEl = $('#toast');
let toastTimer = 0;
function showToast(msg) {
  if (!toastEl) return;
  toastEl.textContent = msg;
  toastEl.dataset.on = 'true';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toastEl.dataset.on = 'false'; }, 5000);
}

// 9. Hypothesis simulator form with real <= 22 KB validation
const hypForm = $('#hyp-form');
if (hypForm) {
  const titleIn = $('#hyp-title');
  const repoIn = $('#hyp-repo');
  const kbIn = $('#hyp-kb');
  const rollIn = $('#hyp-rollback');
  const meter = $('#hyp-meter');
  const meterVal = $('#hyp-meter-val');
  const resultBox = $('#hyp-result');
  const resultT = $('#hyp-result-t');
  const resultB = $('#hyp-result-b');

  const parseKb = (raw) => {
    const clean = (raw || '').trim().replace(',', '.');
    if (!/^\d+(\.\d+)?$/.test(clean)) return NaN;
    return Number(clean);
  };

  const setFieldError = (input, errId, helpId, msg) => {
    const errEl = document.getElementById(errId);
    if (!errEl) return;
    if (msg) {
      input.setAttribute('aria-invalid', 'true');
      input.setAttribute('aria-describedby', `${helpId} ${errId}`);
      errEl.textContent = msg;
      errEl.hidden = false;
    } else {
      input.removeAttribute('aria-invalid');
      input.setAttribute('aria-describedby', helpId);
      errEl.textContent = '';
      errEl.hidden = true;
    }
  };

  const updateMeter = () => {
    const val = parseKb(kbIn.value);
    if (Number.isNaN(val)) {
      delete meter.dataset.over;
      meterVal.textContent = i18n.meter_default || '';
      return;
    }
    if (val > 22) {
      meter.dataset.over = 'true';
      meterVal.textContent = (i18n.meter_over || '').replace('{over}', fmt.format(val - 22));
    } else {
      delete meter.dataset.over;
      meterVal.textContent = (i18n.meter_ok || '').replace('{rem}', fmt.format(22 - val));
    }
  };

  const validateKb = () => {
    const val = parseKb(kbIn.value);
    if (Number.isNaN(val) || val <= 0) {
      setFieldError(kbIn, 'hyp-kb-e', 'hyp-kb-h', i18n.err_kb_empty);
      return false;
    }
    if (val > 22) {
      setFieldError(kbIn, 'hyp-kb-e', 'hyp-kb-h', i18n.err_kb_over);
      return false;
    }
    setFieldError(kbIn, 'hyp-kb-e', 'hyp-kb-h', '');
    return true;
  };

  const validateTitle = () => {
    const ok = titleIn.value.trim().length >= 10;
    setFieldError(titleIn, 'hyp-title-e', 'hyp-title-h', ok ? '' : i18n.err_title);
    return ok;
  };

  const validateRollback = () => {
    const ok = rollIn.value.trim().length >= 4;
    setFieldError(rollIn, 'hyp-rollback-e', 'hyp-rollback-h', ok ? '' : i18n.err_rollback);
    return ok;
  };

  kbIn.addEventListener('input', () => {
    updateMeter();
    if (kbIn.getAttribute('aria-invalid') === 'true') validateKb();
  });
  titleIn.addEventListener('input', () => {
    if (titleIn.getAttribute('aria-invalid') === 'true') validateTitle();
  });
  rollIn.addEventListener('input', () => {
    if (rollIn.getAttribute('aria-invalid') === 'true') validateRollback();
  });

  hypForm.addEventListener('submit', (e) => {
    e.preventDefault();
    updateMeter();
    const okTitle = validateTitle();
    const okKb = validateKb();
    const okRoll = validateRollback();
    if (!okTitle || !okKb || !okRoll) {
      if (resultBox) resultBox.hidden = true;
      (!okTitle ? titleIn : !okKb ? kbIn : rollIn).focus();
      return;
    }
    const kbVal = parseKb(kbIn.value);
    if (resultBox && resultT && resultB) {
      resultT.textContent = i18n.result_title || '';
      resultB.textContent = (i18n.result_body || '')
        .replace('{repo}', repoIn.value)
        .replace('{kb}', fmt.format(kbVal))
        .replace('{rollback}', rollIn.value.trim());
      resultBox.hidden = false;
      enter(resultBox, 1);
    }
    showToast(i18n.toast_ok || '');
  });

  hypForm.addEventListener('reset', () => {
    setFieldError(titleIn, 'hyp-title-e', 'hyp-title-h', '');
    setFieldError(kbIn, 'hyp-kb-e', 'hyp-kb-h', '');
    setFieldError(rollIn, 'hyp-rollback-e', 'hyp-rollback-h', '');
    delete meter.dataset.over;
    meterVal.textContent = i18n.meter_default || '';
    if (resultBox) resultBox.hidden = true;
  });
}
