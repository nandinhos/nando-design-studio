// Checks on every direction: the scene moves, a beat button answers, pause stops it, no console errors.
const path = require('path');
const { chromium } = require(path.resolve(__dirname, '../../../site/node_modules/playwright'));
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  await p.goto(`file://${path.resolve(__dirname, '../design/DIRECTIONS.html')}`);
  for (const id of 'abc') {
    await p.evaluate((i) => document.getElementById(i).scrollIntoView({ behavior: 'instant' }), id); await p.waitForTimeout(3000);
    const s = p.locator('#' + id), c = s.locator('canvas'), x = await c.screenshot(); await p.waitForTimeout(700); const y = await c.screenshot();
    await s.locator('[data-beat]').nth(2).click(); await p.waitForTimeout(200);
    const click = await s.locator('[data-beat]').nth(2).getAttribute('aria-pressed');
    await s.locator('[data-pause]').click(); await p.waitForTimeout(500); const m = await c.screenshot(); await p.waitForTimeout(700); const n = await c.screenshot();
    console.log(id, { move: !x.equals(y), click, pauses: m.equals(n) });
  }
  console.log('errors', errs); await b.close();
})();
