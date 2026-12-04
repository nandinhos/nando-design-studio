// Local preview of design/ with byte ranges, which video seeking needs. Usage: npm run serve   (PORT=4330)
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '../design'), port = +(process.env.PORT || 4330);
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.mp4': 'video/mp4', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2', '.md': 'text/plain; charset=utf-8', '.svg': 'image/svg+xml' };
http.createServer((q, r) => {
  let u; try { u = new URL(q.url, 'http://x'); } catch { r.writeHead(400).end(); return; }
  let rel; try { rel = decodeURIComponent(u.pathname); } catch { r.writeHead(400).end(); return; }
  let f = path.resolve(root, '.' + rel);
  if (f !== root && !f.startsWith(root + path.sep)) { r.writeHead(404).end('404'); return; }
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) {
    if (!rel.endsWith('/')) { r.writeHead(301, { Location: rel + '/' + u.search }).end(); return; }
    f = path.join(f, 'index.html');
  }
  if (!f.startsWith(root + path.sep) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404).end('404'); return; }
  const size = fs.statSync(f).size, m = /^bytes=(\d*)-(\d*)$/.exec(q.headers.range || ''), h = { 'Content-Type': types[path.extname(f)] || 'application/octet-stream', 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-cache' };
  let a = 0, b = size - 1, code = 200;
  if (m && (m[1] || m[2])) { a = m[1] ? +m[1] : Math.max(0, size - +m[2]); b = m[1] && m[2] ? Math.min(+m[2], size - 1) : size - 1; if (a > b) { r.writeHead(416, { 'Content-Range': `bytes */${size}` }).end(); return; } code = 206; h['Content-Range'] = `bytes ${a}-${b}/${size}`; }
  r.writeHead(code, { ...h, 'Content-Length': b - a + 1 }); if (q.method === 'HEAD') { r.end(); return; } fs.createReadStream(f, { start: a, end: b }).on('error', () => r.destroy()).pipe(r);
}).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}/`));
