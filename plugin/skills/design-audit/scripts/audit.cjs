#!/usr/bin/env node
/*
 * Design audit: renders a page at several viewports, takes screenshots, and checks the rules of the
 * nando-design-studio system (type discipline, contrast, overflow, states, accessibility, copy tells).
 *
 * Usage:
 *   node audit.cjs <url-or-file> [--out design/audit] [--max-sizes 3] [--wait 800] [--use-project-deps]
 *
 * Needs Playwright (npm i -g playwright && playwright install chromium).
 * Uses axe-core too when it can be resolved (npm i -g axe-core), for a second accessibility pass.
 * --use-project-deps also loads them from the current folder's node_modules. That runs the project's
 * code on this machine: use it only on projects you trust.
 */
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

/* Trusted places only (next to the script, then global) unless the project was explicitly opted in. */
const useProjectDeps = process.argv.includes('--use-project-deps');
function load(mod) {
  if (useProjectDeps) {
    try { return require(require.resolve(mod, { paths: [process.cwd()] })); } catch {}
  }
  try { return require(mod); } catch {}
  try {
    const root = execSync('npm root -g', { encoding: 'utf8', cwd: __dirname }).trim();
    return require(path.join(root, mod));
  } catch {}
  return null;
}

const args = process.argv.slice(2);
if (!args[0] || args[0] === '--help') {
  console.log('Usage: node audit.cjs <url-or-file> [--out dir] [--max-sizes 3] [--wait ms] [--use-project-deps]');
  process.exit(0);
}
const opt = (name, def) => { const i = args.indexOf(`--${name}`); return i > -1 ? args[i + 1] : def; };
let target = args[0];
if (!/^https?:|^file:/.test(target)) target = 'file://' + path.resolve(target);
const outDir = path.resolve(opt('out', 'design/audit'));
const maxSizes = Number(opt('max-sizes', 3));
const waitMs = Number(opt('wait', 800));

const pw = load('playwright');
if (!pw) {
  console.error('Playwright not found. Run: npm i -g playwright && playwright install chromium\nIf it is installed in this project and you trust the project, add --use-project-deps.');
  process.exit(2);
}
const axe = load('axe-core');

const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'mobile', width: 390, height: 844, touch: true },
];

/* Runs inside the page. Returns raw findings for one viewport. */
function inspect({ maxSizes, touch }) {
  const vh = innerHeight, vw = innerWidth;
  const out = { checks: {} };
  const add = (id, level, message, samples = []) => { out.checks[id] = { level, message, samples: samples.slice(0, 12) }; };
  const sel = el => {
    if (!el || el.nodeType !== 1) return '';
    let s = el.tagName.toLowerCase();
    if (el.id) return s + '#' + el.id;
    if (el.classList.length) s += '.' + [...el.classList].slice(0, 2).join('.');
    const t = (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40);
    return t ? `${s} "${t}"` : s;
  };
  const visible = el => {
    const r = el.getBoundingClientRect(); const cs = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && Number(cs.opacity) > 0.01;
  };
  const absTop = el => el.getBoundingClientRect().top + scrollY;

  // Elements that carry their own text.
  const textEls = [...document.body.querySelectorAll('*')].filter(el => {
    if (['SCRIPT', 'STYLE', 'NOSCRIPT', 'SVG', 'PATH'].includes(el.tagName)) return false;
    return [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim().length > 0) && visible(el);
  });

  // Display elements exempt from the body size limit: h1, [data-display], header brand.
  const isDisplay = el => !!el.closest('h1, [data-display], .display, [data-brand], [data-audit-ignore], header .brand, header [class*="logo"]');
  const inCode = el => !!el.closest('pre, code, kbd, samp');

  // 1. Font families
  const fams = new Map();
  textEls.filter(e => !inCode(e)).forEach(el => {
    const f = getComputedStyle(el).fontFamily.split(',')[0].replace(/["']/g, '').trim();
    if (!fams.has(f)) fams.set(f, sel(el));
  });
  add('font-families', fams.size > 2 ? 'fail' : 'pass', `${fams.size} font families: ${[...fams.keys()].join(', ')}`,
    fams.size > 2 ? [...fams.entries()].map(([f, s]) => `${f} — ${s}`) : []);

  // 2. Body font sizes below the opening screen
  const sizes = new Map();
  textEls.filter(el => !isDisplay(el) && !inCode(el) && absTop(el) >= vh * 0.9).forEach(el => {
    const s = parseFloat(getComputedStyle(el).fontSize);
    if (!sizes.has(s)) sizes.set(s, []);
    sizes.get(s).push(sel(el));
  });
  const sizeList = [...sizes.keys()].sort((a, b) => a - b);
  const sizeLevel = sizeList.length <= maxSizes ? 'pass' : sizeList.length === maxSizes + 1 ? 'warn' : 'fail';
  add('body-sizes', sizeLevel, `${sizeList.length} body font sizes below the fold (limit ${maxSizes}): ${sizeList.map(s => s + 'px').join(', ')}`,
    sizeLevel === 'pass' ? [] : sizeList.map(s => `${s}px — ${sizes.get(s).slice(0, 3).join(' | ')}`));

  // 3. Tiny text above the fold
  const tiny = textEls.filter(el => el.getBoundingClientRect().top < vh && parseFloat(getComputedStyle(el).fontSize) < 13);
  add('tiny-above-fold', tiny.length ? 'fail' : 'pass', `${tiny.length} text elements under 13px in the first viewport`,
    tiny.map(el => `${getComputedStyle(el).fontSize} — ${sel(el)}`));

  // 4. Horizontal overflow
  const over = document.documentElement.scrollWidth - vw;
  const culprits = over > 1 ? [...document.body.querySelectorAll('*')].filter(el => el.getBoundingClientRect().right > vw + 1 && visible(el)).slice(0, 8).map(sel) : [];
  add('overflow-x', over > 1 ? 'fail' : 'pass', over > 1 ? `Page is ${over}px wider than the viewport` : 'No horizontal overflow', culprits);

  // 5. Contrast
  const parse = c => { const m = c.match(/[\d.]+/g); return m ? m.map(Number) : null; };
  const lum = ([r, g, b]) => { const f = c => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const blend = (fg, bg) => { const a = fg[3] ?? 1; return [0, 1, 2].map(i => fg[i] * a + bg[i] * (1 - a)); };
  const bgOf = el => {
    let layers = [];
    for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
      const cs = getComputedStyle(n);
      if (cs.backgroundImage !== 'none') return null; // image or gradient: cannot judge
      const c = parse(cs.backgroundColor);
      if (c && (c[3] ?? 1) > 0) { layers.push(c); if ((c[3] ?? 1) >= 1) break; }
    }
    let base = [255, 255, 255];
    for (const l of layers.reverse()) base = blend(l, base);
    return base;
  };
  const lowContrast = [], unknown = [];
  textEls.forEach(el => {
    const cs = getComputedStyle(el);
    const bg = bgOf(el); if (!bg) { unknown.push(sel(el)); return; }
    const fg = blend(parse(cs.color), bg);
    const [a, b] = [lum(fg), lum(bg)].sort((x, y) => y - x);
    const ratio = (a + 0.05) / (b + 0.05);
    const size = parseFloat(cs.fontSize), bold = Number(cs.fontWeight) >= 700;
    const need = size >= 24 || (bold && size >= 18.66) ? 3 : 4.5;
    if (ratio < need) lowContrast.push(`${ratio.toFixed(2)}:1 (needs ${need}) — ${sel(el)}`);
  });
  add('contrast', lowContrast.length ? 'fail' : 'pass', `${lowContrast.length} text elements below AA contrast` +
    (unknown.length ? `; ${unknown.length} over images/gradients need a visual check` : ''), lowContrast.concat(unknown.slice(0, 3).map(s => 'check visually: ' + s)));

  // 6. transition: all
  const tAll = [...document.body.querySelectorAll('*')].filter(el => {
    const cs = getComputedStyle(el);
    return cs.transitionProperty.split(',').some(p => p.trim() === 'all') && cs.transitionDuration.split(',').some(d => parseFloat(d) > 0);
  });
  add('transition-all', tAll.length ? 'fail' : 'pass', `${tAll.length} elements use transition: all`, tAll.map(sel));

  // 7. Reduced motion
  let hasRM = false, hasMotion = false;
  for (const sh of document.styleSheets) {
    let rules; try { rules = sh.cssRules; } catch { continue; }
    for (const r of rules) {
      if (r.media && /prefers-reduced-motion/.test(r.media.mediaText)) hasRM = true;
      if (r.type === 7 /* keyframes */ || (r.style && (r.style.animationName || r.style.transition))) hasMotion = true;
    }
  }
  add('reduced-motion', hasMotion && !hasRM ? 'fail' : 'pass', hasMotion ? (hasRM ? 'prefers-reduced-motion handled' : 'Motion found but no prefers-reduced-motion rule') : 'No motion declared');

  // 8. Names, labels, alt, lang, headings
  const imgs = [...document.images].filter(i => !i.hasAttribute('alt'));
  add('img-alt', imgs.length ? 'fail' : 'pass', `${imgs.length} images without alt`, imgs.map(i => i.src.split('/').pop()));
  const nameless = [...document.querySelectorAll('button, a[href], [role="button"]')].filter(el => visible(el) &&
    !(el.textContent.trim() || el.getAttribute('aria-label') || el.getAttribute('aria-labelledby') || el.getAttribute('title') ||
      el.querySelector('img[alt]:not([alt=""]), svg[aria-label], [aria-label]')));
  add('accessible-names', nameless.length ? 'fail' : 'pass', `${nameless.length} buttons/links without an accessible name`, nameless.map(el => el.outerHTML.slice(0, 80)));
  const unlabeled = [...document.querySelectorAll('input, select, textarea')].filter(el => {
    if (['hidden', 'submit', 'button', 'reset', 'image'].includes(el.type) || !visible(el) && !el.closest('label')) return false;
    return !(el.labels && el.labels.length) && !el.getAttribute('aria-label') && !el.getAttribute('aria-labelledby');
  });
  add('form-labels', unlabeled.length ? 'fail' : 'pass', `${unlabeled.length} form fields without a label`, unlabeled.map(sel));
  const lang = document.documentElement.getAttribute('lang');
  add('html-lang', lang ? 'pass' : 'fail', lang ? `lang="${lang}"` : 'Missing lang on <html>');
  const h1s = document.querySelectorAll('h1').length;
  add('h1', h1s === 1 ? 'pass' : 'warn', `${h1s} h1 elements (expected 1)`);

  // 9. Touch targets (mobile only); inline links inside running text are exempt
  if (touch) {
    const small = [...document.querySelectorAll('a[href], button, input:not([type="hidden"]), select, textarea, [role="button"], [role="tab"]')]
      .filter(el => visible(el) && !(el.tagName === 'A' && el.closest('p, li') && getComputedStyle(el).display === 'inline'))
      .map(el => { const t = el.closest('label') || el; const r = t.getBoundingClientRect(); return { el, w: r.width, h: r.height }; })
      .filter(o => o.w < 44 || o.h < 44);
    const bad = small.filter(o => o.w < 24 || o.h < 24);
    add('touch-targets', bad.length ? 'fail' : small.length ? 'warn' : 'pass', `${small.length} targets under 44px (${bad.length} under 24px)`,
      small.map(o => `${Math.round(o.w)}×${Math.round(o.h)} — ${sel(o.el)}`));
  }

  // 10. Generated-design tells
  const tells = [];
  document.querySelectorAll('h1, h2').forEach(h => {
    const prev = h.previousElementSibling;
    if (prev && visible(prev) && prev.textContent.trim().length < 40) {
      const cs = getComputedStyle(prev);
      if (cs.textTransform === 'uppercase' && parseFloat(cs.fontSize) < parseFloat(getComputedStyle(h).fontSize) / 2)
        tells.push('eyebrow above heading: ' + sel(prev));
    }
  });
  document.querySelectorAll('h1, h2, h3').forEach(h => {
    if (/^\s*(\[?\s*0\d|[IVX]{1,4}\.)\s/.test(h.textContent)) tells.push('decorative numbering? ' + sel(h));
    if (h.querySelector('br') && h.querySelector('em, i')) tells.push('headline split with <br> + italic: ' + sel(h));
  });
  const metaDots = textEls.filter(el => /\S\s·\s\S.*\s·\s/.test(el.textContent)).map(sel);
  metaDots.forEach(s => tells.push('middle-dot meta string: ' + s));
  add('design-tells', tells.length ? 'warn' : 'pass', `${tells.length} possible generated-design defaults`, tells);

  // 11. Dashes in copy (warning only: user text and pt-BR grammar can legitimately use them)
  const dashes = textEls.filter(el => /\s[—–]\s|\w—\w/.test([...el.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join(''))).map(sel);
  add('dashes', dashes.length ? 'warn' : 'pass', `${dashes.length} text elements with em/en dashes (keep only user text or grammatical uses)`, dashes);

  // 12. Off-token colors
  const tokenColors = new Set();
  const probe = document.createElement('i'); document.body.appendChild(probe);
  for (const sh of document.styleSheets) {
    let rules; try { rules = sh.cssRules; } catch { continue; }
    const walk = list => { for (const r of list) {
      if (r.style) for (const p of r.style) if (p.startsWith('--')) {
        probe.style.color = ''; probe.style.color = `var(${p})`;
        const c = getComputedStyle(probe).color; if (c && probe.style.color) tokenColors.add(c);
      }
      if (r.cssRules) walk(r.cssRules);
    } };
    walk(rules);
  }
  probe.remove();
  if (tokenColors.size) {
    tokenColors.add('rgba(0, 0, 0, 0)'); tokenColors.add('rgb(0, 0, 0)'); tokenColors.add('rgb(255, 255, 255)');
    const off = new Map();
    [...document.body.querySelectorAll('*')].filter(visible).forEach(el => {
      const cs = getComputedStyle(el);
      [['color', cs.color], ['background', cs.backgroundColor], ['border', Number.parseFloat(cs.borderTopWidth) > 0 ? cs.borderTopColor : null]]
        .forEach(([k, c]) => { if (c && !tokenColors.has(c) && !/rgba\(.*,\s*0\)$/.test(c) && !off.has(c)) off.set(c, `${k} ${sel(el)}`); });
    });
    add('off-token-colors', off.size ? 'warn' : 'pass', `${off.size} colors not defined as tokens`, [...off.entries()].map(([c, s]) => `${c} — ${s}`));
  } else {
    add('off-token-colors', 'warn', 'No CSS custom properties found; cannot check colors against tokens');
  }

  return out;
}

/* Text over <canvas>: CSS cannot tell the background, so sample the rendered pixels behind each text. */
async function canvasContrast(page) {
  const count = await page.locator('canvas').count();
  const low = new Map();
  let tested = 0;
  for (let i = 0; i < count; i++) {
    const canvas = page.locator('canvas').nth(i);
    if (!(await canvas.isVisible())) continue;
    await canvas.evaluate(c => c.scrollIntoView({ block: 'start', behavior: 'instant' }));
    await page.waitForTimeout(900);
    const texts = await canvas.evaluate(c => {
      const cr = c.getBoundingClientRect();
      const list = [];
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n; (n = walker.nextNode());) {
        const el = n.parentElement;
        if (!n.textContent.trim() || !el || el.closest('script,style,noscript,[data-audit-ignore]')) continue;
        const cs = getComputedStyle(el);
        if (cs.visibility === 'hidden' || !el.checkVisibility({ opacityProperty: true })) continue;
        const range = document.createRange(); range.selectNodeContents(n);
        for (const r of range.getClientRects()) {
          const x = Math.max(r.left, cr.left, 0), y = Math.max(r.top, cr.top, 0);
          const w = Math.min(r.right, cr.right, innerWidth) - x, h = Math.min(r.bottom, cr.bottom, innerHeight) - y;
          if (w < 4 || h < 4) continue;
          const size = parseFloat(cs.fontSize);
          list.push({ x, y, w, h, color: cs.color, need: size >= 24 || (size >= 18.66 && Number(cs.fontWeight) >= 700) ? 3 : 4.5, text: n.textContent.trim().slice(0, 40) });
        }
      }
      return list;
    });
    const hide = await page.addStyleTag({ content: '*, *::before, *::after { color: transparent !important; -webkit-text-fill-color: transparent !important; text-shadow: none !important; transition: none !important; caret-color: transparent !important; }' });
    const shot = (await page.screenshot()).toString('base64');
    await hide.evaluate(s => s.remove());
    tested += texts.length;
    const found = await page.evaluate(async ({ shot, texts }) => {
      const img = new Image(); img.src = 'data:image/png;base64,' + shot; await img.decode();
      const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
      const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0);
      const k = img.width / innerWidth;
      const lum = v => { const [r, gg, b] = v.map(n => { n /= 255; return n <= 0.03928 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * gg + 0.0722 * b; };
      const out = [];
      for (const t of texts) {
        const d = g.getImageData(t.x * k, t.y * k, Math.max(1, t.w * k), Math.max(1, t.h * k)).data;
        const fg = lum((t.color.match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).map(Number));
        const ratios = [];
        for (let p = 0; p < d.length; p += 16) { const b = lum([d[p], d[p + 1], d[p + 2]]); ratios.push((Math.max(fg, b) + 0.05) / (Math.min(fg, b) + 0.05)); }
        ratios.sort((a, b) => a - b);
        const worst = ratios[Math.floor(ratios.length * 0.05)]; // ignore stray antialiased pixels
        if (worst < t.need) out.push([t.text, `${worst.toFixed(2)}:1 (needs ${t.need}): "${t.text}"`]);
      }
      return out;
    }, { shot, texts });
    found.forEach(([k, v]) => low.set(k, v));
  }
  await page.evaluate(() => scrollTo(0, 0));
  return { level: low.size ? 'fail' : 'pass', message: `${low.size} texts below AA over canvas (${tested} text boxes sampled, one frame each)`, samples: [...low.values()].slice(0, 12) };
}

/* A canvas must hold still under prefers-reduced-motion. */
async function canvasReducedMotion(browser) {
  const ctx = await browser.newContext({ viewport: VIEWPORTS[0], reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto(target, { waitUntil: 'networkidle' }).catch(() => {});
  await page.waitForTimeout(waitMs);
  const moving = [];
  const canvases = page.locator('canvas');
  for (let i = 0; i < await canvases.count(); i++) {
    if (!(await canvases.nth(i).isVisible())) continue;
    await canvases.nth(i).evaluate(c => c.scrollIntoView({ block: 'start', behavior: 'instant' }));
    await page.waitForTimeout(900);
    const a = await page.screenshot(); await page.waitForTimeout(700); const b = await page.screenshot();
    if (!a.equals(b)) moving.push(`canvas ${i + 1}`);
  }
  await ctx.close();
  return { level: moving.length ? 'fail' : 'pass', message: `${moving.length} canvases still moving under prefers-reduced-motion`, samples: moving };
}

(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await pw.chromium.launch();
  const report = { target, date: new Date().toISOString(), viewports: {} };

  for (const vp of VIEWPORTS) {
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, hasTouch: !!vp.touch, isMobile: !!vp.touch, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    const consoleErrors = [];
    page.on('console', m => { if (m.type() === 'error') consoleErrors.push(m.text()); });
    page.on('pageerror', e => consoleErrors.push(e.message));
    await page.goto(target, { waitUntil: 'networkidle' }).catch(e => consoleErrors.push('navigation: ' + e.message));
    await page.waitForTimeout(waitMs);

    await page.screenshot({ path: path.join(outDir, `${vp.name}-top.png`) });
    // Scroll through once so lazy content and scroll-triggered reveals render.
    await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += innerHeight * 0.8) { scrollTo(0, y); await new Promise(r => setTimeout(r, 120)); } scrollTo(0, 0); });
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(outDir, `${vp.name}-full.png`), fullPage: true });

    const result = await page.evaluate(inspect, { maxSizes, touch: !!vp.touch });
    result.consoleErrors = consoleErrors.slice(0, 12);
    result.checks['console-errors'] = {
      level: consoleErrors.length ? 'fail' : 'pass',
      message: `${consoleErrors.length} console or page errors`,
      samples: consoleErrors.slice(0, 12),
    };

    if (axe && vp.name === 'desktop') {
      await page.addScriptTag({ content: axe.source });
      const axeRes = await page.evaluate(async () => (await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] })).violations
        .map(v => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.length, sample: v.nodes[0] && v.nodes[0].target.join(' ') })));
      result.axe = axeRes;
      result.checks.axe = {
        level: axeRes.length ? 'fail' : 'pass',
        message: `${axeRes.length} WCAG violation types (axe-core)`,
        samples: axeRes.map(v => `${v.id} (${v.nodes}): ${v.sample}`),
      };
    }
    if (await page.locator('canvas').count()) {
      result.checks['canvas-contrast'] = await canvasContrast(page);
      if (vp.name === 'desktop') result.checks['canvas-reduced-motion'] = await canvasReducedMotion(browser);
    }
    report.viewports[vp.name] = result;
    await ctx.close();
  }
  await browser.close();

  fs.writeFileSync(path.join(outDir, 'audit.json'), JSON.stringify(report, null, 2));

  // Console summary
  const icon = { pass: '✓', warn: '!', fail: '✗' };
  let fails = 0, warns = 0;
  for (const [vp, res] of Object.entries(report.viewports)) {
    console.log(`\n── ${vp} ──`);
    for (const [id, c] of Object.entries(res.checks)) {
      if (c.level === 'fail') fails++; if (c.level === 'warn') warns++;
      console.log(`${icon[c.level]} ${id}: ${c.message}`);
      if (c.level !== 'pass') c.samples.slice(0, 5).forEach(s => console.log(`    · ${s}`));
    }
  }
  console.log(`\n${fails} fails, ${warns} warnings. Screenshots and audit.json in ${outDir}`);
  if (!axe) console.log('Tip: npm i -g axe-core (or --use-project-deps in a trusted project) for an additional WCAG pass.');
})().catch(e => { console.error(e); process.exit(1); });
