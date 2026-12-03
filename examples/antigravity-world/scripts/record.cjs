// Renders the opening film into design/film/. Needs ffmpeg. Usage: node scripts/record.cjs [light-wide dark-wide light-narrow dark-narrow]
// FPS=60 WORKERS=8 by default. Frames are split between browsers, then encoded with a keyframe every second for seeking.
const path = require('path'), fs = require('fs'), { execFileSync } = require('child_process');
const root = path.resolve(__dirname, '..'), { chromium } = require(path.join(root, '../../site/node_modules/playwright'));
const FPS = +(process.env.FPS || 60), WORKERS = +(process.env.WORKERS || 8), out = path.join(root, 'design/film'), STILL = 26.2;
const SIZE = { wide: [900, 790, 1.6], narrow: [390, 640, 2] }, jobs = process.argv.slice(2).length ? process.argv.slice(2) : ['light-wide', 'dark-wide', 'light-narrow', 'dark-narrow'];
execFileSync(path.join(root, 'node_modules/.bin/esbuild'), ['src/film.js', '--bundle', '--minify', '--format=iife', '--outfile=.render/film.js'], { cwd: root });
fs.mkdirSync(out, { recursive: true });
(async () => {
  for (const job of jobs) {
    const [theme, shape] = job.split('-'), [w, h, dpr] = SIZE[shape], dir = path.join(root, '.render', job); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    let next = 0, total = Infinity; const from = Date.now();
    await Promise.all(Array.from({ length: WORKERS }, async () => {
      const b = await chromium.launch(), p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, colorScheme: theme }); // tokens.css follows the color scheme
      p.on('pageerror', (e) => { console.error(e.message); process.exit(1); });
      await p.goto(`file://${root}/src/film.html${shape === 'narrow' ? '?narrow' : ''}`); await p.waitForFunction(() => document.querySelector('section').film, null, { timeout: 120000 });
      total = Math.round((await p.evaluate(() => document.querySelector('section').film.length)) * FPS); if (process.env.LIMIT) total = +process.env.LIMIT;
      while (next < total) {
        const i = next++; const url = await p.evaluate((t) => { document.querySelector('section').film.seek(t); return document.querySelector('[data-scene] canvas:last-of-type').toDataURL('image/jpeg', 0.97); }, i / FPS);
        fs.writeFileSync(path.join(dir, String(i).padStart(5, '0') + '.jpg'), Buffer.from(url.split(',')[1], 'base64'));
      }
      await b.close();
    }));
    const src = ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(dir, '%05d.jpg')], color = ['-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709'];
    execFileSync('ffmpeg', [...src, ...color, '-c:v', 'libx264', '-crf', '30', '-preset', 'slow', '-g', String(FPS), '-movflags', '+faststart', path.join(out, job + '.mp4')]);
    fs.copyFileSync(path.join(dir, String(Math.min(total - 1, Math.round(STILL * FPS))).padStart(5, '0') + '.jpg'), path.join(out, job + '.jpg'));
    console.log(job, total, 'frames', Math.round((Date.now() - from) / 1000) + 's', (fs.statSync(path.join(out, job + '.mp4')).size / 1e6).toFixed(1) + ' MB');
  }
})();
