// Captures frozen frames. Usage: T=5 PAGE=DIRECTIONS.html THEME=light node scripts/shot.cjs <width> <height> <beat> <tag> a b c   (saves to /tmp/agw-shots)
const path = require('path'), fs = require('fs');
const { chromium } = require(path.resolve(__dirname, '../../../site/node_modules/playwright'));
const [, , w, h, beat, tag, ...ids] = process.argv, out = '/tmp/agw-shots';
fs.mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.launch();
  for (const id of ids) {
    const p = await b.newPage({ viewport: { width: +w, height: +h } });
    p.on('pageerror', (e) => console.log(id, 'ERR', e.message));
    await p.goto(`file://${path.resolve(__dirname, '../design', process.env.PAGE || 'DIRECTIONS.html')}?theme=${process.env.THEME || 'light'}&t=${process.env.T || 5}&beat=${beat}#${id}`);
    await p.waitForTimeout(3500); await p.screenshot({ path: `${out}/${tag}-${id}.png` }); console.log(`${out}/${tag}-${id}.png`); await p.close();
  }
  await b.close();
})();
