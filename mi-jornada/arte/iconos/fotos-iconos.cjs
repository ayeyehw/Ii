const http = require('http'), fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const [dir, sal] = process.argv.slice(2); fs.mkdirSync(sal, {recursive: true});
const T = {'.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json'};
const srv = http.createServer((q, r) => { let u = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (u === '/') u = '/index.html';
  const f = path.join(dir, u); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); }
  if (u === '/index.html') d = Buffer.from('<!doctype html><html><head><meta charset="utf-8"></head><body>' + d + '</body></html>');
  r.writeHead(200, {'content-type': T[path.extname(f)] || 'application/octet-stream'}); r.end(d); }); });
(async () => {
  await new Promise((ok) => srv.listen(0, ok));
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 800, height: 600 } });
  const NM = path.join(__dirname, 'prueba/3d/node_modules/three');
  await p.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', (rt) => { const u = new URL(rt.request().url()).pathname.replace('/npm/three@0.170.0', ''); rt.fulfill({ path: path.join(NM, u), contentType: 'text/javascript' }); });
  await p.route('https://fonts.googleapis.com/**', (rt) => rt.fulfill({status: 200, contentType: 'text/css', body: ''}));
  p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.goto(`http://localhost:${srv.address().port}/?nuevo=1#tito=0`);
  await p.waitForFunction(() => window.LISTO === true, null, { timeout: 240000, polling: 500 });
  await p.evaluate(() => window.__pausa(true));
  const claves = await p.evaluate(() => window.__clavesMuebles());
  for (const k of claves) {
    const u = await p.evaluate((k) => window.__fotoMueble(k, {tam: 256}), k);
    fs.writeFileSync(path.join(sal, k + '.png'), Buffer.from(u.split(',')[1], 'base64')); console.log(k);
  }
  await b.close(); srv.close();
})();
