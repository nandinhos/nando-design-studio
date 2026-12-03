// Checks on every scene of both pages: the scene moves, a beat button answers, pause stops it, no console errors.
const path = require('path');
const { chromium } = require(path.resolve(__dirname, '../../../site/node_modules/playwright'));
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  for (const [page, ids] of [['DIRECTIONS.html', ['a', 'b', 'c']], ['system.html', ['abertura', 'fluxo']]]) {
  await p.goto(`file://${path.resolve(__dirname, '../design', page)}?theme=light`);
  for (const id of ids) {
    await p.evaluate((i) => document.getElementById(i).scrollIntoView({ behavior: 'instant' }), id); await p.waitForTimeout(3000);
    const s = p.locator('#' + id), c = s.locator('canvas, video').last(), x = await c.screenshot(); await p.waitForTimeout(700); const y = await c.screenshot();
    await s.locator('[data-beat]').nth(2).click(); await p.waitForTimeout(200);
    const click = await s.locator('[data-beat]').nth(2).getAttribute('aria-pressed');
    await s.locator('[data-pause]').click(); await p.waitForTimeout(1300); const m = await c.screenshot(); await p.waitForTimeout(700); const n = await c.screenshot();
    console.log(id, { move: !x.equals(y), click, pauses: m.equals(n) });
  }
  }
  // system.html: theme repaints a paused scene, and the interactive components answer.
  const dark = async () => p.locator('#fluxo canvas').screenshot(), l = await dark();
  await p.locator('input[value=dark]').check({ force: true }); await p.waitForTimeout(500);
  const r = { theme: !l.equals(await dark()) };
  await p.locator('#t-core').click(); await p.keyboard.press('ArrowRight'); r.tabs = await p.locator('#p-enh').isVisible() && !(await p.locator('#p-gov').isVisible());
  await p.locator('[data-menu]').click(); r.menu = await p.locator('#menu').isVisible();
  await p.locator('[data-toast]').click(); await p.waitForTimeout(500); r.toast = await p.locator('#toast').isVisible();
  await p.locator('[data-open]').click(); r.modal = await p.locator('#modal').isVisible(); await p.keyboard.press('Escape'); r.closes = !(await p.locator('#modal').isVisible());
  console.log('components', r);
  console.log('errors', errs); await b.close();
})();
