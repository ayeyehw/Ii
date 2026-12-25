// El Capitán Salva y Berta en cada pantalla: el cañón, las balas grandes que rebotan, la pólvora en el piso y la alabarda. La pelea la piensa
// calabozo-capitan.mjs en la pantalla del anfitrión; aquí cada quien lo dibuja y decide si lo tocaron. A Berta y a las balas grandes también se les pega.
import {CAP, bolaEn, mandarBola, pegarBerta, polvoraEn, miras, cuadroCap, cuadroBerta} from './calabozo-capitan.mjs';
const W = 128, H = 124, PX = 64, PY = 100, r2 = (v) => Math.round(v * 100) / 100;

export function crearBerta(J) {
  const c = () => J.clock(), t = () => J.clock() - J.atras(), suyo = (j) => !!(j && j.otro === 'capitan');
  let dueno = null, berta = null, vis = null, bolas = new Map(), ant = null, rueda = 0, polvo = 0, vapor = 0, ardio = 0, quemado = [], resto = null, tono = null;
  const nuevo = (j) => { dueno = j; bolas = new Map(); berta = {jefe: true, cosa: 'berta', x: 0, y: 0, r: 15, esc: 1, hp: 1, max: 1, st: '', pesa: 36}; vis = ant = resto = null; ardio = 0; quemado = []; };
  const hojaDe = (h) => (h === 'capitan' ? J.hoja('capitan') : J.cosas()?.[h]);
  // el punto i de la pólvora, contado desde la punta que él prende (la última que dejó)
  const grano = (p, i) => { const k = p.length - 2 - i * 2; return [p[k], p[k + 1]]; };

  // ---------- las balas grandes ----------
  function balas(j) {
    const q = t(), van = new Set(), yo = J.yo();
    for (const o of j.bolas || []) {
      const p = bolaEn(o, q); if (p.fin) continue; van.add(o[0]); let b = bolas.get(o[0]);
      if (!b) bolas.set(o[0], b = {o: {jefe: true, cosa: 'bola', n: o[0], x: p.x, y: p.y, r: 12, esc: 1, hp: 1, max: 1, st: ''}, b: 0, no: 0, mia: 0, x: p.x, y: p.y, va: 0});
      if (o[7] && !b.mia) { b.mia = 1; b.b = 0; b.x = p.x; b.y = p.y; } b.q = o;
      if (p.b > b.b) { b.b = p.b; J.son('x-bote', 0.75, 0.92 + Math.random() * 0.16); J.vfx('aterriza', p.x, p.y - 4, 0.45); J.temblor(2.5); }
      b.va += Math.hypot(p.x - b.x, p.y - b.y); b.x = b.o.x = p.x; b.y = b.o.y = p.y;
      if (!b.mia && !j.entrando && !J.intro() && yo.hp > 0 && Math.hypot(yo.x - p.x, yo.y - p.y) < 13) J.herirme(1, {x: p.x, y: p.y, quien: 'j:capitan'});
    }
    for (const [n, b] of bolas) if (!van.has(n)) { bolas.delete(n); J.vfx('crater', b.x, b.y, 0.6); J.vfx('polvoC', b.x, b.y - 8, 0.8); J.son('g-explosion', 0.35, 1.5); }
  }
  // ---------- lo que te toca ----------
  function toca(j) {
    const yo = J.yo(); if (yo.hp <= 0) return; const q = t();
    if (j.polT) for (let i = 0, p = j.pol || []; i < p.length / 2; i++) if (polvoraEn(j, i, q) === 1) { const [x, y] = grano(p, i); if (Math.hypot(x - yo.x, y - yo.y) < CAP.reguero.r + 3) { J.herirme(1, {x, y, quien: 'j:capitan'}); break; } }
    if (j.abierto || j.st === 'cambia' || j.st === 'espera' || (j.z || 0) > 12) return; if (Math.hypot(j.x - yo.x, (j.y - yo.y) * 1.2) < (j.can ? 15 : 23)) { J.herirme(1, j); return; }
    if (j.st === 'estocada') { const u = q - (j.t1 || j.t) - (j.hecho ? CAP.estocada.otra : CAP.estocada.aviso); if (u >= 0 && u < CAP.estocada.dura) for (const l of [14, 26, 38]) if (Math.hypot(j.x + Math.cos(j.dir) * l - yo.x, j.y + Math.sin(j.dir) * l * 0.8 - yo.y) < 11) { J.herirme(1, j); return; } }
  }
  // ---------- ruedas, polvo, mecha y vapor ----------
  function ruido(j, dt) {
    const v = ant && dt ? Math.hypot(j.x - ant[0], j.y - ant[1]) / dt : 0, q = c(); ant = [j.x, j.y];
    if (!j.can && v > 18) { if (q > rueda) { rueda = q + Math.max(150, 25000 / (v + 20)); J.son('x-ruedas', Math.min(0.5, 0.16 + v / 700), 0.9 + v / 900); } if (q > polvo) { polvo = q + (v > 140 ? 45 : 130); J.vfx('polvoC', j.x - Math.cos(j.dir) * 18 + (Math.random() - 0.5) * 12, j.y - Math.sin(j.dir) * 10 + 2, v > 140 ? 0.55 : 0.28); } }
    else if (j.can && v > 30 && q > rueda) { rueda = q + 21000 / v; J.son('jpisa', 0.16, 1.7); }
    if (j.can) { const k = j.can; if (k.st === 'humo' && q > vapor) { vapor = q + 170; J.vfx('polvoC', vis.x + (Math.random() - 0.5) * 22, vis.y - 26 - Math.random() * 10, 0.45); } else if (k.g > 0 && q > vapor) { vapor = q + 900 - 120 * k.g; J.vfx('polvoC', vis.x + (Math.random() - 0.5) * 16, vis.y - 28, 0.18 + k.g * 0.04); } }
    if (j.polT) { const p = j.pol || [], n = p.length / 2; while (ardio < n && polvoraEn(j, ardio, t()) > 0) { const [x, y] = grano(p, ardio); J.vfx('fuego', x, y - 1, 0.62); quemado.push([x, y, q]); if (ardio % 7 === 0) J.son('g-explosion', 0.16, 2.1); ardio++; } } else ardio = 0;
    if (quemado.length && q - quemado[0][2] > 3200) quemado.shift();
  }
  // ---------- dibujo ----------
  function pinta(h, fila, col, x, y, esp, o = {}) {
    const im = hojaDe(h), ctx = J.ctx(); if (!im) return; let f = im, sx = col * W, sy = fila * H;
    if (o.rojo > 0) { tono ||= Object.assign(document.createElement('canvas'), {width: W, height: H}); const g = tono.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H); g.drawImage(im, sx, sy, W, H, 0, 0, W, H); g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgba(255,72,28,${o.rojo})`; g.fillRect(0, 0, W, H); f = tono; sx = sy = 0; } // el metal al rojo
    ctx.save(); ctx.imageSmoothingEnabled = false; if (o.brilla) ctx.filter = 'brightness(1.7)'; ctx.translate(Math.round(x), Math.round(y - (o.z || 0))); if (esp) ctx.scale(-1, 1); ctx.drawImage(f, sx, sy, W, H, -PX, -PY, W, H); ctx.restore();
  }
  const herido = (j) => !!j.hurt && c() - j.hurt < 90;
  function elCapitan(j) { const [h, fila, col, esp] = cuadroCap(j, t()), tem = j.st === 'carga' && !j.hecho ? Math.round(Math.sin(c() / 15)) : 0; J.sombra(j.x, j.y, j.can ? 9 - Math.min(4, (j.z || 0) / 7) : 22); pinta(h, fila, col, j.x + tem, j.y, esp, {z: j.z || 0, brilla: herido(j)}); }
  function laBerta(j) {
    const k = j.can, [fila, col, esp] = cuadroBerta(j, t()), e = t() - k.t, tem = k.st === 'apunta' && e > CAP.berta.aviso - 260 ? Math.round(Math.sin(c() / 14)) : berta.hurt && c() - berta.hurt < 160 ? Math.round(Math.sin(c() / 12) * 2) : 0;
    J.sombra(vis.x, vis.y, 20); pinta('berta', fila, col, vis.x + tem, vis.y, esp, {brilla: !!berta.hurt && c() - berta.hurt < 70, rojo: k.st === 'humo' ? 0.55 * Math.max(0, 1 - e / CAP.berta.humo) : 0.4 * Math.min(1, k.g / CAP.berta.aguanta)});
  }
  function unaBala(b) {
    const im = J.cosas()?.granbala, ctx = J.ctx(), x = Math.round(b.x), y = Math.round(b.y); J.sombra(x, y, 11); if (!im) return;
    if (b.mia) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const [ms, al] of [[75, 0.16], [40, 0.32]]) { const p = bolaEn(b.q, t() - ms); if (t() - ms < b.q[5]) continue; ctx.globalAlpha = al; ctx.drawImage(im, 0, 0, 24, 24, Math.round(p.x) - 12, Math.round(p.y) - 22, 24, 24); } ctx.restore(); }
    ctx.drawImage(im, (Math.floor(b.va / 8) % 4) * 24, 0, 24, 24, x - 12, y - 22, 24, 24);
  }
  function camino(l, k) { // por dónde va a pasar la bala grande: rayitas que avanzan
    const ctx = J.ctx(), corre = Math.floor(c() / 34) % 12; let d = 0; ctx.fillStyle = '#ffb45c'; ctx.globalAlpha = 0.35 + 0.5 * k; ctx.beginPath();
    for (let i = 1; i < l.length; i++) { const [x0, y0] = l[i - 1], [x1, y1] = l[i], n = Math.round(Math.hypot(x1 - x0, y1 - y0)); for (let q = 0; q < n; q++, d++) if ((d - corre + 1200) % 12 < 6) ctx.rect(Math.round(x0 + (x1 - x0) * q / n) - 1, Math.round(y0 + (y1 - y0) * q / n) - 1, 2, 2); } ctx.fill(); ctx.globalAlpha = 1;
  }
  const hastaMuro = (x, y, a, r) => { let l = 0; while (l < 400) { const px = x + Math.cos(a) * l, py = y + Math.sin(a) * l; if (px < 26 + r || px > 358 - r || py < 60 || py > 204) break; l += 4; } return l; };
  // ---------- cuando cae: Berta va a buscarlo y se lo lleva a un lado ----------
  function adios(j, dt) {
    if (!resto) { const s = j.x < 192 ? -1 : 1, k = j.can; if (!k) vis = {x: j.x + 14 * s, y: j.y}; resto = {st: 'cae', t: c(), x: j.x, y: j.y, bx: vis.x, by: vis.y, a: k?.a ?? j.dir ?? 0, s, z: 0, esp: Math.cos(j.dir ?? 0) < -0.01}; J.son('jqueja', 0.6, 0.8); }
    const R = resto, e = c() - R.t, pasa = (st) => { R.st = st; R.t = c(); }, va = (x, y, v) => { const dx = x - R.bx, dy = y - R.by, l = Math.hypot(dx, dy); if (l < 2) return true; const m = Math.min(1, v * dt / l); R.bx += dx * m; R.by += dy * m; R.a = Math.atan2(dy, dx); if (c() > rueda) { rueda = c() + 330; J.son('x-ruedas', 0.2); } return false; };
    if (R.st === 'cae') { if (e > 1500) pasa('busca'); } else if (R.st === 'busca') { if (va(R.x - 4 * R.s, R.y + 1, 74)) { pasa('sube'); R.x0 = R.x; R.y0 = R.y; J.son('rodar', 0.4, 1.3); } }
    else if (R.st === 'sube') { const k = Math.min(1, e / 300); R.x = R.x0 + (R.bx - R.x0) * k; R.y = R.y0 + (R.by + 1 - R.y0) * k; R.z = Math.sin(k * Math.PI) * 10 + 20 * k; if (k >= 1) { pasa('lleva'); J.son('jpisa', 0.4, 1.3); J.vfx('polvoC', R.bx, R.by - 18, 0.5); } }
    else if (R.st === 'lleva') { const ya = va(192 + R.s * 126, 150, 44); R.x = R.bx; R.y = R.by + 1; R.z = 20; if (ya) { pasa('queda'); R.a = R.s < 0 ? 0.6 : Math.PI - 0.6; } } else if (c() > vapor) { vapor = c() + 1500; J.vfx('polvoC', R.bx, R.by - 34, 0.3); }
  }
  function despedida(cosas) {
    const R = resto, e = c() - R.t, [fb, cb, eb] = cuadroBerta({can: {a: R.a, st: 'quieta', t: 0}}, c()), col = R.st === 'cae' ? Math.min(5, Math.floor(e / 120)) : 5, enc = R.st === 'sube' || R.st === 'lleva' || R.st === 'queda';
    cosas.push({y: R.by, d: () => { J.sombra(R.bx, R.by, 20); pinta('berta', fb, cb, R.bx, R.by, eb); }}); cosas.push({y: enc ? R.by + 0.5 : R.y, d: () => { if (!enc) J.sombra(R.x, R.y, 10); pinta('alabarda', 22, col, R.x, R.y, R.esp, {z: R.z}); }});
  }
  return {
    toca: 1,
    entra() { dueno = berta = vis = ant = resto = null; bolas = new Map(); quemado = []; ardio = 0; },
    blancos() { const j = J.jefe(), l = []; if (!suyo(j) || j !== dueno || j.muerto || j.entrando) return l; for (const b of bolas.values()) if (!b.mia && c() > b.no) l.push(b.o); if (j.can && vis && j.can.st !== 'humo') l.push(berta); return l; },
    pega(e, d, a) { // le diste a una bala grande (vuelve) o a Berta (se calienta)
      const j = J.jefe(); if (!suyo(j) || j.muerto) return;
      if (e.cosa === 'bola') { const b = bolas.get(e.n); if (!b || b.mia || c() < b.no) return; b.no = c() + 600; if (J.manda()) mandarBola(J.presta(), e.n, a); else J.evento({k: 'cp', n: e.n, a: r2(a)}); J.son('x-talan', 0.95, 0.9); J.vfx('crit', e.x, e.y - 10, 0.9); J.brillo('estrellaOro', e.x, e.y - 12, 0.8, {ms: 20}); J.temblor(5); J.para(70); return; }
      if (J.manda()) pegarBerta(J.presta(), d); else J.evento({k: 'cp', d: r2(d)}); berta.hurt = c(); J.son('x-talan', 0.5, 1.25); J.brillo('estrellaOro', e.x + (Math.random() - 0.5) * 14, e.y - 16 - Math.random() * 10, 0.45, {ms: 18}); J.temblor(1.5);
    },
    red(ev) { const j = J.jefe(); if (!J.manda() || !suyo(j)) return; if (ev.n != null) mandarBola(J.presta(), +ev.n, +ev.a || 0); else pegarBerta(J.presta(), +ev.d || 1); }, // le pegó otra persona del grupo
    paso(dt) {
      const j = J.jefe(); if (!suyo(j)) return; if (dueno !== j) nuevo(j); if (j.muerto) { for (const b of bolas.values()) J.vfx('polvoC', b.x, b.y - 8, 0.8); bolas.clear(); if (!vis) vis = {x: j.x, y: j.y}; adios(j, dt); return; }
      if (j.can) { vis ||= {x: j.can.x, y: j.can.y}; const dx = j.can.x - vis.x, dy = j.can.y - vis.y, k = Math.hypot(dx, dy) > 90 ? 1 : Math.min(1, dt * 14); vis.x += dx * k; vis.y += dy * k; berta.x = vis.x; berta.y = vis.y; } else vis = null;
      balas(j); ruido(j, dt); if (!j.entrando && !J.intro()) toca(j);
    },
    suelo() {
      const j = J.jefe(), ctx = J.ctx(), q = c(); for (const [x, y, t0] of quemado) { ctx.globalAlpha = Math.max(0, Math.min(0.5, (3200 - q + t0) / 2400)); ctx.fillStyle = '#17131f'; ctx.fillRect(x - 6, y - 2, 12, 4); ctx.fillRect(x - 4, y - 3, 8, 6); } ctx.globalAlpha = 1; if (!suyo(j) || j.muerto) return; const e = t() - j.t, p = j.pol || [], n = p.length / 2;
      for (let i = 0; i < n; i++) if (!polvoraEn(j, i, t())) { const [x, y] = grano(p, i), s = (x * 7 + y * 13) | 0; ctx.fillStyle = '#1b1626'; ctx.fillRect(x - 5, y - 1, 10, 3); ctx.fillRect(x - 3, y - 2, 7, 5); ctx.fillStyle = '#4a4358'; ctx.fillRect(x - 3 + s % 4, y - 1, 2, 1); ctx.fillRect(x + s % 3, y + 1, 1, 1); ctx.fillStyle = '#8d86a0'; ctx.fillRect(x - 1 + s % 3, y - 1, 1, 1); if (j.hecho >= 2 && Math.floor(q / 90) % 2) { ctx.fillStyle = '#ff8a4a'; ctx.fillRect(x - 5, y + 2, 10, 1); } }
      const l = miras(j); if (l.length) { const k = Math.min(1, j.can ? (t() - j.can.t) / CAP.berta.aviso : e / CAP.rebota.aviso); for (const m of l) camino(m, k); }
      if (j.st === 'carga' && !j.hecho) J.franja(ctx, {x: j.x, y: j.y, a: j.dir, largo: hastaMuro(j.x, j.y, j.dir, 8), ancho: 34, t: q});
      if (j.st === 'estocada' && !j.abierto) { const u = t() - (j.t1 || j.t); if (u < (j.hecho ? CAP.estocada.otra : CAP.estocada.aviso)) J.franja(ctx, {x: j.x, y: j.y, a: j.dir, largo: Math.min(112, hastaMuro(j.x, j.y, j.dir, 0)), ancho: 18, t: q}); }
    },
    enCola(cosas) {
      const j = J.jefe(); if (!suyo(j)) return; if (j.muerto) { if (resto) despedida(cosas); return; } if (dueno !== j) return;
      cosas.push({y: j.y + (j.z ? 1 : 0), d: () => elCapitan(j)}); if (j.can && vis) cosas.push({y: vis.y - 0.2, d: () => laBerta(j)}); for (const b of bolas.values()) cosas.push({y: b.y, d: () => unaBala(b)});
    },
    claros: () => [],
    posa(j) { // en la pantalla de muerte no cabe entero: asoma detrás de la losa, así se le ve la cara
      const ctx = J.ctx(); ctx.save(); ctx.beginPath(); ctx.rect(-90, -200, 180, 200); ctx.clip(); if (j.can) ctx.translate(0, 24); else ctx.translate(0, 27); this.figura(j); ctx.restore();
    },
    figura(j) { if (j.can) { const [fb, cb, eb] = cuadroBerta({can: {a: 0.55, st: 'quieta', t: 0}}, 0); J.sombra(-16, -4, 20); pinta('berta', fb, cb, -16, -4, eb); J.sombra(17, 0, 9); pinta('alabarda', 20, 0, 17, 0, false); return; } J.sombra(0, 0, 22); pinta('capitan', 1, 0, 0, 0, false); },
    piezas() { const j = J.jefe(); return {j: j && {x: j.x, y: j.y, st: j.st, z: j.z, r: j.r, dir: j.dir}, can: j?.can && {...j.can}, bolas: [...bolas.values()].map((b) => ({n: b.o.n, x: b.x, y: b.y, mia: b.mia, b: b.b})), pol: (j?.pol || []).length / 2, resto: resto && {st: resto.st, x: resto.x, y: resto.y}}; },
  };
}
