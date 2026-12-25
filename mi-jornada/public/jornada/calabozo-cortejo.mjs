// El cortejo de Don Largo en cada pantalla: sus piezas, los hoyos por donde entra y sale, y las lápidas que va clavando. La pelea la piensa
// calabozo-gusano.mjs en la pantalla del anfitrión; aquí cada quien lo dibuja y decide si lo tocaron. Cada pieza recibe golpes y todas comparten la vida.
import {GUS, cuerpo, bocas, cuadroGus, rotaLapida, FILAS_GUS} from './calabozo-gusano.mjs';
const TAU = Math.PI * 2, L = 80, PX = 40, PY = 62, LW = 48, LH = 56, SUBE = 240, NACE = 12000, paga = {medio: 2, moneda: 9}; // cuántos premios sueltan las lápidas en toda la pelea
const TIERRA = ['#17101a', '#2e2024', '#4c3831', '#6d5140', '#8d6c4d'];

let hoyoLz = null, monteLz = null;
function terrones(w, h, abierto) { // un hoyo recién cavado (o la tierra que se levanta antes de que salga algo), al pixel
  const c = document.createElement('canvas'), g = (c.width = w, c.height = h, c.getContext('2d')), cx = w / 2, cy = h / 2; let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const pon = (x, y, t, q) => { g.fillStyle = TIERRA[q]; g.fillRect(Math.round(x), Math.round(y), t, Math.max(1, t - 1)); };
  for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, k = 0.8 + r() * 0.2; pon(cx - 2 + Math.cos(a) * (cx - 3) * k, cy - 1 + Math.sin(a) * (cy - 2) * k + 1, 4, 1); }
  for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, k = 0.78 + r() * 0.2, luz = Math.sin(a) < 0.2 ? 3 : 2; pon(cx - 1 + Math.cos(a) * (cx - 3) * k, cy - 1 + Math.sin(a) * (cy - 2) * k, 2 + (r() < 0.4 ? 1 : 0), r() < 0.2 ? 4 : luz); }
  const rx = cx * 0.66, ry = cy * 0.6; for (let y = -Math.ceil(ry); y <= ry; y++) { const m = Math.floor(rx * Math.sqrt(Math.max(0, 1 - (y / ry) ** 2))); if (!m) continue; g.fillStyle = abierto ? TIERRA[0] : TIERRA[2]; g.fillRect(cx - m, cy + y, m * 2, 1); if (abierto && y < -ry * 0.35) { g.fillStyle = TIERRA[1]; g.fillRect(cx - m, cy + y, m * 2, 1); } }
  if (!abierto) for (let i = 0; i < 14; i++) pon(cx - 1 + (r() - 0.5) * rx * 1.5, cy - 1 + (r() - 0.5) * ry * 1.4, 2 + (r() * 2 | 0), 3 + (r() < 0.4 ? 1 : 0));
  return c;
}

export function crearCortejo(J) {
  const c = () => J.clock(), t = () => J.clock() - J.atras(), suyo = (j) => !!(j && (j.g0 || j.g1 || j.muerto) && j.otro === 'gusano');
  let dueno = null, piezas = new Map(), vis = [], fin = null, dio = {medio: 0, moneda: 0}, rotas = new Set(), foco = null, cruje = 0, polvo = 0, res = null, sueltos = 0;
  function de(o) { const k = o.g * 20 + o.i; let p = piezas.get(k); if (!p) { p = Object.assign(Object.create(dueno), {dueno, bajo: 1, hurt: 0}); piezas.set(k, p); } p.x = o.x; p.y = o.y; p.k = undefined; p.r = o.i ? 9 : 11; p.esc = 1; p.bajo = o.h > 0.55 ? 1 : 0; return p; }
  // ---------- lápidas: van y vienen en j.lap; aquí son cosas de la sala con tres golpes ----------
  function lapidas(j) {
    const L0 = J.jarrones(), van = new Map(j.muerto ? [] : (j.lap || []).map((l) => [l[0], l]));
    for (const o of L0) { if (o.tipo !== 'lapida' || o.hp <= 0) continue; const l = van.get(o.n); if (l) { o.tiembla = l[5]; van.delete(o.n); } else if (!j.muerto || c() > j.muerto + 900 + (o.n * 7 % 9) * 140) { o.hp = 0; o.fin = c(); o.hunde = j.muerto ? 0 : 1; if (j.muerto) { J.son('g-crack', 0.4, 0.8); J.esquirlas(o.x, o.y - 12, 5, 1); } } }
    for (const [n, l] of van) if (!rotas.has(n)) { rotas.add(n); J.pon({x: l[1], y: l[2], i: NACE + n, n, tipo: 'lapida', hp: GUS.hpLapida, brillo: 0, d: l[3], t0: l[4] + J.atras()}); J.vfx('aterriza', l[1], l[2], 0.4); }
    if (L0.some((o) => o.fin && c() - o.fin > 2600)) J.saca((o) => o.tipo === 'lapida' && o.fin && c() - o.fin > 2600);
  }
  function pintaLapida(o) {
    const im = J.cosas()?.lapidas, ctx = J.ctx(), e = c() - o.t0, yo = J.yo(); if (!im || e < 0) return; const vivo = o.hp > 0, f = vivo ? GUS.hpLapida - o.hp : o.hunde ? 0 : 3, q = o.fin ? c() - o.fin : 0;
    const k = Math.min(1, e / SUBE) * (o.hunde ? Math.max(0, 1 - q / 320) : 1); if (k <= 0) return; const baja = Math.round((1 - k) * 34), tem = o.tiembla ? Math.round(Math.sin(c() / 18) * 1.4) : o.golpe && c() - o.golpe < 170 ? Math.round(Math.sin((c() - o.golpe) / 20) * 1.6) : 0;
    if (vivo) J.sombra(o.x, o.y, 11 * k); ctx.save(); ctx.imageSmoothingEnabled = false; const tapa = vivo && Math.abs(yo.x - o.x) < 13 && yo.y < o.y - 2 && o.y - yo.y < 34; ctx.globalAlpha = (tapa ? 0.66 : 1) * (o.fin && !o.hunde ? Math.max(0, Math.min(1, (2600 - q) / 500)) : 1);
    ctx.beginPath(); ctx.rect(o.x - 26, o.y - 60, 52, 66); if (baja) ctx.clip(); ctx.drawImage(im, f * LW, (o.d % 4) * LH, LW, LH, Math.round(o.x) - 24 + tem, Math.round(o.y) - 44 + baja, LW, LH); ctx.restore();
  }
  // ---------- las piezas ----------
  function hoja(fila, col, x, y, flip, h = 0, brilla = false) { // h: cuánto está metido en el hoyo
    const im = J.hoja('gusano'), ctx = J.ctx(); if (!im) return; ctx.save(); ctx.imageSmoothingEnabled = false; if (brilla) ctx.filter = 'brightness(1.7)'; x = Math.round(x); y = Math.round(y);
    if (h > 0) { ctx.beginPath(); ctx.rect(x - 44, y - 80, 88, 83); ctx.clip(); } ctx.translate(x, y + Math.round(h * 40)); if (flip) ctx.scale(-1, 1); ctx.drawImage(im, col * L, fila * L, L, L, -PX, -PY, L, L); ctx.restore();
  }
  function pinta(j, o) { const [fila, col, flip] = cuadroGus(j, o, t()), p = piezas.get(o.g * 20 + o.i); if (o.h < 0.8) J.sombra(o.x, o.y, (o.i ? 8 : 10) * (1 - o.h)); hoja(fila, col, o.x, o.y, flip, o.h, (p?.hurt && c() - p.hurt < 90) || (!J.manda() && j.hurt && c() - j.hurt < 90)); }
  function toca(j) { // rozar los huesos duele; cuando queda sin aliento o mareado, no
    const yo = J.yo(); if (yo.hp <= 0 || j.abierto || j.st === 'cambia' || j.st === 'desarma') return; for (const o of vis) if (o.h < 0.3 && Math.hypot(o.x - yo.x, o.y - yo.y) < (o.i ? 13 : 15)) { J.herirme(1, de(o)); return; }
  }
  function suena(j) { // los huesos van sonando al andar, y donde entra o sale salta tierra
    const v = Math.max(j.g0?.v || 0, j.g1?.v || 0); if (v > 20 && c() > cruje) { cruje = c() + 21000 / (v + 20); J.son('x-huesos', v > 110 ? 0.3 : 0.16, 0.92 + Math.random() * 0.2); }
    if (c() > polvo) { polvo = c() + 110; for (const o of vis) if (o.h > 0.05 && o.h < 0.95 && Math.random() < 0.6) J.vfx('polvoC', o.x + (Math.random() - 0.5) * 14, o.y + 2, 0.26); for (const o of J.jarrones()) if (o.tipo === 'lapida' && o.hp > 0 && o.tiembla) J.vfx('polvoC', o.x + (Math.random() - 0.5) * 18, o.y + 1, 0.28); }
  }
  function cae(j) { // las piezas se sueltan de la cola a la cabeza; la calavera queda con el sombrero
    if (!fin) { const l = cuerpo(j, t()).filter((o) => o.h < 0.8).sort((a, b) => (a.i ? 1 : 0) - (b.i ? 1 : 0) || a.i - b.i); fin = {t0: c(), l, n: l.length - 1, dos: j.f3 ? 1 : 0}; }
    while (fin.n >= 0 && c() - fin.t0 > (fin.l.length - 1 - fin.n) * 95) { const o = fin.l[fin.n]; fin.n--; o.cae = c(); if (o.i === 0 && o.k !== 'cab2') { J.son('jpisa', 0.7, 1.2); continue; } J.vfx('polvoC', o.x, o.y - 4, 0.55); J.esquirlas(o.x, o.y - 10, 4); J.son('g-crack', 0.45, 0.9 + (fin.l.length - fin.n) * 0.05); }
  }
  function ropas(cosas) { for (const o of fin.l) { if (o.cae && (o.i || o.k === 'cab2')) continue; const e = o.cae ? c() - o.cae : -1, h = Math.abs(o.x - 192) < 34 && Math.abs(o.y - 112) < 26 ? Math.max(0, Math.min(1, (e - 1500) / 450)) : 0; if (h >= 1) continue; // si quedó donde se abre el portal, la tierra se la traga
    cosas.push({y: o.y, d: () => { J.sombra(o.x, o.y, 9 * (1 - h)); if (e >= 0) hoja(40 + fin.dos, Math.min(5, Math.floor(e / 110)), o.x, o.y, false, h); else { const [f, col, flip] = cuadroGus({g0: null, g1: null, st: 'mareado', t: 0}, o, c()); hoja(f, col, o.x + Math.round(Math.sin(c() / 17 + o.i) * 1.2), o.y, flip); } }}); } }
  return {
    toca: 1, soloBlancos: 1, // el cuerpo son sus piezas: el toque y los blancos salen de aquí
    entra() { dueno = null; piezas = new Map(); vis = []; fin = null; res = null; sueltos = 0; dio = {medio: 0, moneda: 0}; rotas = new Set(); foco = null; },
    blancos() { const j = J.jefe(); return !suyo(j) || j !== dueno || j.muerto || j.entrando ? [] : vis.map(de).filter((p) => !p.bajo); },
    paso(dt) {
      const j = J.jefe(); if (!suyo(j)) return; if (dueno !== j) { dueno = j; piezas = new Map(); fin = null; } lapidas(j); if (j.muerto) { cae(j); return; }
      vis = cuerpo(j, t()); vis.forEach(de); suena(j); if (!j.entrando && !J.intro()) toca(j);
      const l = vis.filter((o) => o.h < 0.6), m = l.length ? [l.reduce((a, o) => a + o.x, 0) / l.length, l.reduce((a, o) => a + o.y, 0) / l.length] : [j.x, j.y], k = Math.min(1, dt * 3); foco = foco ? {x: foco.x + (m[0] - foco.x) * k, y: foco.y + (m[1] - foco.y) * k} : {x: m[0], y: m[1]};
      if (J.manda()) for (const o of vis) if (!o.i && o.h < 0.3) J.presta().roza(o.x, o.y, 13);
    },
    foco: () => foco, // a dónde mira la cámara en pantallas bajas
    rompe(o) { // tu golpe (o el de alguien del grupo) a una lápida
      if (c() < o.t0 + SUBE * 0.6 || o.hp <= 0) return; o.hp--; o.golpe = c(); if (o.hp > 0) { J.son('g-crack', 0.55, 0.85); J.esquirlas(o.x, o.y - 16, 2, 1); return; }
      o.fin = c(); o.hunde = 0; J.son('g-crack', 0.8, 0.7); J.son('jroca', 0.3, 1.5); J.vfx('vasija', o.x, o.y - 4, 0.6); J.esquirlas(o.x, o.y - 14, 8, 1); if (J.manda() && dueno && !dueno.muerto) rotaLapida(J.presta(), o.n);
      const r = Math.random(); if (r < 0.1 && dio.medio < paga.medio) { dio.medio++; J.item({k: 'medio', x: o.x, y: o.y + 2}); } else if (r < 0.42 && dio.moneda < paga.moneda) { dio.moneda++; J.monedas(o.x, o.y - 8, 1); }
    },
    suelo() {
      const j = J.jefe(); if (!suyo(j) || j.muerto) return; const ctx = J.ctx(), e = c() - j.t; hoyoLz ||= terrones(36, 20, true); monteLz ||= terrones(30, 16, false);
      for (const [x, y, n, aun] of bocas(j)) { if (!aun) { ctx.drawImage(hoyoLz, Math.round(x) - 18, Math.round(y) - 9); continue; } const g = j['g' + n], k = Math.min(1, (c() - g.dt) / GUS.cava.espera); if (g.la) continue; const w = Math.round(30 * (0.4 + 0.6 * k)), h = Math.round(16 * (0.4 + 0.6 * k)); ctx.drawImage(monteLz, Math.round(x - w / 2 + Math.sin(c() / 16)), Math.round(y - h / 2), w, h); }
      if (j.cinta && j.st === 'mide') { // la huincha: amarilla, con sus marcas
        const [cx, cy, rx, ry] = j.cinta, N = 96, a = Math.min(1, e / 260); ctx.globalAlpha = a * 0.9; for (const [col, dy, w] of [['#2a1c10', 1, 3], ['#f0c83c', 0, 2]]) { ctx.fillStyle = col; ctx.beginPath(); for (let i = 0; i < N; i++) { const g = i / N * TAU; if (!dy && i % 6 === 0) continue; ctx.rect(Math.round(cx + Math.cos(g) * rx) - 1, Math.round(cy + Math.sin(g) * ry) + dy - 1, w + (dy ? 1 : 2), 2); } ctx.fill(); } ctx.globalAlpha = 1;
      }
      if (j.res) { const q = c() - j.res.t0; if (res !== j.res.t0) { res = j.res.t0; sueltos = 0; } if (q < 1500) for (let i = 0; i < j.res.p.length; i += 3) if (q > i * 45 && !(sueltos & (1 << (i / 3)))) { sueltos |= 1 << (i / 3); if (i) { J.esquirlas(j.res.p[i], j.res.p[i + 1] - 10, 4); J.vfx('polvoC', j.res.p[i], j.res.p[i + 1] - 4, 0.5); J.son('g-crack', 0.4, 0.9 + i * 0.02); } } }
    },
    enCola(cosas) {
      const j = J.jefe(); for (const o of J.jarrones()) if (o.tipo === 'lapida' && (o.hp > 0 || o.fin)) cosas.push({y: o.hp > 0 ? o.y : o.y - 8, d: () => pintaLapida(o)}); if (!suyo(j)) return;
      if (j.muerto) { if (fin) ropas(cosas); return; } for (const o of vis) if (o.h < 1) cosas.push({y: o.y, d: () => pinta(j, o)});
      if (j.res) { const q = c() - j.res.t0; if (q < 1000) { for (let i = 0; i < j.res.p.length; i += 3) if (!i || q < i * 45) { const [x, y, f] = j.res.p.slice(i, i + 3); cosas.push({y, d: () => { J.sombra(x, y, 9); if (i) hoja(f * 5, 0, x, y, false); else hoja(40, Math.min(4, Math.floor(q / 130)), x, y, false); }}); } } }
      if (j.st === 'epitafios' && j.hecho < (j.lap || []).length) { const k = Math.min(1, (c() - j.t) / GUS.epitafios.aviso), im = J.cosas()?.fatuo; if (im) j.lap.forEach((l, i) => { if (i < j.hecho) return; const s = Math.round(5 + 8 * k); cosas.push({y: l[2] + 0.1, d: () => J.ctx().drawImage(im, Math.floor(c() / 90 + i) % 3 * 13, 0, 13, 13, Math.round(l[1] - s / 2), Math.round(l[2] - 34 - s / 2 - 4 * k + Math.sin(c() / 130 + i) * 1.5), s, s)}); }); }
    },
    claros() { // los faroles del cortejo alumbran: [x, y, radio, cuánto]
      const j = J.jefe(); if (!suyo(j)) return []; if (j.muerto) return fin?.l.length ? [[fin.l[0].x, fin.l[0].y - 14, 60, 0.9]] : []; const l = [];
      for (const o of vis) if (o.h < 0.7) { if (!o.i) l.push([o.x, o.y - 18, 58, 0.95]); else if (o.k === 'farol') l.push([o.x, o.y - 16, 72 + Math.sin(c() / 110 + o.i) * 3, 0.95]); else if (o.k === 'ataud' || o.k === 'pala') l.push([o.x, o.y - 14, 36, 0.7]); }
      if (j.st === 'epitafios') for (const s of j.lap || []) l.push([s[1], s[2] - 22, 34, 0.85]); return l;
    },
    posa(j) { const dos = j.f3; for (const [k, x, y, a, i] of [['farol', -46, -7, 0.1, 3], ['costilla', -29, -5, 0.1, 2], [dos ? 'costilla' : 'traje', -11, -3, 0.2, 1], [dos ? 'cab3' : 'cab', 8, 0, 0.75, 0]]) { const [f, col, flip] = cuadroGus({st: 'piensa', t: 0}, {g: 0, i, k, a}, 0); J.sombra(x, y, 9); hoja(f, col, x, y, flip); } },
    piezas: () => vis.map((o) => ({...o})),
  };
}
