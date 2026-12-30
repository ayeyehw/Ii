// node pruebas/foto.mjs <carpeta de simula> <carpeta de three> : dibuja lo que guardó simula.luau con la misma cámara y luces parecidas a las
// de Roblox. Es una aproximación para revisar lugares, tamaños y orden; los colores finales se ajustan en Studio.
import {createRequire} from 'node:module'; import {readFileSync, readdirSync, writeFileSync} from 'node:fs'; import {createServer} from 'node:http'; import {resolve} from 'node:path';
const [, , DE, TRES] = process.argv, {chromium} = (() => { try { return createRequire(resolve(TRES) + '/')('playwright'); } catch { return createRequire('/')('playwright'); } })(); // playwright sale de la misma carpeta que three
const pagina = `<body style="margin:0"><canvas id=c></canvas><script type=module>
import * as T from '/three.js';
window.dibuja = async (n) => {
  const s = await (await fetch('/' + n + '.json')).json(), [w, h] = s.vista, r = new T.WebGLRenderer({canvas: c, antialias: false, preserveDrawingBuffer: true}); r.setPixelRatio(2); r.setSize(w, h); r.outputColorSpace = T.LinearSRGBColorSpace; r.setClearColor(0x191247);
  const ten = {}, tex = async (i) => ten[i] ??= (async () => { const b = await (await fetch('/' + i + '.rgba')).arrayBuffer(), v = new DataView(b), t = new T.DataTexture(new Uint8Array(b, 8), v.getUint32(0, true), v.getUint32(4, true)); t.magFilter = t.minFilter = T.NearestFilter; t.flipY = true; t.needsUpdate = true; return t; })();
  const mat = (c) => new T.Matrix4().set(c[3], c[4], c[5], c[0], c[6], c[7], c[8], c[1], c[9], c[10], c[11], c[2], 0, 0, 0, 1), esc = new T.Scene(), cam = new T.PerspectiveCamera(s.lente, w / h, 1, 2000); cam.matrixAutoUpdate = false; cam.matrix.copy(mat(s.camara));
  const L = Array.isArray(s.luces) ? s.luces : [], N = Math.max(1, L.length);
  for (const p of s.piezas) { const im = p.i && await tex(p.i), ma = p.m && await tex(p.m);
    const g = p.i ? new T.PlaneGeometry(p.t[0], p.t[1]).translate(0, 0, p.t[2] / 2) : new T.BoxGeometry(...p.t);
    const m = new T.ShaderMaterial({transparent: !!p.i, depthWrite: !p.i, uniforms: {t: {value: im}, k: {value: ma}, e: {value: ma ? p.e : 0}, a: {value: p.a ?? 1}, am: {value: s.ambiente}, co: {value: p.color ?? [1, 1, 1]}, lp: {value: L.length ? L.map((l) => new T.Vector4(l[0], l[1], l[2], l[6])) : [new T.Vector4()]}, lc: {value: L.length ? L.map((l) => new T.Vector3(l[3], l[4], l[5]).multiplyScalar(l[7])) : [new T.Vector3()]}},
      vertexShader: 'varying vec2 u; varying vec3 q, n; void main(){u=uv;vec4 w=modelMatrix*vec4(position,1.);q=w.xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}',
      fragmentShader: 'uniform sampler2D t,k;uniform float e,a;uniform vec3 am,co;uniform vec4 lp[' + N + '];uniform vec3 lc[' + N + '];varying vec2 u;varying vec3 q,n;void main(){vec4 c=' + (im ? 'texture2D(t,u)' : 'vec4(co,1.)') + ';if(c.a<.01)discard;vec3 l=am;for(int i=0;i<' + N + ';i++){vec3 d=lp[i].xyz-q;float r=length(d);if(r<lp[i].w){float f=1.-r/lp[i].w;l+=lc[i]*f*f*max(0.,dot(n,d/r)*.6+.4);}}' + (ma ? 'l+=texture2D(k,u).rgb*e;' : '') + 'gl_FragColor=vec4(min(c.rgb*l,1.),c.a*a);}'});
    const o = new T.Mesh(g, m); o.matrixAutoUpdate = false; o.matrix.copy(mat(p.c)); o.renderOrder = -Math.hypot(p.c[0] - s.camara[0], p.c[1] - s.camara[1], p.c[2] - s.camara[2]); esc.add(o); } // Roblox ordena lo transparente por el centro de la pieza
  esc.updateMatrixWorld(true); cam.updateMatrixWorld(true); r.render(esc, cam); r.dispose();
  const col = (c) => 'rgba(' + c.slice(0, 3).map((v) => Math.round(v * 255)) + ',' + (c[3] ?? 1) + ')', hechos = [], G = Array.isArray(s.gui) ? s.gui : [];
  for (const q of G) { const d = document.createElement('div'), pa = q.de ? hechos[q.de - 1] : null, z = d.style; hechos.push(Object.assign(d, {q}));
    z.cssText = 'position:absolute;box-sizing:border-box;display:flex;font-family:Montserrat,Arial;font-weight:700;line-height:1.2'; z.left = q.x - (pa ? pa.q.x : 0) + 'px'; z.top = q.y - (pa ? pa.q.y : 0) + 'px'; z.width = q.w + 'px'; z.height = q.h + 'px';
    if (q.fondo) z.background = col(q.fondo); if (q.radio) z.borderRadius = q.radio + 'px'; if (q.raya) z.boxShadow = '0 0 0 ' + q.raya[4] + 'px ' + col(q.raya); if (q.corta) z.overflow = 'hidden';
    if (q.s) { const e = document.createElement('span'); e.textContent = q.s; e.style.cssText = 'white-space:' + (q.parte ? 'pre-wrap' : 'pre'); d.append(e); z.fontSize = q.tam * .9 + 'px'; z.color = col(q.color); z.justifyContent = q.ax === 'Left' ? 'flex-start' : q.ax === 'Right' ? 'flex-end' : 'center'; z.textAlign = q.ax === 'Left' ? 'left' : 'center'; z.alignItems = q.ay === 'Top' ? 'flex-start' : q.ay === 'Bottom' ? 'flex-end' : 'center'; z.paddingBottom = (q.bajo ?? 0) + 'px'; if (q.borde) z.textShadow = '0 0 2px #181228,0 0 2px #181228'; }
    if (q.i) { const t = await tex(q.i), k = document.createElement('canvas'); k.width = t.image.width; k.height = t.image.height; k.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(t.image.data), k.width, k.height), 0, 0); k.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;opacity:' + q.a + (q.negro ? ';filter:brightness(.1)' : ''); d.append(k); }
    (pa ?? document.body).append(d); }
  return [w, h];
};
window.listo = 1;</script>`;
const srv = createServer((q, a) => { const u = q.url.slice(1); if (!u) return a.setHeader('content-type', 'text/html'), a.end(pagina); try { a.setHeader('content-type', u.endsWith('.js') ? 'text/javascript' : 'application/octet-stream'); a.end(readFileSync(/^three(\.\w+)?\.js$/.test(u) ? TRES + '/node_modules/three/build/' + u.replace('three.js', 'three.module.js') : DE + '/' + u)); } catch { a.statusCode = 404; a.end(); } }).listen(0);
await new Promise((r) => srv.on('listening', r));
const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist']}), p = await b.newPage({deviceScaleFactor: 2}); p.on('pageerror', (e) => console.log('error', e.message)); p.on('console', (m) => m.type() === 'error' && console.log(m.text().slice(0, 300)));
for (const f of readdirSync(DE).filter((x) => x.endsWith('.json'))) { await p.goto('http://localhost:' + srv.address().port); await p.waitForFunction('window.listo'); const n = f.slice(0, -5); const [w, h] = await p.evaluate((n) => window.dibuja(n), n); await p.setViewportSize({width: w, height: h}); await p.screenshot({path: DE + '/' + n + '.png'}); }
await b.close(); srv.close();
