// Checks on DIRECTIONS.html, system.html, index.html, and en/index.html:
// scenes move, beat buttons answer, pause stops motion, interactive controls work, no overflow, 0 console errors.
const path = require('path');
const { chromium } = require(path.resolve(__dirname, '../../../site/node_modules/playwright'));

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  const errs = [];
  const fails = [];
  const check = (name, ok) => { if (!ok) fails.push(name); return ok; };

  p.on('pageerror', (e) => errs.push(e.message));
  p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));

  for (const [page, ids] of [
    ['DIRECTIONS.html', ['a', 'b', 'c']],
    ['system.html', ['abertura', 'fluxo']],
    ['index.html', ['abertura', 'fluxo']],
    ['en/index.html', ['opening', 'flow']],
  ]) {
    await p.goto(`file://${path.resolve(__dirname, '../design', page)}?theme=light`);
    for (const id of ids) {
      await p.evaluate((i) => document.getElementById(i).scrollIntoView({ behavior: 'instant' }), id);
      await p.waitForTimeout(3000);
      const s = p.locator('#' + id), c = s.locator('canvas, video').last();
      const x = await c.screenshot();
      await p.waitForTimeout(700);
      const y = await c.screenshot();
      await s.locator('[data-beat]').nth(2).click();
      await p.waitForTimeout(200);
      const click = await s.locator('[data-beat]').nth(2).getAttribute('aria-pressed');
      await s.locator('[data-pause]').click();
      await p.waitForTimeout(1300);
      const m = await c.screenshot();
      await p.waitForTimeout(700);
      const n = await c.screenshot();
      const res = { move: !x.equals(y), click, pauses: m.equals(n) };
      check(`${page}#${id}.move`, res.move);
      check(`${page}#${id}.click`, res.click === 'true');
      check(`${page}#${id}.pauses`, res.pauses);
      console.log(`${page}#${id}`, res);
    }
  }

  // system.html interactive checks
  await p.goto(`file://${path.resolve(__dirname, '../design/system.html')}?theme=light`);
  await p.evaluate(() => document.getElementById('fluxo').scrollIntoView({ behavior: 'instant' }));
  await p.waitForTimeout(1500);
  await p.locator('#fluxo [data-pause]').click();
  await p.waitForTimeout(400);
  const sysBefore = await p.locator('#fluxo canvas').screenshot();
  await p.locator('input[value=dark]').check({ force: true });
  await p.waitForTimeout(500);
  const sysRes = { theme: !sysBefore.equals(await p.locator('#fluxo canvas').screenshot()) };
  await p.locator('#t-core').click();
  await p.keyboard.press('ArrowRight');
  sysRes.tabs = (await p.locator('#p-enh').isVisible()) && !(await p.locator('#p-gov').isVisible());
  await p.locator('[data-menu]').click();
  sysRes.menu = await p.locator('#menu').isVisible();
  await p.locator('[data-toast]').click();
  await p.waitForTimeout(500);
  sysRes.toast = await p.locator('#toast').isVisible();
  await p.locator('[data-open]').click();
  sysRes.modal = await p.locator('#modal').isVisible();
  await p.keyboard.press('Escape');
  sysRes.closes = !(await p.locator('#modal').isVisible());
  Object.entries(sysRes).forEach(([k, v]) => check(`system.${k}`, v));
  console.log('system.components', sysRes);

  // index.html and en/index.html interactive checks
  for (const [page, flowId] of [['index.html', 'fluxo'], ['en/index.html', 'flow']]) {
    await p.setViewportSize({ width: 1440, height: 900 });
    await p.goto(`file://${path.resolve(__dirname, '../design', page)}?theme=light`);
    await p.evaluate((id) => document.getElementById(id).scrollIntoView({ behavior: 'instant' }), flowId);
    await p.waitForTimeout(1200);
    await p.locator(`#${flowId} [data-pause]`).click();
    await p.waitForTimeout(400);
    const lightFlow = await p.locator(`#${flowId} canvas`).screenshot();
    await p.locator('input[name="theme"][value="dark"]').check({ force: true });
    await p.waitForTimeout(500);
    const themeRepaints = !lightFlow.equals(await p.locator(`#${flowId} canvas`).screenshot());
    const darkAttr = (await p.evaluate(() => document.documentElement.dataset.theme)) === 'dark';

    // Film base resolution check (ensures video loaded with duration > 0)
    const videoReady = await p.evaluate(() => {
      const v = document.querySelector('[data-scene="film"] video');
      return Boolean(v && v.currentSrc && v.readyState >= 1);
    });

    // Repositories tabs
    await p.locator('#tab-core').click();
    await p.keyboard.press('ArrowRight');
    const repoTabs = (await p.locator('#panel-enh').isVisible()) && !(await p.locator('#panel-core').isVisible());

    // Hook chain simulator: switch to destructive command -> Safety Gate fails; switch to APP Desktop 2.0 -> unknown
    await p.locator('input[name="hook-scenario"][value="db"]').check({ force: true });
    const hookFail = (await p.locator('[data-link="1"]').getAttribute('data-state')) === 'fail';
    await p.locator('input[name="hook-scenario"][value="desktop"]').check({ force: true });
    const hookUnknown = (await p.locator('[data-link="3"]').getAttribute('data-state')) === 'unknown';

    // Evidence search + empty state + clear
    await p.locator('#ev-search').fill('zzzz-no-match');
    const evEmptyOn = await p.locator('#ev-empty').isVisible();
    await p.locator('#ev-clear').click();
    const evCleared = !(await p.locator('#ev-empty').isVisible()) && (await p.locator('#ev-scroll').isVisible());

    // Hypothesis simulator: > 22 KB fails with aria-invalid + .error; <= 22 KB passes with toast
    await p.locator('#hyp-title').fill('Reduzir custo de leitura no Elo 3 em 18 por cento');
    await p.locator('#hyp-kb').fill('23,4');
    await p.locator('#hyp-rollback').fill('Remover regra e restaurar commit anterior');
    await p.locator('#hyp-form button[type="submit"]').click();
    const kbInvalid = (await p.locator('#hyp-kb').getAttribute('aria-invalid')) === 'true' && (await p.locator('#hyp-kb-e').isVisible());

    await p.locator('#hyp-kb').fill('21,8');
    await p.locator('#hyp-form button[type="submit"]').click();
    await p.waitForTimeout(300);
    const formOk = (await p.locator('#hyp-result').isVisible()) && (await p.locator('#toast').getAttribute('data-on')) === 'true';

    // Mobile menu (.nav-small) + overflow across 390, 768, 1440
    const overflow = {};
    for (const w of [390, 768, 1440]) {
      await p.setViewportSize({ width: w, height: 844 });
      await p.waitForTimeout(150);
      overflow[w] = await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
    }
    await p.setViewportSize({ width: 390, height: 844 });
    await p.waitForTimeout(150);
    const menuClosed = !(await p.locator('#site-menu').isVisible());
    await p.locator('[data-menu]').click();
    const menuOpened = await p.locator('#site-menu').isVisible();

    const r = { themeRepaints, darkAttr, videoReady, repoTabs, hookFail, hookUnknown, evEmptyOn, evCleared, kbInvalid, formOk, menuClosed, menuOpened, overflow390: overflow[390], overflow768: overflow[768], overflow1440: overflow[1440] };
    Object.entries(r).forEach(([k, v]) => check(`${page}.${k}`, v));
    console.log(`${page}.app`, r);
  }

  console.log('errors', errs);
  console.log('fails', fails);
  await b.close();
  if (errs.length || fails.length) process.exit(1);
})();
